import { NotFoundException } from '@nestjs/common';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { AdminPlatformService } from './admin-platform.service';

const ENV = { ...process.env };
const ROBOTS = `User-Agent: *
Allow: /
Disallow: /admin

User-Agent: GPTBot
User-Agent: ClaudeBot
Disallow: /

Sitemap: https://example.test/sitemap.xml
`;

const respond = (body: string, ok = true) => ({ ok, status: ok ? 200 : 500, text: async () => body }) as Response;
const service = (prisma: unknown = {}) => new AdminPlatformService(prisma as never);

describe('AdminPlatformService', () => {
  beforeEach(() => {
    process.env = { ...ENV, FRONTEND_URL: 'https://example.test' };
  });
  afterEach(() => jest.restoreAllMocks());
  afterAll(() => {
    process.env = ENV;
  });

  it('rejects unknown resources and has unique keys', async () => {
    await expect(service().get('nope', {})).rejects.toBeInstanceOf(NotFoundException);
    expect(new Set(AdminPlatformService.RESOURCES).size).toBe(AdminPlatformService.RESOURCES.length);
  });

  it('never returns a secret value, only whether it is set', async () => {
    const secrets = ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'EMAIL_WEBHOOK_SECRET', 'QF_CLIENT_SECRET', 'QF_CLIENT_ID', 'GEMINI_API_KEY', 'TURNSTILE_SECRET_KEY'];
    for (const key of secrets) process.env[key] = `leak-${key}`;
    for (const resource of ['external-content-providers', 'payment-integrations', 'storage-providers', 'webhooks', 'api-configuration']) {
      const res = await service().get(resource, {});
      expect(res.rows.length).toBeGreaterThan(0);
      expect(JSON.stringify(res)).not.toContain('leak-');
    }
  });

  it('lists the URLs in the live sitemap and filters them', async () => {
    const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue(
      respond('<urlset><url><loc>https://example.test/a?x=1&amp;y=2</loc><lastmod>2026-12-01</lastmod></url><url><loc>https://example.test/b</loc></url></urlset>'),
    );
    const res = await service().get('xml-sitemap', { q: '/a' });
    expect(fetchMock.mock.calls[0][0]).toBe('https://example.test/sitemap.xml');
    expect(res.total).toBe(1);
    expect(res.rows[0]).toEqual({ url: 'https://example.test/a?x=1&y=2', lastModified: '2026-12-01' });
  });

  it('says so when the site cannot be reached, without inventing rows', async () => {
    jest.spyOn(global, 'fetch').mockRejectedValue(new Error('ECONNREFUSED'));
    const res = await service().get('robots-txt', {});
    expect(res.rows).toEqual([]);
    expect(res.note).toContain('Could not load');
  });

  it('works out each AI crawler’s access from robots.txt', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue(respond(ROBOTS));
    const res = await service().get('ai-crawler-management', { pageSize: '100' });
    const of = (name: string) => res.rows.find((r) => r.crawler === name);
    expect(of('GPTBot')).toMatchObject({ access: 'Blocked' });
    expect(of('ClaudeBot')).toMatchObject({ access: 'Blocked' });
    expect(of('PerplexityBot')).toMatchObject({ access: 'Allowed', rule: '*', blockedPaths: '/admin' });
  });

  it('counts the email queue by status', async () => {
    const prisma = { emailMessage: { groupBy: jest.fn().mockResolvedValue([{ status: 'queued', _count: { _all: 3 } }, { status: 'failed', _count: { _all: 1 } }]) } };
    const res = await service(prisma).get('queue-monitoring', {});
    expect(res.rows).toEqual([{ status: 'queued', messages: 3 }, { status: 'failed', messages: 1 }]);
    expect(res.summary).toContainEqual({ label: 'Waiting to send', value: '3' });
  });

  it('reports whether scheduled work is switched on', async () => {
    process.env.EMAIL_WORKER_ENABLED = 'false';
    process.env.RECITER_SYNC_ENABLED = 'true';
    const res = await service().get('scheduled-tasks', {});
    expect(res.rows.find((r) => r.task === 'Email delivery')).toMatchObject({ status: 'disabled' });
    expect(res.rows.find((r) => r.task === 'Reciter sync (incremental)')).toMatchObject({ status: 'enabled', every: '6 hours' });
  });

  it('measures the files actually on disk', async () => {
    const root = mkdtempSync(join(tmpdir(), 'qp-storage-'));
    try {
      mkdirSync(join(root, 'audio', 'reciter'), { recursive: true });
      writeFileSync(join(root, 'audio', 'reciter', '1.mp3'), Buffer.alloc(2048));
      process.env.AUDIO_STORAGE_PATH = join(root, 'audio');
      process.env.TTS_CACHE_PATH = join(root, 'missing');
      const res = await service().get('storage-usage', {});
      expect(res.rows).toContainEqual({ store: 'Audio files', folder: 'reciter', files: 1, size: '2 KB' });
      expect(res.summary).toContainEqual({ label: 'Total size', value: '2 KB' });
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
