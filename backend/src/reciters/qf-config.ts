/**
 * Quran Foundation Content API configuration (backend only — never sent to the
 * browser or mobile clients). Prefers QURAN_FOUNDATION_* and falls back to the
 * QF_* variables the rest of the backend already uses.
 */
export interface QfConfig {
  clientId: string | undefined;
  clientSecret: string | undefined;
  apiBaseUrl: string;
  tokenUrl: string;
  /** Scopes tried in order; the first accepted one is used. */
  scopes: string[];
  requestTimeoutMs: number;
  maxRetries: number;
  retryBaseMs: number;
  concurrency: number;
}

const env = (...names: string[]) => {
  for (const n of names) {
    const v = process.env[n];
    if (v && v.trim()) return v.trim();
  }
  return undefined;
};
const num = (v: string | undefined, d: number) => {
  const n = v === undefined ? NaN : Number(v);
  return Number.isFinite(n) && n > 0 ? n : d;
};

export function loadQfConfig(): QfConfig {
  const apiRoot = (env('QURAN_FOUNDATION_API_BASE_URL', 'QF_API_BASE_URL') ?? 'https://apis.quran.foundation').replace(/\/+$/, '');
  const authBase = (env('QF_AUTH_BASE_URL') ?? 'https://oauth2.quran.foundation').replace(/\/+$/, '');
  const explicitScope = env('QURAN_FOUNDATION_SCOPE');
  return {
    clientId: env('QURAN_FOUNDATION_CLIENT_ID', 'QF_CLIENT_ID'),
    clientSecret: env('QURAN_FOUNDATION_CLIENT_SECRET', 'QF_CLIENT_SECRET'),
    // Accept either the host root or a URL that already ends in /content/api/v4.
    apiBaseUrl: /\/content\/api\/v4$/.test(apiRoot) ? apiRoot : `${apiRoot}/content/api/v4`,
    tokenUrl: env('QURAN_FOUNDATION_TOKEN_URL') ?? `${authBase}/oauth2/token`,
    // Legacy "content" works for older apps; new backend apps get granular scopes.
    scopes: explicitScope ? [explicitScope] : ['content', 'content.audio.read content.metadata.read content.quran.read'],
    requestTimeoutMs: num(env('QURAN_FOUNDATION_TIMEOUT_MS'), 20000),
    maxRetries: num(env('QURAN_FOUNDATION_MAX_RETRIES'), 4),
    retryBaseMs: num(env('QURAN_FOUNDATION_RETRY_BASE_MS'), 750),
    concurrency: num(env('QURAN_FOUNDATION_CONCURRENCY'), 4),
  };
}
