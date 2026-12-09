/**
 * Integration tests against a real PostgreSQL (needs the reciter tables, e.g. `prisma db push`).
 *   TEST_DATABASE_URL=postgresql://user:pass@localhost:5499/t?schema=public npx jest reciter-sync.integration
 * Skipped when TEST_DATABASE_URL is not set. Truncates reciter tables — use a throwaway DB.
 */
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../cache/cache.service';
import { QuranFoundationReciterSyncService } from './reciter-sync.service';
import { RecitersService } from './reciters.service';
import { QfHttpError } from './qf-client.service';

const URL = process.env.TEST_DATABASE_URL;
const d = URL ? describe : describe.skip;
jest.setTimeout(20000);

const cr = (id: number, name: string, extra: any = {}) => ({
  id,
  reciter_id: id,
  name,
  beta: false,
  style: { name: 'Murattal' },
  qirat: { name: 'Hafs' },
  ...extra,
});
const files = (n: number, base = 'https://dl.test/a') =>
  Array.from({ length: n }, (_, i) => ({ id: 100 + i, chapter_id: i + 1, audio_url: `${base}/${i + 1}.mp3`, format: 'mp3', file_size: 1000 + i, duration: 60000 + i }));

function fakeQf() {
  const qf: any = {
    isConfigured: jest.fn().mockReturnValue(true),
    config: { concurrency: 2 },
    chapterReciters: [
      cr(7, 'Mishari Rashid al-`Afasy', { reciter_id: 6 }),
      cr(2, 'Abdul Basit Abdul Samad', { reciter_id: 1 }),
      cr(1, 'Abdul Basit Abdul Samad', { reciter_id: 1, style: { name: 'Mujawwad' } }),
      cr(900, 'New Reciter'),
    ] as any[],
    recitations: [
      { id: 7, reciter_name: 'Mishari Rashid al-Afasy', style: null },
      { id: 900, reciter_name: 'Unmapped Ayah Reciter', style: null },
    ] as any[],
    chapterFiles: {} as Record<number, any[] | Error>,
    ayahFiles: (id: number, ch: number) => (ch <= 2 ? [{ verse_key: `${ch}:1`, url: `Dir/mp3/${String(ch).padStart(3, '0')}001.mp3` }] : []),
    listChapterReciters: jest.fn(async () => {
      if (qf.dirError) throw qf.dirError;
      return qf.chapterReciters;
    }),
    listRecitations: jest.fn(async () => qf.recitations),
    getRecitationInfo: jest.fn(async () => null),
    listChapterRecitations: jest.fn(async (id: number) => {
      const v = qf.chapterFiles[id] ?? files(114);
      if (v instanceof Error) throw v;
      return v;
    }),
    listAyahRecitations: jest.fn(async (id: number, ch: number) => qf.ayahFiles(id, ch)),
  };
  return qf;
}

d('QuranFoundationReciterSyncService (PostgreSQL)', () => {
  let prisma: PrismaService;
  let qf: any;
  let svc: QuranFoundationReciterSyncService;
  let api: RecitersService;
  const cache = new CacheService();

  beforeAll(async () => {
    process.env.DATABASE_URL = URL;
    delete process.env.REDIS_URL;
    prisma = new PrismaService();
    await prisma.$connect();
    api = new RecitersService(prisma, cache);
  });
  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    await prisma.$executeRawUnsafe(
      'TRUNCATE recitation_ayah_audio, recitation_chapter_audio, recitation_resources, reciter_sync_logs, audio_files, reciters RESTART IDENTITY CASCADE',
    );
    // Legacy rows exactly as the manual directory created them (ids must survive).
    await prisma.reciter.createMany({
      data: [
        { slug: 'alafasy', name: 'Mishary Rashid Alafasy', style: 'Murattal', baseUrl: 'https://cdn/x', sortOrder: 1 },
        { slug: 'abdul-basit-murattal', name: 'Abdul Basit', style: 'Murattal', isDefault: true, sortOrder: 2 },
        { slug: 'abdul-basit-mujawwad', name: 'Abdul Basit', style: 'Mujawwad', sortOrder: 3 },
        { slug: 'husary-mujawwad', name: 'Husary', style: 'Mujawwad', sortOrder: 4 },
      ],
    });
    qf = fakeQf();
    svc = new QuranFoundationReciterSyncService(prisma, qf, cache);
  });

  const full = (o: any = {}) => svc.run({ mode: 'full', ...o });
  const counts = async () => ({
    reciters: await prisma.reciter.count(),
    resources: await prisma.recitationResource.count(),
    chapter: await prisma.recitationChapterAudio.count(),
    ayah: await prisma.recitationAyahAudio.count(),
  });

  it('full import links legacy rows by reviewed mapping, preserves ids/curated fields, adds new reciters', async () => {
    const before = await prisma.reciter.findMany({ orderBy: { id: 'asc' } });
    const log = await full();
    expect(log.status).toBe('success');
    const after = await prisma.reciter.findMany({ orderBy: { id: 'asc' } });
    expect(after.slice(0, 4).map((r) => r.id)).toEqual(before.map((r) => r.id));
    const alafasy = after.find((r) => r.slug === 'alafasy')!;
    expect(alafasy.qfChapterReciterId).toBe(7);
    expect(alafasy.name).toBe('Mishary Rashid Alafasy'); // curated name untouched
    expect(alafasy.baseUrl).toBe('https://cdn/x');
    expect(alafasy.source).toBe('legacy');
    const added = after.find((r) => r.qfChapterReciterId === 900)!;
    expect(added.source).toBe('quran_foundation');
    expect(added.slug).toBe('new-reciter');
    // optional metadata is never fabricated
    expect([added.country, added.biography, added.portraitUrl, added.nameArabic]).toEqual([null, null, null, null]);
    expect(after).toHaveLength(5); // 4 legacy + 1 new (no duplicates for mapped ones)
  });

  it('is idempotent: a second run creates nothing and changes no row counts', async () => {
    await full();
    const c1 = await counts();
    const log = await full();
    expect(await counts()).toEqual(c1);
    const c: any = log.counters;
    expect(c.chapterAudio.created + c.ayahAudio.created + c.resources.created + c.reciters.created).toBe(0);
    expect(c.chapterAudio.unchanged).toBe(4 * 114);
  });

  it('keeps chapter and ayah resource ids in separate id spaces', async () => {
    await full();
    const res = await prisma.recitationResource.findMany({ where: { qfId: 7 } });
    expect(res.map((r) => r.type).sort()).toEqual(['ayah', 'chapter']);
    expect(await prisma.recitationResource.count({ where: { type: 'chapter', qfId: 900 } })).toBe(1);
    expect(await prisma.recitationResource.count({ where: { type: 'ayah', qfId: 900 } })).toBe(1);
    // the ayah resource 900 must NOT be linked to the chapter reciter 900 (no id-based cross merge)
    const ayah900 = await prisma.recitationResource.findFirst({ where: { type: 'ayah', qfId: 900 } });
    expect(ayah900!.reciterId).toBeNull();
    // verse audio url is resolved against the official origin, not rehosted
    const v = await prisma.recitationAyahAudio.findFirst({ where: { verseKey: '1:1' } });
    expect(v!.audioUrl).toBe('https://audio.qurancdn.com/Dir/mp3/001001.mp3');
  });

  it('groups multiple styles of one person and exposes them via the styles API', async () => {
    await full();
    const styles = await api.styles('abdul-basit-murattal');
    expect(styles.personKey).toBe('qf:1');
    expect(styles.items.map((i) => i.slug).sort()).toEqual(['abdul-basit-mujawwad', 'abdul-basit-murattal']);
  });

  it('handles missing optional metadata and skips invalid entries', async () => {
    qf.chapterReciters.push({ id: 901, name: 'No Metadata' }, { id: 902, name: '  ' }, { name: 'No id' });
    const log = await full();
    const c: any = log.counters;
    expect(c.reciters.skippedInvalid).toBe(2);
    const r = await prisma.reciter.findFirst({ where: { qfChapterReciterId: 901 } });
    expect(r).toMatchObject({ style: null, qirat: null, qfReciterId: null, personKey: null });
  });

  it('records partial recordings (fewer than 114 surahs) and serves them honestly', async () => {
    qf.chapterFiles[900] = files(5).concat([{ id: 1, chapter_id: 999, audio_url: 'x' } as any, { id: 2, chapter_id: 3, audio_url: '' } as any]);
    const log = await full();
    expect((log.counters as any).partialResources).toBe(1);
    expect((log.counters as any).chapterAudio.skippedInvalid).toBe(2);
    const surahs = await api.surahs('new-reciter');
    expect(surahs.total).toBe(5);
    expect(surahs.isComplete).toBe(false);
    await expect(api.surah('new-reciter', 50)).rejects.toThrow(/No .* recording/);
    expect((await api.surah('new-reciter', 3)).audioUrl).toBe('https://dl.test/a/3.mp3');
  });

  it('dry run reports but writes nothing', async () => {
    const before = await counts();
    const log = await full({ dryRun: true });
    expect(log.status).toBe('success');
    expect(log.dryRun).toBe(true);
    expect((log.counters as any).reciters.created).toBe(1);
    expect(await counts()).toEqual(before);
  });

  it('a failed directory fetch leaves everything untouched and never deactivates', async () => {
    await full();
    const c1 = await counts();
    qf.dirError = new QfHttpError('down', 503);
    const log = await full();
    expect(log.status).toBe('failed');
    expect(await counts()).toEqual(c1);
    expect(await prisma.reciter.count({ where: { isActive: false } })).toBe(0);
  });

  it('refuses an empty directory response instead of deactivating everything', async () => {
    await full();
    qf.chapterReciters = [];
    qf.recitations = [];
    const log = await full();
    expect(log.status).toBe('failed');
    expect(await prisma.reciter.count({ where: { isActive: false } })).toBe(0);
    expect(await prisma.recitationResource.count({ where: { isActive: false } })).toBe(0);
  });

  it('a partial sync never deactivates; a clean full sync deactivates only vanished QF-sourced reciters', async () => {
    await full();
    qf.chapterReciters = qf.chapterReciters.filter((r: any) => r.id !== 900);
    qf.chapterFiles[7] = new QfHttpError('boom', 500);
    const partial = await full();
    expect(partial.status).toBe('partial');
    expect(await prisma.reciter.count({ where: { isActive: false } })).toBe(0);

    qf.chapterFiles[7] = undefined;
    const clean = await full();
    expect(clean.status).toBe('success');
    const gone = await prisma.reciter.findFirst({ where: { qfChapterReciterId: 900 } });
    expect(gone!.isActive).toBe(false);
    // legacy rows are never deactivated by the sync
    expect(await prisma.reciter.count({ where: { source: 'legacy', isActive: false } })).toBe(0);
    await expect(api.detail('new-reciter')).rejects.toThrow(/not found/);
  });

  it('retry_failed recovers only the failed resources', async () => {
    qf.chapterFiles[7] = new QfHttpError('rate limited', 429);
    const first = await full({ includeAyahAudio: false });
    expect(first.status).toBe('partial');
    expect(await prisma.recitationChapterAudio.count()).toBe(3 * 114);

    qf.chapterFiles[7] = undefined;
    qf.listChapterRecitations.mockClear();
    const retry = await svc.run({ mode: 'retry_failed' });
    expect(retry.status).toBe('success');
    expect(qf.listChapterRecitations).toHaveBeenCalledTimes(1);
    expect(await prisma.recitationChapterAudio.count()).toBe(4 * 114);
  });

  it('failed ayah chapters are recorded and retried per chapter', async () => {
    let fail = true;
    qf.listAyahRecitations.mockImplementation(async (id: number, ch: number) => {
      if (fail && id === 7 && ch === 2) throw new QfHttpError('timeout');
      return qf.ayahFiles(id, ch);
    });
    const first = await full();
    expect(first.status).toBe('partial');
    expect((first.errors as any[])[0]).toMatchObject({ kind: 'ayah_audio', chapter: 2 });
    fail = false;
    qf.listAyahRecitations.mockClear();
    const retry = await svc.run({ mode: 'retry_failed' });
    expect(retry.status).toBe('success');
    expect(qf.listAyahRecitations).toHaveBeenCalledTimes(1);
  });

  it('single-reciter sync touches only that reciter', async () => {
    await full({ includeAyahAudio: false });
    const target = await prisma.reciter.findUniqueOrThrow({ where: { slug: 'alafasy' } });
    qf.listChapterRecitations.mockClear();
    const log = await svc.run({ mode: 'reciter', reciterId: target.id, includeAyahAudio: true });
    expect(log.status).toBe('success');
    expect(qf.listChapterRecitations).toHaveBeenCalledTimes(1);
    expect(qf.listChapterRecitations).toHaveBeenCalledWith(7);
  });

  it('incremental sync skips recently synced resources', async () => {
    await full({ includeAyahAudio: false });
    qf.listChapterRecitations.mockClear();
    const log = await svc.run({ mode: 'incremental' });
    expect(log.status).toBe('success');
    expect(qf.listChapterRecitations).not.toHaveBeenCalled();
  });

  it('an advisory lock held elsewhere prevents overlap', async () => {
    let result: any;
    await prisma.$transaction(
      async (tx) => {
        await tx.$queryRaw`SELECT pg_advisory_xact_lock(8201001)::text`;
        result = await full();
      },
      { timeout: 20000 },
    );
    expect(result.status).toBe('skipped');
    expect(qf.listChapterReciters).not.toHaveBeenCalled();
  });

  it('is skipped (not failed) when credentials are missing, and data stays readable', async () => {
    await full();
    qf.isConfigured.mockReturnValue(false);
    const log = await full();
    expect(log.status).toBe('skipped');
    expect((await api.list({})).total).toBeGreaterThan(0); // site keeps serving from PostgreSQL
  });

  it('legacy preferences keep working: stored slugs/ids resolve to the same reciter after sync', async () => {
    const legacy = await prisma.reciter.findMany({ orderBy: { id: 'asc' } });
    await full();
    for (const r of legacy) {
      expect(await api.resolve({ slug: r.slug })).toMatchObject({ id: r.id, slug: r.slug });
      expect(await api.resolve({ id: r.id })).toMatchObject({ slug: r.slug });
    }
    await expect(api.resolve({ slug: 'does-not-exist' })).rejects.toThrow();
  });

  it('public list supports search, filters, sort and pagination', async () => {
    await full();
    const all = await api.list({ limit: 2, page: 1 });
    expect(all.items).toHaveLength(2);
    expect(all.total).toBe(5);
    expect(all.totalPages).toBe(3);
    expect((await api.list({ q: 'new reci' })).items.map((i) => i.slug)).toEqual(['new-reciter']);
    expect((await api.list({ style: 'mujawwad' })).items.map((i) => i.slug).sort()).toEqual(['abdul-basit-mujawwad', 'husary-mujawwad']);
    expect((await api.list({ hasAyahAudio: true })).items.map((i) => i.slug)).toEqual(['alafasy']);
    expect((await api.list({ sort: 'name', order: 'desc' })).items[0].name >= 'A').toBe(true);
    const filters = await api.filters();
    expect(filters.styles).toEqual(['Mujawwad', 'Murattal']);
    const stats = await api.statistics();
    expect(stats).toMatchObject({ reciters: 5, chapterResources: 4, ayahResources: 2 });
  });
});
