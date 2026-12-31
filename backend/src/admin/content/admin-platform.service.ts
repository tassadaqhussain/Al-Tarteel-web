import { Injectable, NotFoundException } from '@nestjs/common';
import { readdir, stat } from 'fs/promises';
import { join } from 'path';
import { PrismaService } from '../../prisma/prisma.service';
import { fmt, toPaging, type ContentQuery, type ModuleColumn, type ModuleResult } from './admin-content.service';

type Row = ModuleResult['rows'][number];
type Table = Pick<ModuleResult, 'columns' | 'rows' | 'summary' | 'note'>;
type RobotsGroup = { agents: string[]; allow: string[]; disallow: string[] };

const AI_CRAWLERS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'CCBot'];

const env = (...names: string[]) => names.map((n) => process.env[n]?.trim()).find(Boolean) ?? '';
/** Secrets are reported only as present or absent; their values never leave the server. */
const isSet = (...names: string[]) => (env(...names) ? 'Set' : 'Not set');
const siteUrl = () => (env('FRONTEND_URL', 'PUBLIC_SITE_URL') || 'http://localhost:3010').replace(/\/+$/, '');
const unescapeXml = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

function size(bytes: number) {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = bytes > 0 ? Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024))) : 0;
  return `${Math.round((bytes / 1024 ** i) * 10) / 10} ${units[i]}`;
}

function every(minutes: number) {
  const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;
  if (minutes >= 60 && minutes % 60 === 0) return plural(minutes / 60, 'hour');
  return plural(minutes, 'minute');
}

const positive = (value: string, fallback: number) => (Number(value) > 0 ? Number(value) : fallback);

function parseRobots(body: string): RobotsGroup[] {
  const groups: RobotsGroup[] = [];
  let group: RobotsGroup | null = null;
  let readingAgents = false;
  for (const line of body.split(/\r?\n/)) {
    const m = /^\s*(user-agent|allow|disallow)\s*:\s*(.*?)\s*$/i.exec(line);
    if (!m) continue;
    const [, rawKey, value] = m;
    const key = rawKey.toLowerCase();
    if (key === 'user-agent') {
      if (!group || !readingAgents) groups.push((group = { agents: [], allow: [], disallow: [] }));
      group.agents.push(value);
      readingAgents = true;
    } else if (group) {
      readingAgents = false;
      if (value) group[key as 'allow' | 'disallow'].push(value);
    }
  }
  return groups;
}

async function measure(dir: string): Promise<{ files: number; bytes: number }> {
  const out = { files: 0, bytes: 0 };
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const inner = await measure(path);
      out.files += inner.files;
      out.bytes += inner.bytes;
    } else if (entry.isFile()) {
      out.files += 1;
      out.bytes += (await stat(path)).size;
    }
  }
  return out;
}

const SETTING_COLUMNS: ModuleColumn[] = [
  { key: 'setting', label: 'Setting' },
  { key: 'value', label: 'Value' },
  { key: 'variable', label: 'Environment variable' },
];
const setting = (name: string, value: string, variable: string): Row => ({ setting: name, value, variable });
const settings = (rows: Row[]): Table => ({
  columns: SETTING_COLUMNS,
  rows,
  summary: [],
  note: 'Read from the API server’s environment. Secret values are never shown. Change them on the server and restart the API.',
});

/**
 * Read-only views of how the platform itself is set up: the SEO files the site is serving, which
 * integrations are configured, what runs on a timer and how much disk the media uses.
 */
@Injectable()
export class AdminPlatformService {
  constructor(private readonly prisma: PrismaService) {}

  static readonly RESOURCES = [
    'xml-sitemap',
    'robots-txt',
    'llms-txt',
    'ai-crawler-management',
    'external-content-providers',
    'payment-integrations',
    'storage-providers',
    'webhooks',
    'api-configuration',
    'scheduled-tasks',
    'queue-monitoring',
    'storage-usage',
  ] as const;

  async get(resource: string, query: ContentQuery): Promise<ModuleResult> {
    const p = toPaging(query);
    const table = await this.run(resource);
    const q = p.q.toLowerCase();
    const rows = q ? table.rows.filter((r) => Object.values(r).some((v) => String(v ?? '').toLowerCase().includes(q))) : table.rows;
    return { ...table, rows: rows.slice(p.skip, p.skip + p.pageSize), total: rows.length, page: p.page, pageSize: p.pageSize };
  }

  private async run(resource: string): Promise<Table> {
    switch (resource) {
      case 'xml-sitemap':
        return this.sitemap();
      case 'robots-txt':
        return this.textFile('/robots.txt');
      case 'llms-txt':
        return this.textFile('/llms.txt');
      case 'ai-crawler-management':
        return this.aiCrawlers();
      case 'external-content-providers':
        return settings([
          setting('Quran Foundation client ID', isSet('QURAN_FOUNDATION_CLIENT_ID', 'QF_CLIENT_ID'), 'QF_CLIENT_ID'),
          setting('Quran Foundation client secret', isSet('QURAN_FOUNDATION_CLIENT_SECRET', 'QF_CLIENT_SECRET'), 'QF_CLIENT_SECRET'),
          setting('Google Gemini (Ask AI)', isSet('GEMINI_API_KEY'), 'GEMINI_API_KEY'),
          setting('Speech synthesis service', env('TTS_URL') ? 'Set' : 'Not set', 'TTS_URL'),
          setting('Cloudflare Turnstile (bot check)', isSet('TURNSTILE_SECRET_KEY'), 'TURNSTILE_SECRET_KEY'),
        ]);
      case 'payment-integrations':
        return settings([
          setting('Stripe secret key', isSet('STRIPE_SECRET_KEY'), 'STRIPE_SECRET_KEY'),
          setting('Stripe publishable key', isSet('STRIPE_PUBLISHABLE_KEY'), 'STRIPE_PUBLISHABLE_KEY'),
          setting('Stripe webhook signing secret', isSet('STRIPE_WEBHOOK_SECRET'), 'STRIPE_WEBHOOK_SECRET'),
          setting('Stripe mode', !env('STRIPE_SECRET_KEY') ? 'Not set' : /^(sk|rk)_live_/.test(env('STRIPE_SECRET_KEY')) ? 'Live' : 'Test', 'STRIPE_SECRET_KEY'),
        ]);
      case 'storage-providers':
        return settings([
          setting('Storage type', 'Local disk on the API server', '–'),
          setting('Audio folder', env('AUDIO_STORAGE_PATH') || 'storage/audio (default)', 'AUDIO_STORAGE_PATH'),
          setting('Public audio address', env('AUDIO_PUBLIC_BASE_URL') || 'Not set', 'AUDIO_PUBLIC_BASE_URL'),
          setting('Speech cache folder', env('TTS_CACHE_PATH') || 'storage/tts (default)', 'TTS_CACHE_PATH'),
        ]);
      case 'webhooks':
        return settings([
          setting('Stripe events: POST /donations/webhook', isSet('STRIPE_WEBHOOK_SECRET'), 'STRIPE_WEBHOOK_SECRET'),
          setting('Email delivery events: POST /email/webhooks/events', isSet('EMAIL_WEBHOOK_SECRET'), 'EMAIL_WEBHOOK_SECRET'),
        ]);
      case 'api-configuration':
        return settings([
          setting('Environment', env('NODE_ENV') || 'development', 'NODE_ENV'),
          setting('Route prefix', env('API_PREFIX') || 'api/v1', 'API_PREFIX'),
          setting('Site address', siteUrl(), 'FRONTEND_URL'),
          setting('Allowed web origins', env('CORS_ORIGINS') || 'Not set', 'CORS_ORIGINS'),
          setting('Redis cache', env('REDIS_URL') ? 'Set' : 'Not set', 'REDIS_URL'),
          setting('Cache lifetime (seconds)', env('CACHE_TTL_SECONDS') || 'Default', 'CACHE_TTL_SECONDS'),
        ]);
      case 'scheduled-tasks':
        return this.scheduledTasks();
      case 'queue-monitoring':
        return this.emailQueue();
      case 'storage-usage':
        return this.storageUsage();
      default:
        throw new NotFoundException(`Unknown admin platform resource "${resource}"`);
    }
  }

  /** The path is fixed by the caller and the host comes from server configuration, never from the request. */
  private async load(path: string): Promise<string | null> {
    try {
      const res = await fetch(`${siteUrl()}${path}`, { signal: AbortSignal.timeout(8000) });
      return res.ok ? await res.text() : null;
    } catch {
      return null;
    }
  }

  private unreachable(path: string, columns: ModuleColumn[]): Table {
    return { columns, rows: [], summary: [], note: `Could not load ${siteUrl()}${path} from the API server, so nothing is listed.` };
  }

  private async sitemap(): Promise<Table> {
    const columns: ModuleColumn[] = [
      { key: 'url', label: 'URL' },
      { key: 'lastModified', label: 'Last modified' },
    ];
    const body = await this.load('/sitemap.xml');
    if (body === null) return this.unreachable('/sitemap.xml', columns);
    const rows = [...body.matchAll(/<(?:url|sitemap)>([\s\S]*?)<\/(?:url|sitemap)>/g)].map(([, entry]) => ({
      url: unescapeXml(/<loc>\s*([\s\S]*?)\s*<\/loc>/.exec(entry)?.[1] ?? ''),
      lastModified: /<lastmod>\s*([\s\S]*?)\s*<\/lastmod>/.exec(entry)?.[1] ?? '',
    }));
    const index = body.includes('<sitemapindex');
    return {
      columns,
      rows,
      summary: [{ label: index ? 'Child sitemaps' : 'URLs listed', value: fmt(rows.length) }],
      note: `Read from ${siteUrl()}/sitemap.xml. The sitemap is generated by the site code.`,
    };
  }

  private async textFile(path: string): Promise<Table> {
    const columns: ModuleColumn[] = [
      { key: 'line', label: 'Line', kind: 'number' },
      { key: 'text', label: 'Content' },
    ];
    const body = await this.load(path);
    if (body === null) return this.unreachable(path, columns);
    const rows = body.replace(/\n$/, '').split(/\r?\n/).map((text, i) => ({ line: i + 1, text }));
    return { columns, rows, summary: [{ label: 'Lines', value: fmt(rows.length) }], note: `Read from ${siteUrl()}${path}. The file is generated by the site code.` };
  }

  private async aiCrawlers(): Promise<Table> {
    const columns: ModuleColumn[] = [
      { key: 'crawler', label: 'Crawler' },
      { key: 'access', label: 'Access', kind: 'status' },
      { key: 'rule', label: 'Rule group' },
      { key: 'blockedPaths', label: 'Blocked paths' },
    ];
    const body = await this.load('/robots.txt');
    if (body === null) return this.unreachable('/robots.txt', columns);
    const groups = parseRobots(body);
    const rows = AI_CRAWLERS.map((crawler) => {
      const own = groups.filter((g) => g.agents.some((a) => a.toLowerCase() === crawler.toLowerCase()));
      const matched = own.length ? own : groups.filter((g) => g.agents.includes('*'));
      const blocked = matched.flatMap((g) => g.disallow);
      const allowed = matched.flatMap((g) => g.allow);
      return {
        crawler,
        access: blocked.includes('/') && !allowed.includes('/') ? 'Blocked' : 'Allowed',
        rule: own.length ? crawler : matched.length ? '*' : 'No rule',
        blockedPaths: blocked.join(', '),
      };
    });
    return { columns, rows, summary: [], note: 'Worked out from the live robots.txt. To change access, edit the site’s robots rules and redeploy.' };
  }

  private scheduledTasks(): Table {
    const flag = env('RECITER_SYNC_ENABLED').toLowerCase();
    const hasCredentials = !!env('QURAN_FOUNDATION_CLIENT_ID', 'QF_CLIENT_ID') && !!env('QURAN_FOUNDATION_CLIENT_SECRET', 'QF_CLIENT_SECRET');
    const sync = (flag ? !['0', 'false', 'off', 'no'].includes(flag) : hasCredentials) ? 'enabled' : 'disabled';
    const email = env('EMAIL_WORKER_ENABLED') === 'false' ? 'disabled' : 'enabled';
    const seconds = Math.max(1000, Number(env('EMAIL_WORKER_INTERVAL_MS')) || 15_000) / 1000;
    return {
      columns: [
        { key: 'task', label: 'Task' },
        { key: 'every', label: 'Runs every' },
        { key: 'status', label: 'Status', kind: 'status' },
      ],
      rows: [
        { task: 'Reciter sync (incremental)', every: every(positive(env('RECITER_SYNC_INCREMENTAL_INTERVAL_MIN'), 360)), status: sync },
        { task: 'Reciter sync (full)', every: every(positive(env('RECITER_SYNC_FULL_INTERVAL_HOURS'), 168) * 60), status: sync },
        { task: 'Reciter sync (retry failed)', every: every(positive(env('RECITER_SYNC_RETRY_INTERVAL_MIN'), 60)), status: sync },
        { task: 'Email delivery', every: `${seconds} seconds`, status: email },
      ],
      summary: [],
      note: 'These run on timers inside the API process. Past reciter sync runs are under Synchronization Logs.',
    };
  }

  private async emailQueue(): Promise<Table> {
    const groups = await this.prisma.emailMessage.groupBy({ by: ['status'], _count: { _all: true } });
    const rows = groups.map((g) => ({ status: g.status, messages: g._count._all }));
    const count = (status: string) => fmt(rows.find((r) => r.status === status)?.messages ?? 0);
    return {
      columns: [
        { key: 'status', label: 'Status', kind: 'status' },
        { key: 'messages', label: 'Messages', kind: 'number', align: 'right' },
      ],
      rows,
      summary: [
        { label: 'Waiting to send', value: count('queued') },
        { label: 'Failed', value: count('failed') },
      ],
      note: 'The email queue is the only queue on the platform.',
    };
  }

  private async storageUsage(): Promise<Table> {
    const stores = [
      { store: 'Audio files', root: env('AUDIO_STORAGE_PATH') || join(process.cwd(), 'storage', 'audio') },
      { store: 'Speech cache', root: env('TTS_CACHE_PATH') || join(process.cwd(), 'storage', 'tts') },
    ];
    const rows: Row[] = [];
    const missing: string[] = [];
    let files = 0;
    let bytes = 0;
    for (const { store, root } of stores) {
      try {
        const entries = await readdir(root, { withFileTypes: true });
        const loose = { files: 0, bytes: 0 };
        for (const entry of entries) {
          const path = join(root, entry.name);
          if (entry.isDirectory()) {
            const m = await measure(path);
            rows.push({ store, folder: entry.name, files: m.files, size: size(m.bytes) });
            files += m.files;
            bytes += m.bytes;
          } else if (entry.isFile()) {
            loose.files += 1;
            loose.bytes += (await stat(path)).size;
          }
        }
        if (loose.files) rows.push({ store, folder: '(top level)', files: loose.files, size: size(loose.bytes) });
        files += loose.files;
        bytes += loose.bytes;
      } catch {
        missing.push(store.toLowerCase());
      }
    }
    return {
      columns: [
        { key: 'store', label: 'Store' },
        { key: 'folder', label: 'Folder' },
        { key: 'files', label: 'Files', kind: 'number', align: 'right' },
        { key: 'size', label: 'Size', align: 'right' },
      ],
      rows,
      summary: [
        { label: 'Files', value: fmt(files) },
        { label: 'Total size', value: size(bytes) },
      ],
      note: missing.length ? `Folder not found for: ${missing.join(', ')}.` : 'Measured on the API server’s disk. Database size is under Database Status.',
    };
  }
}
