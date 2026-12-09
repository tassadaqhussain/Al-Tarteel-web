import { Injectable, NotFoundException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../cache/cache.service';
import { RECITER_CACHE_PREFIX } from './reciter-sync.service';

const TTL = 3600;
export const ATTRIBUTION = {
  provider: 'Quran Foundation',
  url: 'https://quran.foundation',
  note: 'Audio is streamed from official Quran Foundation / QuranCDN URLs; it is not re-hosted.',
} as const;

export interface ListQuery {
  page?: number;
  limit?: number;
  q?: string;
  style?: string;
  qirat?: string;
  country?: string;
  hasChapterAudio?: boolean;
  hasAyahAudio?: boolean;
  sort?: 'popular' | 'name' | 'recent' | 'surahs';
  order?: 'asc' | 'desc';
}

const reciterSelect = {
  id: true,
  slug: true,
  name: true,
  nameArabic: true,
  style: true,
  qirat: true,
  country: true,
  biography: true,
  portraitUrl: true,
  isDefault: true,
  isActive: true,
  source: true,
  personKey: true,
  sortOrder: true,
  lastSyncedAt: true,
  resources: {
    where: { isActive: true },
    select: { id: true, type: true, qfId: true, audioCount: true },
  },
} satisfies Prisma.ReciterSelect;

type ReciterRow = Prisma.ReciterGetPayload<{ select: typeof reciterSelect }>;

/** Stable public shape the Reciters UI can bind to. */
export function toPublicReciter(r: ReciterRow) {
  const chapter = r.resources.find((x) => x.type === 'chapter');
  const ayah = r.resources.find((x) => x.type === 'ayah');
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    nameArabic: r.nameArabic,
    style: r.style,
    qirat: r.qirat,
    country: r.country,
    biography: r.biography,
    portraitUrl: r.portraitUrl,
    isDefault: r.isDefault,
    source: r.source,
    personKey: r.personKey,
    hasChapterAudio: Boolean(chapter && chapter.audioCount > 0),
    chapterAudioCount: chapter?.audioCount ?? 0,
    hasAyahAudio: Boolean(ayah && ayah.audioCount > 0),
    ayahAudioCount: ayah?.audioCount ?? 0,
    lastSyncedAt: r.lastSyncedAt,
    attribution: r.source === 'quran_foundation' || chapter || ayah ? ATTRIBUTION : null,
  };
}

@Injectable()
export class RecitersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  private async cached<T>(key: string, load: () => Promise<T>): Promise<T> {
    const full = `${RECITER_CACHE_PREFIX}${key}`;
    const hit = await this.cache.get(full);
    if (hit) {
      try {
        return JSON.parse(hit) as T;
      } catch {
        /* fall through */
      }
    }
    const value = await load();
    await this.cache.set(full, JSON.stringify(value), TTL);
    return value;
  }

  private hash(o: unknown) {
    return createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 16);
  }

  async list(q: ListQuery) {
    const page = Math.max(1, Math.floor(q.page ?? 1));
    const limit = Math.min(100, Math.max(1, Math.floor(q.limit ?? 24)));
    const norm = { ...q, page, limit };
    return this.cached(`list:${this.hash(norm)}`, async () => {
      const and: Prisma.ReciterWhereInput[] = [{ isActive: true }];
      if (q.q?.trim()) {
        const term = q.q.trim();
        and.push({ OR: [{ name: { contains: term, mode: 'insensitive' } }, { nameArabic: { contains: term } }, { slug: { contains: term.toLowerCase() } }] });
      }
      if (q.style) and.push({ style: { equals: q.style, mode: 'insensitive' } });
      if (q.qirat) and.push({ qirat: { equals: q.qirat, mode: 'insensitive' } });
      if (q.country) and.push({ country: { equals: q.country, mode: 'insensitive' } });
      if (q.hasChapterAudio) and.push({ resources: { some: { type: 'chapter', isActive: true, audioCount: { gt: 0 } } } });
      if (q.hasAyahAudio) and.push({ resources: { some: { type: 'ayah', isActive: true, audioCount: { gt: 0 } } } });
      const where: Prisma.ReciterWhereInput = { AND: and };
      const dir = q.order === 'desc' ? 'desc' : 'asc';
      const orderBy: Prisma.ReciterOrderByWithRelationInput[] =
        q.sort === 'name'
          ? [{ name: dir }, { id: 'asc' }]
          : q.sort === 'recent'
            ? [{ createdAt: q.order === 'asc' ? 'asc' : 'desc' }, { id: 'asc' }]
            : [{ isDefault: 'desc' }, { sortOrder: dir }, { name: 'asc' }]; // "popular" = curated order
      const [total, rows] = await Promise.all([
        this.prisma.reciter.count({ where }),
        this.prisma.reciter.findMany({ where, orderBy, skip: (page - 1) * limit, take: limit, select: reciterSelect }),
      ]);
      let items = rows.map(toPublicReciter);
      if (q.sort === 'surahs') items = items.sort((a, b) => (dir === 'asc' ? 1 : -1) * (a.chapterAudioCount - b.chapterAudioCount));
      return { items, page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
    });
  }

  private async findBySlug(slug: string) {
    const r = await this.prisma.reciter.findFirst({ where: { slug, isActive: true }, select: reciterSelect });
    if (!r) throw new NotFoundException(`Reciter ${slug} not found`);
    return r;
  }

  detail(slug: string) {
    return this.cached(`detail:${slug}`, async () => toPublicReciter(await this.findBySlug(slug)));
  }

  recitations(slug: string) {
    return this.cached(`recitations:${slug}`, async () => {
      const r = await this.findBySlug(slug);
      const resources = await this.prisma.recitationResource.findMany({
        where: { reciterId: r.id, isActive: true },
        orderBy: [{ type: 'asc' }, { qfId: 'asc' }],
      });
      return {
        reciter: { id: r.id, slug: r.slug, name: r.name },
        // chapter and ayah ids are separate id spaces; `type` disambiguates.
        items: resources.map((x) => ({
          id: x.id,
          type: x.type,
          qfId: x.qfId,
          name: x.reciterName,
          style: x.style,
          qirat: x.qirat,
          info: x.info,
          isBeta: x.isBeta,
          audioCount: x.audioCount,
          lastSyncedAt: x.lastSyncedAt,
        })),
        attribution: ATTRIBUTION,
      };
    });
  }

  surahs(slug: string) {
    return this.cached(`surahs:${slug}`, async () => {
      const r = await this.findBySlug(slug);
      const rows = await this.prisma.recitationChapterAudio.findMany({
        where: { reciterId: r.id, isActive: true, resource: { isActive: true } },
        orderBy: { chapterNumber: 'asc' },
        select: { chapterNumber: true, audioUrl: true, durationMs: true, fileSize: true, format: true },
      });
      return {
        reciter: { id: r.id, slug: r.slug, name: r.name },
        total: rows.length,
        isComplete: rows.length === 114,
        items: rows.map((x) => ({ surah: x.chapterNumber, audioUrl: x.audioUrl, durationMs: x.durationMs, fileSize: x.fileSize, format: x.format })),
        attribution: ATTRIBUTION,
      };
    });
  }

  surah(slug: string, n: number) {
    if (!Number.isInteger(n) || n < 1 || n > 114) throw new NotFoundException('Surah not found');
    return this.cached(`surah:${slug}:${n}`, async () => {
      const r = await this.findBySlug(slug);
      const row = await this.prisma.recitationChapterAudio.findFirst({
        where: { reciterId: r.id, chapterNumber: n, isActive: true, resource: { isActive: true } },
        select: { chapterNumber: true, audioUrl: true, durationMs: true, fileSize: true, format: true },
      });
      if (!row) throw new NotFoundException(`No ${r.name} recording of surah ${n}`);
      const ayahCount = await this.prisma.recitationAyahAudio.count({ where: { surahNumber: n, resource: { reciterId: r.id, isActive: true } } });
      return {
        reciter: { id: r.id, slug: r.slug, name: r.name },
        surah: row.chapterNumber,
        audioUrl: row.audioUrl,
        durationMs: row.durationMs,
        fileSize: row.fileSize,
        format: row.format,
        hasAyahAudio: ayahCount > 0,
        attribution: ATTRIBUTION,
      };
    });
  }

  /** Other styles/recordings of the same person (grouped by official person id or reviewed mapping). */
  styles(slug: string) {
    return this.cached(`styles:${slug}`, async () => {
      const r = await this.findBySlug(slug);
      const siblings = r.personKey
        ? await this.prisma.reciter.findMany({ where: { personKey: r.personKey, isActive: true }, orderBy: { sortOrder: 'asc' }, select: reciterSelect })
        : [r];
      return { personKey: r.personKey, items: siblings.map(toPublicReciter) };
    });
  }

  filters() {
    return this.cached('filters', async () => {
      const rows = await this.prisma.reciter.findMany({ where: { isActive: true }, select: { style: true, qirat: true, country: true } });
      const uniq = (xs: (string | null)[]) => [...new Set(xs.filter((x): x is string => Boolean(x)))].sort();
      return {
        styles: uniq(rows.map((r) => r.style)),
        qirat: uniq(rows.map((r) => r.qirat)),
        countries: uniq(rows.map((r) => r.country)),
        sorts: ['popular', 'name', 'recent', 'surahs'],
      };
    });
  }

  statistics() {
    return this.cached('statistics', async () => {
      const [reciters, chapterResources, ayahResources, chapterAudio, ayahAudio, lastLog] = await Promise.all([
        this.prisma.reciter.count({ where: { isActive: true } }),
        this.prisma.recitationResource.count({ where: { type: 'chapter', isActive: true } }),
        this.prisma.recitationResource.count({ where: { type: 'ayah', isActive: true } }),
        this.prisma.recitationChapterAudio.count({ where: { isActive: true } }),
        this.prisma.recitationAyahAudio.count(),
        this.prisma.reciterSyncLog.findFirst({ where: { status: { in: ['success', 'partial'] }, dryRun: false }, orderBy: { finishedAt: 'desc' }, select: { finishedAt: true, status: true } }),
      ]);
      return { reciters, chapterResources, ayahResources, chapterAudioFiles: chapterAudio, ayahAudioFiles: ayahAudio, lastSync: lastLog };
    });
  }

  /** Legacy preference migration: stored slug or numeric id still resolves to the canonical reciter. */
  async resolve(input: { slug?: string; id?: number }) {
    const r = input.id
      ? await this.prisma.reciter.findUnique({ where: { id: input.id }, select: { id: true, slug: true, isActive: true } })
      : input.slug
        ? await this.prisma.reciter.findUnique({ where: { slug: input.slug }, select: { id: true, slug: true, isActive: true } })
        : null;
    if (!r) throw new NotFoundException('Reciter not found');
    return { id: r.id, slug: r.slug, isActive: r.isActive };
  }
}
