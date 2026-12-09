import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { loadQfConfig, QfConfig } from './qf-config';
import type {
  QfAyahAudioFile,
  QfChapterAudioFile,
  QfChapterReciter,
  QfPagination,
  QfRecitation,
} from './qf-types';

export class QfNotConfiguredError extends Error {
  constructor() {
    super('Quran Foundation credentials are not configured');
  }
}

export class QfHttpError extends Error {
  constructor(message: string, readonly status?: number, readonly type?: string) {
    super(message);
  }
}

/**
 * Quran Foundation Content API client: OAuth2 client-credentials with automatic
 * renewal, bounded exponential backoff with jitter on 429/5xx/network errors.
 * Secrets stay in this process; callers only ever see response data.
 */
@Injectable()
export class QfClientService {
  private readonly logger = new Logger(QfClientService.name);
  private http: AxiosInstance = axios.create();
  private token: { value: string; expiresAt: number } | null = null;
  private tokenPromise: Promise<string> | null = null;
  /** Overridable in tests. */
  sleep: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms));
  private cfgOverride: QfConfig | null = null;

  /** Test hook: swap the HTTP transport and/or config. */
  configure(opts: { http?: AxiosInstance; config?: QfConfig }) {
    if (opts.http) this.http = opts.http;
    if (opts.config) this.cfgOverride = opts.config;
    this.token = null;
  }

  get config(): QfConfig {
    return this.cfgOverride ?? loadQfConfig();
  }

  isConfigured() {
    const c = this.config;
    return Boolean(c.clientId && c.clientSecret);
  }

  invalidateToken() {
    this.token = null;
  }

  private async requestToken(): Promise<string> {
    const c = this.config;
    if (!c.clientId || !c.clientSecret) throw new QfNotConfiguredError();
    let lastError: unknown;
    for (const scope of c.scopes) {
      try {
        const res = await this.http.post<{ access_token: string; expires_in?: number }>(
          c.tokenUrl,
          new URLSearchParams({ grant_type: 'client_credentials', scope }).toString(),
          {
            auth: { username: c.clientId, password: c.clientSecret },
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            timeout: c.requestTimeoutMs,
          },
        );
        const ttl = Number(res.data.expires_in) || 3600;
        // Renew a minute early so in-flight requests never carry an expired token.
        this.token = { value: res.data.access_token, expiresAt: Date.now() + Math.max(30, ttl - 60) * 1000 };
        return res.data.access_token;
      } catch (e: any) {
        lastError = e;
        const err = e?.response?.data?.error;
        // Wrong scope for this app type: try the next scope; anything else is fatal.
        if (e?.response?.status === 400 && err === 'invalid_scope') continue;
        break;
      }
    }
    const status = (lastError as any)?.response?.status;
    throw new QfHttpError(`Quran Foundation token request failed${status ? ` (${status})` : ''}`, status, 'auth');
  }

  async getToken(force = false): Promise<string> {
    if (!force && this.token && Date.now() < this.token.expiresAt) return this.token.value;
    // De-duplicate concurrent renewals.
    if (!this.tokenPromise) {
      this.tokenPromise = this.requestToken().finally(() => {
        this.tokenPromise = null;
      });
    }
    return this.tokenPromise;
  }

  private backoffMs(attempt: number, retryAfter?: string | number) {
    const ra = Number(retryAfter);
    if (Number.isFinite(ra) && ra > 0) return Math.min(ra * 1000, 60000);
    const base = this.config.retryBaseMs * 2 ** attempt;
    return Math.min(base + Math.random() * base * 0.25, 60000);
  }

  async get<T>(path: string, params?: Record<string, unknown>): Promise<T> {
    const c = this.config;
    if (!c.clientId || !c.clientSecret) throw new QfNotConfiguredError();
    let refreshed = false;
    for (let attempt = 0; ; attempt++) {
      try {
        const token = await this.getToken();
        const req: AxiosRequestConfig = {
          params,
          timeout: c.requestTimeoutMs,
          headers: { 'x-auth-token': token, 'x-client-id': c.clientId, Accept: 'application/json' },
        };
        const res = await this.http.get<T>(`${c.apiBaseUrl}${path}`, req);
        return res.data;
      } catch (e: any) {
        const status: number | undefined = e?.response?.status;
        if (e instanceof QfHttpError || e instanceof QfNotConfiguredError) throw e;
        if (status === 401 && !refreshed) {
          refreshed = true;
          this.invalidateToken();
          await this.getToken(true);
          attempt--; // token refresh does not consume a retry
          continue;
        }
        const retryable = status === undefined || status === 429 || status >= 500;
        if (!retryable || attempt >= c.maxRetries) {
          throw new QfHttpError(
            e?.response?.data?.message || e?.message || 'Quran Foundation request failed',
            status,
            e?.response?.data?.type,
          );
        }
        const wait = this.backoffMs(attempt, e?.response?.headers?.['retry-after']);
        this.logger.warn(`QF ${path} -> ${status ?? e?.code ?? 'network error'}; retry ${attempt + 1} in ${Math.round(wait)}ms`);
        await this.sleep(wait);
      }
    }
  }

  async listChapterReciters(): Promise<QfChapterReciter[]> {
    const r = await this.get<{ reciters?: QfChapterReciter[] }>('/resources/chapter_reciters');
    return r.reciters ?? [];
  }

  async listRecitations(): Promise<QfRecitation[]> {
    const r = await this.get<{ recitations?: QfRecitation[] }>('/resources/recitations');
    return r.recitations ?? [];
  }

  async getRecitationInfo(recitationId: number): Promise<string | null> {
    const r = await this.get<{ info?: { info?: string | null } }>(`/resources/recitations/${recitationId}/info`);
    return r.info?.info ?? null;
  }

  async listChapterRecitations(reciterId: number): Promise<QfChapterAudioFile[]> {
    const r = await this.get<{ audio_files?: QfChapterAudioFile[] }>(`/chapter_recitations/${reciterId}`);
    return r.audio_files ?? [];
  }

  async getChapterRecitation(reciterId: number, chapter: number): Promise<QfChapterAudioFile | null> {
    const r = await this.get<{ audio_file?: QfChapterAudioFile }>(`/chapter_recitations/${reciterId}/${chapter}`);
    return r.audio_file ?? null;
  }

  /** All ayah files for one chapter of an ayah recitation resource (follows pagination). */
  async listAyahRecitations(recitationId: number, chapter: number): Promise<QfAyahAudioFile[]> {
    const out: QfAyahAudioFile[] = [];
    let page = 1;
    for (;;) {
      const r = await this.get<{ audio_files?: QfAyahAudioFile[]; pagination?: QfPagination }>(
        `/quran/recitations/${recitationId}`,
        { chapter_number: chapter, per_page: 300, page },
      );
      out.push(...(r.audio_files ?? []));
      const next = r.pagination?.next_page;
      if (!next || next <= page) break;
      page = next;
    }
    return out;
  }
}
