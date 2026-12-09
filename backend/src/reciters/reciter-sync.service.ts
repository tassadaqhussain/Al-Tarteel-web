import { Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../cache/cache.service';
import { QfClientService, QfNotConfiguredError } from './qf-client.service';
import { LEGACY_IDENTITY_MAP, buildIdentityIndex, slugify, type IdentityMapping } from './reciter-identity-map';
import type { QfChapterAudioFile, QfChapterReciter, QfRecitation } from './qf-types';

export type SyncMode = 'full' | 'incremental' | 'reciter' | 'chapter_audio' | 'ayah_audio' | 'retry_failed';

export interface SyncOptions {
  mode: SyncMode;
  dryRun?: boolean;
  triggeredBy?: string;
  /** Local reciters.id for mode "reciter" (or to narrow chapter/ayah audio). */
  reciterId?: number;
  /** Also sync verse-by-verse (ayah) audio in full/incremental runs. */
  includeAyahAudio?: boolean;
}

export interface SyncFailure {
  kind: 'directory' | 'chapter_audio' | 'ayah_audio' | 'info';
  resourceId?: number;
  qfId?: number;
  chapter?: number;
  message: string;
}

export interface SyncCounters {
  reciters: { created: number; updated: number; linked: number; skippedInvalid: number; deactivated: number };
  resources: { created: number; updated: number; deactivated: number };
  chapterAudio: { created: number; updated: number; unchanged: number; skippedInvalid: number };
  ayahAudio: { created: number; updated: number; unchanged: number; skippedInvalid: number };
  partialResources: number;
}

export const RECITER_CACHE_PREFIX = 'reciters:';
const SYNC_LOCK_KEY = 8_201_001; // pg advisory lock id for reciter sync
const AYAH_AUDIO_ORIGIN = 'https://audio.qurancdn.com/';
const CHAPTERS = 114;

const emptyCounters = (): SyncCounters => ({
  reciters: { created: 0, updated: 0, linked: 0, skippedInvalid: 0, deactivated: 0 },
  resources: { created: 0, updated: 0, deactivated: 0 },
  chapterAudio: { created: 0, updated: 0, unchanged: 0, skippedInvalid: 0 },
  ayahAudio: { created: 0, updated: 0, unchanged: 0, skippedInvalid: 0 },
  partialResources: 0,
});

/** Bounded-concurrency map; never rejects (fn handles its own errors). */
export async function pool<T>(items: T[], size: number, fn: (item: T) => Promise<void>) {
  let i = 0;
  const worker = async () => {
    while (i < items.length) {
      const item = items[i++];
      await fn(item);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(size, items.length || 1)) }, worker));
}

export function resolveAyahAudioUrl(url: string): string {
  return /^https?:\/\//i.test(url) ? url : `${AYAH_AUDIO_ORIGIN}${url.replace(/^\/+/, '')}`;
}

@Injectable()
export class QuranFoundationReciterSyncService {
  private readonly logger = new Logger(QuranFoundationReciterSyncService.name);
  /** Local guard so one process never even queues two runs. */
  private running = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly qf: QfClientService,
    private readonly cache: CacheService,
  ) {}

  get incrementalMaxAgeHours() {
    const n = Number(process.env.RECITER_SYNC_STALE_HOURS);
    return Number.isFinite(n) && n > 0 ? n : 20;
  }

  async createLog(opts: SyncOptions) {
    return this.prisma.reciterSyncLog.create({
      data: {
        mode: opts.mode,
        status: 'running',
        dryRun: Boolean(opts.dryRun),
        triggeredBy: opts.triggeredBy ?? 'scheduler',
        targetId: opts.reciterId ?? null,
      },
    });
  }

  /** Create a log row and run to completion. */
  async run(opts: SyncOptions) {
    const log = await this.createLog(opts);
    return this.execute(log.id, opts);
  }

  /**
   * Run a sync under a Postgres advisory lock so concurrent triggers (several
   * API instances, scheduler + admin) cannot overlap. Never deactivates data
   * unless the whole run succeeded.
   */
  async execute(logId: number, opts: SyncOptions) {
    const finish = (status: string, counters: SyncCounters | null, errors: SyncFailure[], message?: string) =>
      this.prisma.reciterSyncLog.update({
        where: { id: logId },
        data: {
          status,
          counters: (counters ?? undefined) as unknown as Prisma.InputJsonValue,
          errors: errors.length ? (errors.slice(0, 200) as unknown as Prisma.InputJsonValue) : undefined,
          message: message ?? null,
          finishedAt: new Date(),
        },
      });

    if (!this.qf.isConfigured()) {
      return finish('skipped', null, [], 'Quran Foundation credentials are not configured');
    }
    if (this.running) return finish('skipped', null, [], 'A sync is already running in this process');
    this.running = true;
    try {
      const outcome = await this.prisma.$transaction(
        async (tx) => {
          const rows = await tx.$queryRaw<{ locked: boolean }[]>`SELECT pg_try_advisory_xact_lock(${SYNC_LOCK_KEY}) AS locked`;
          if (!rows[0]?.locked) return null;
          return this.runLocked(opts);
        },
        { timeout: 60 * 60 * 1000, maxWait: 10_000 },
      );
      if (!outcome) return finish('skipped', null, [], 'Another sync holds the advisory lock');
      if (!opts.dryRun) await this.cache.delByPrefix(RECITER_CACHE_PREFIX);
      return finish(outcome.status, outcome.counters, outcome.errors, outcome.message);
    } catch (e: any) {
      this.logger.error(`Reciter sync failed: ${e?.message}`);
      return finish('failed', null, [{ kind: 'directory', message: String(e?.message ?? e).slice(0, 500) }], 'Sync aborted; no data was deactivated');
    } finally {
      this.running = false;
    }
  }

  // ───────────────────────── internals ─────────────────────────

  private async runLocked(opts: SyncOptions) {
    console.log('T start', Date.now());
    const counters = emptyCounters();
    const errors: SyncFailure[] = [];
    const dry = Boolean(opts.dryRun);
    const { mode } = opts;
    let directoryComplete = false;
    let seenChapterIds = new Set<number>();
    let seenAyahIds = new Set<number>();

    const wantsDirectory = mode === 'full' || mode === 'incremental' || mode === 'reciter';
    if (wantsDirectory) {
      try {
        const dir = await this.syncDirectory(counters, dry, mode === 'full');
        directoryComplete = dir.complete;
        seenChapterIds = dir.chapterIds;
        seenAyahIds = dir.ayahIds;
        errors.push(...dir.failures);
      } catch (e: any) {
        // Directory unavailable: keep serving what we have, change nothing else.
        errors.push({ kind: 'directory', message: String(e?.message ?? e).slice(0, 500) });
        return { status: 'failed', counters, errors, message: 'Directory fetch failed; existing data left untouched' };
      }
    }

    console.log('T dir done', Date.now());
    // Select audio targets.
    const targets = await this.selectTargets(opts);
    const wantChapter = mode !== 'ayah_audio';
    const wantAyah = mode === 'ayah_audio' || mode === 'retry_failed' || (opts.includeAyahAudio ?? mode === 'full');

    await pool(wantChapter ? targets.chapter : [], this.qf.config.concurrency, async (res) => {
      try {
        await this.syncChapterAudio(res, counters, dry);
      } catch (e: any) {
        errors.push({ kind: 'chapter_audio', resourceId: res.id, qfId: res.qfId, message: String(e?.message ?? e).slice(0, 300) });
      }
    });

    console.log('T chapter done', Date.now());
    if (wantAyah) {
      for (const res of targets.ayah) {
        await this.syncAyahAudio(res, counters, errors, dry, targets.retryChapters.get(res.id));
      }
    }

    console.log('T ayah done', Date.now());
    // Deactivation only after a COMPLETE, error-free full sync.
    if (!dry && mode === 'full' && directoryComplete && errors.length === 0 && seenChapterIds.size > 0) {
      const gone = await this.prisma.reciter.updateMany({
        where: { source: 'quran_foundation', isActive: true, qfChapterReciterId: { notIn: [...seenChapterIds] } },
        data: { isActive: false },
      });
      counters.reciters.deactivated = gone.count;
      const goneC = await this.prisma.recitationResource.updateMany({
        where: { type: 'chapter', isActive: true, qfId: { notIn: [...seenChapterIds] } },
        data: { isActive: false },
      });
      const goneA = await this.prisma.recitationResource.updateMany({
        where: { type: 'ayah', isActive: true, qfId: { notIn: [...seenAyahIds] } },
        data: { isActive: false },
      });
      counters.resources.deactivated = goneC.count + goneA.count;
    }

    const status = errors.length === 0 ? 'success' : 'partial';
    return { status, counters, errors, message: dry ? 'Dry run: nothing was written' : undefined };
  }

  /** Fetch reciters + resources and upsert them in one transaction. */
  private async syncDirectory(counters: SyncCounters, dry: boolean, fetchInfo: boolean) {
    const [chapterReciters, recitations] = await Promise.all([this.qf.listChapterReciters(), this.qf.listRecitations()]);
    if (chapterReciters.length === 0 && recitations.length === 0) {
      throw new Error('Quran Foundation returned empty reciter lists; refusing to sync');
    }
    const failures: SyncFailure[] = [];
    const { byChapter, byAyah } = buildIdentityIndex();
    const chapterIds = new Set<number>();
    const ayahIds = new Set<number>();

    // Optional per-recitation info text (outside the DB transaction).
    const infos = new Map<number, string | null>();
    if (fetchInfo) {
      await pool(recitations, this.qf.config.concurrency, async (r) => {
        try {
          infos.set(r.id, await this.qf.getRecitationInfo(r.id));
        } catch (e: any) {
          failures.push({ kind: 'info', qfId: r.id, message: String(e?.message ?? e).slice(0, 200) });
        }
      });
    }

    await this.prisma.$transaction(
      async (tx) => {
        const existing = await tx.reciter.findMany({ select: { id: true, slug: true, qfChapterReciterId: true, source: true, metadata: true, qirat: true } });
        const bySlug = new Map(existing.map((r) => [r.slug, r]));
        const byQf = new Map(existing.filter((r) => r.qfChapterReciterId !== null).map((r) => [r.qfChapterReciterId as number, r]));
        const usedSlugs = new Set(existing.map((r) => r.slug));
        const reciterIdForChapter = new Map<number, number>();
        const now = new Date();

        for (const r of chapterReciters) {
          if (!Number.isInteger(r.id) || !r.name?.trim()) {
            counters.reciters.skippedInvalid++;
            continue;
          }
          chapterIds.add(r.id);
          const meta = { qf: this.reciterMeta(r) } as unknown as Prisma.InputJsonValue;
          let row = byQf.get(r.id);
          const legacySlug = byChapter.get(r.id);
          if (!row && legacySlug) {
            const legacy = bySlug.get(legacySlug);
            if (legacy && legacy.source === 'legacy') {
              counters.reciters.linked++;
              row = legacy as any;
            }
          }
          const mapping: IdentityMapping | undefined = legacySlug ? LEGACY_IDENTITY_MAP[legacySlug] : undefined;
          const personKey = mapping?.personKey ?? (r.reciter_id ? `qf:${r.reciter_id}` : null);
          if (row) {
            const isLegacy = row.source === 'legacy';
            counters.reciters.updated++;
            if (!dry) {
              const upd = await tx.reciter.update({
                where: { id: row.id },
                data: {
                  qfChapterReciterId: r.id,
                  qfReciterId: r.reciter_id ?? null,
                  personKey,
                  qirat: row.qirat ?? r.qirat?.name ?? null,
                  metadata: meta,
                  lastSyncedAt: now,
                  // Legacy display fields (name/style/baseUrl/sort/default) are curated: never overwritten.
                  ...(isLegacy ? {} : { name: r.name.trim(), style: r.style?.name ?? null, isActive: true }),
                },
              });
              reciterIdForChapter.set(r.id, upd.id);
            } else reciterIdForChapter.set(r.id, row.id);
          } else {
            counters.reciters.created++;
            if (!dry) {
              let slug = slugify(r.name) || `reciter-${r.id}`;
              const styleSlug = slugify(r.style?.name ?? '');
              if (styleSlug && styleSlug !== 'murattal') slug = `${slug}-${styleSlug}`;
              if (usedSlugs.has(slug)) slug = `${slug}-${r.id}`;
              usedSlugs.add(slug);
              const created = await tx.reciter.create({
                data: {
                  name: r.name.trim(),
                  slug,
                  style: r.style?.name ?? null,
                  qirat: r.qirat?.name ?? null,
                  qfChapterReciterId: r.id,
                  qfReciterId: r.reciter_id ?? null,
                  personKey,
                  sortOrder: 1000 + r.id,
                  source: 'quran_foundation',
                  metadata: meta,
                  lastSyncedAt: now,
                },
              });
              reciterIdForChapter.set(r.id, created.id);
              bySlug.set(slug, { ...created } as any);
            }
          }
        }

        // Resources: chapter type then ayah type, separate id spaces.
        const existingRes = await tx.recitationResource.findMany({ select: { id: true, type: true, qfId: true } });
        const resKey = new Map(existingRes.map((x) => [`${x.type}:${x.qfId}`, x.id]));
        for (const r of chapterReciters) {
          if (!chapterIds.has(r.id)) continue;
          const exists = resKey.has(`chapter:${r.id}`);
          exists ? counters.resources.updated++ : counters.resources.created++;
          if (dry) continue;
          const data = {
            reciterId: reciterIdForChapter.get(r.id) ?? null,
            reciterName: r.name.trim(),
            style: r.style?.name ?? null,
            qirat: r.qirat?.name ?? null,
            translatedName: r.translated_name?.name ?? null,
            isBeta: Boolean(r.beta),
            isActive: true,
            metadata: { qf: this.reciterMeta(r) } as unknown as Prisma.InputJsonValue,
            lastSyncedAt: now,
          };
          await tx.recitationResource.upsert({
            where: { type_qfId: { type: 'chapter', qfId: r.id } },
            create: { type: 'chapter', qfId: r.id, ...data },
            update: data,
          });
        }
        for (const r of recitations) {
          if (!Number.isInteger(r.id) || !r.reciter_name?.trim()) {
            continue;
          }
          ayahIds.add(r.id);
          const exists = resKey.has(`ayah:${r.id}`);
          exists ? counters.resources.updated++ : counters.resources.created++;
          if (dry) continue;
          const slug = byAyah.get(r.id);
          const local = slug ? bySlug.get(slug) : undefined;
          const data = {
            reciterId: local?.id ?? null,
            reciterName: r.reciter_name.trim(),
            style: r.style ?? null,
            translatedName: r.translated_name?.name ?? null,
            isActive: true,
            metadata: { qf: r } as unknown as Prisma.InputJsonValue,
            lastSyncedAt: now,
            ...(infos.has(r.id) ? { info: infos.get(r.id) } : {}),
          };
          await tx.recitationResource.upsert({
            where: { type_qfId: { type: 'ayah', qfId: r.id } },
            create: { type: 'ayah', qfId: r.id, ...data },
            update: data,
          });
        }
      },
      { timeout: 120_000, maxWait: 10_000 },
    );
    return { complete: failures.length === 0, chapterIds, ayahIds, failures };
  }

  private reciterMeta(r: QfChapterReciter) {
    return {
      id: r.id,
      reciter_id: r.reciter_id ?? null,
      name: r.name,
      beta: Boolean(r.beta),
      style: r.style?.name ?? null,
      qirat: r.qirat?.name ?? null,
      translated_name: r.translated_name?.name ?? null,
    };
  }

  private async selectTargets(opts: SyncOptions) {
    const where: Prisma.RecitationResourceWhereInput = { isActive: true };
    if (opts.reciterId) where.reciterId = opts.reciterId;
    let all = await this.prisma.recitationResource.findMany({ where, orderBy: { qfId: 'asc' } });
    const retryChapters = new Map<number, number[]>();

    if (opts.mode === 'retry_failed') {
      const last = await this.prisma.reciterSyncLog.findFirst({
        where: { status: { in: ['partial', 'failed'] }, dryRun: false },
        orderBy: { startedAt: 'desc' },
      });
      const failed = ((last?.errors as unknown as SyncFailure[] | null) ?? []).filter((f) => f.resourceId);
      const ids = new Set(failed.map((f) => f.resourceId as number));
      all = all.filter((r) => ids.has(r.id));
      for (const f of failed) {
        if (f.kind === 'ayah_audio' && f.chapter) {
          const list = retryChapters.get(f.resourceId as number) ?? [];
          list.push(f.chapter);
          retryChapters.set(f.resourceId as number, list);
        }
      }
      return {
        chapter: all.filter((r) => r.type === 'chapter' && failed.some((f) => f.resourceId === r.id && f.kind === 'chapter_audio')),
        ayah: all.filter((r) => r.type === 'ayah'),
        retryChapters,
      };
    }

    const stale = (r: (typeof all)[number]) =>
      opts.mode !== 'incremental' ||
      !r.lastSyncedAt ||
      r.audioCount === 0 ||
      Date.now() - (r.metadata as any)?.audioSyncedAt > this.incrementalMaxAgeHours * 3_600_000 ||
      !(r.metadata as any)?.audioSyncedAt;
    return {
      chapter: all.filter((r) => r.type === 'chapter' && stale(r)),
      ayah: all.filter((r) => r.type === 'ayah' && stale(r)),
      retryChapters,
    };
  }

  private async syncChapterAudio(res: { id: number; qfId: number; reciterId: number | null; metadata: unknown }, counters: SyncCounters, dry: boolean) {
    const files = await this.qf.listChapterRecitations(res.qfId);
    const valid: QfChapterAudioFile[] = [];
    for (const f of files) {
      if (!f || !Number.isInteger(f.chapter_id) || f.chapter_id < 1 || f.chapter_id > CHAPTERS || !f.audio_url?.trim()) {
        counters.chapterAudio.skippedInvalid++;
        continue;
      }
      valid.push(f);
    }
    // A reciter without all 114 surahs is a legitimate "partial recording" set.
    if (valid.length < CHAPTERS) counters.partialResources++;
    const existing = await this.prisma.recitationChapterAudio.findMany({
      where: { resourceId: res.id },
      select: { chapterNumber: true, audioUrl: true, durationMs: true, fileSize: true },
    });
    const have = new Map(existing.map((e) => [e.chapterNumber, e]));
    const ops: Prisma.PrismaPromise<unknown>[] = [];
    for (const f of valid) {
      const cur = have.get(f.chapter_id);
      const data = {
        audioUrl: f.audio_url.trim(),
        fileSize: f.file_size ?? null,
        format: f.format ?? null,
        durationMs: f.duration != null ? Math.round(f.duration) : null,
        reciterId: res.reciterId,
        isActive: true,
        metadata: { qfFileId: f.id ?? null } as Prisma.InputJsonValue,
      };
      if (cur && cur.audioUrl === data.audioUrl && cur.durationMs === data.durationMs && cur.fileSize === data.fileSize) {
        counters.chapterAudio.unchanged++;
        continue;
      }
      cur ? counters.chapterAudio.updated++ : counters.chapterAudio.created++;
      if (dry) continue;
      ops.push(
        this.prisma.recitationChapterAudio.upsert({
          where: { resourceId_chapterNumber: { resourceId: res.id, chapterNumber: f.chapter_id } },
          create: { resourceId: res.id, chapterNumber: f.chapter_id, ...data },
          update: data,
        }),
      );
    }
    if (dry) return;
    // Atomic per resource: either all rows of this reciter land or none.
    if (ops.length) await this.prisma.$transaction(ops);
    const count = await this.prisma.recitationChapterAudio.count({ where: { resourceId: res.id } });
    const prev = ((res.metadata as Record<string, unknown>) ?? {}) as Record<string, unknown>;
    await this.prisma.recitationResource.update({
      where: { id: res.id },
      data: { audioCount: count, metadata: { ...prev, audioSyncedAt: Date.now(), partial: valid.length < CHAPTERS } as Prisma.InputJsonValue },
    });
  }

  private async syncAyahAudio(
    res: { id: number; qfId: number; metadata: unknown },
    counters: SyncCounters,
    errors: SyncFailure[],
    dry: boolean,
    onlyChapters?: number[],
  ) {
    const chapters = onlyChapters?.length ? onlyChapters : Array.from({ length: CHAPTERS }, (_, i) => i + 1);
    const before = errors.length;
    await pool(chapters, this.qf.config.concurrency, async (chapter) => {
      try {
        const files = await this.qf.listAyahRecitations(res.qfId, chapter);
        const existing = await this.prisma.recitationAyahAudio.findMany({
          where: { resourceId: res.id, surahNumber: chapter },
          select: { verseKey: true, audioUrl: true },
        });
        const have = new Map(existing.map((e) => [e.verseKey, e.audioUrl]));
        const creates: Prisma.RecitationAyahAudioCreateManyInput[] = [];
        const updates: Prisma.PrismaPromise<unknown>[] = [];
        for (const f of files) {
          const m = /^(\d{1,3}):(\d{1,3})$/.exec(f?.verse_key ?? '');
          if (!m || !f.url?.trim() || Number(m[1]) !== chapter) {
            counters.ayahAudio.skippedInvalid++;
            continue;
          }
          const url = resolveAyahAudioUrl(f.url.trim());
          const cur = have.get(f.verse_key);
          if (cur === url) {
            counters.ayahAudio.unchanged++;
          } else if (cur === undefined) {
            counters.ayahAudio.created++;
            creates.push({ resourceId: res.id, verseKey: f.verse_key, surahNumber: chapter, ayahNumber: Number(m[2]), audioUrl: url, metadata: { raw: f.url } });
          } else {
            counters.ayahAudio.updated++;
            updates.push(
              this.prisma.recitationAyahAudio.update({
                where: { resourceId_verseKey: { resourceId: res.id, verseKey: f.verse_key } },
                data: { audioUrl: url, metadata: { raw: f.url } },
              }),
            );
          }
        }
        if (dry) return;
        await this.prisma.$transaction([
          ...(creates.length ? [this.prisma.recitationAyahAudio.createMany({ data: creates, skipDuplicates: true })] : []),
          ...updates,
        ]);
      } catch (e: any) {
        errors.push({ kind: 'ayah_audio', resourceId: res.id, qfId: res.qfId, chapter, message: String(e?.message ?? e).slice(0, 300) });
      }
    });
    if (!dry && errors.length === before) {
      const count = await this.prisma.recitationAyahAudio.count({ where: { resourceId: res.id } });
      const prev = ((res.metadata as Record<string, unknown>) ?? {}) as Record<string, unknown>;
      await this.prisma.recitationResource.update({
        where: { id: res.id },
        data: { audioCount: count, metadata: { ...prev, audioSyncedAt: Date.now() } as Prisma.InputJsonValue },
      });
    }
  }
}

export { QfNotConfiguredError };
