import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export type ModuleColumn = {
  key: string;
  label: string;
  kind?: 'text' | 'number' | 'arabic' | 'date' | 'status';
  align?: 'right';
};
export type Cell = string | number | null;
export type ModuleResult = {
  columns: ModuleColumn[];
  rows: Record<string, Cell>[];
  total: number;
  page: number;
  pageSize: number;
  summary: { label: string; value: string }[];
  note?: string;
};
export type ContentQuery = { page?: string; pageSize?: string; q?: string };
export type Paging = { page: number; pageSize: number; skip: number; q: string };

/** Standard Hafs count; used only to show how many ayahs the database is missing. */
const AYAHS_IN_QURAN = 6236;

export const fmt = (n: number) => n.toLocaleString('en-US');
export const pct = (part: number, whole: number) => (whole > 0 ? `${Math.round((part / whole) * 1000) / 10}%` : '–');
export const iso = (d: Date | null | undefined) => (d ? d.toISOString() : null);

function languageName(code: string): string {
  try {
    return new Intl.DisplayNames(['en'], { type: 'language' }).of(code) ?? code;
  } catch {
    return code;
  }
}

function paginate<T>(items: T[], p: Paging): T[] {
  return items.slice(p.skip, p.skip + p.pageSize);
}

/**
 * Read-only views over data the platform already stores, for the admin "Quran Management" pages.
 * Nothing here writes, and Quranic text is returned exactly as stored.
 */
@Injectable()
export class AdminContentService {
  constructor(private readonly prisma: PrismaService) {}

  static readonly RESOURCES = [
    'surahs',
    'ayahs',
    'juz-and-pages',
    'translations',
    'tafsir',
    'word-by-word',
    'transliteration',
    'tajweed',
    'languages',
    'content-sources',
    'content-synchronization',
  ] as const;

  async get(resource: string, query: ContentQuery): Promise<ModuleResult> {
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 25));
    const page = Math.max(1, Number(query.page) || 1);
    const p: Paging = { page, pageSize, skip: (page - 1) * pageSize, q: (query.q ?? '').trim().slice(0, 100) };
    switch (resource) {
      case 'surahs':
        return this.surahs(p);
      case 'ayahs':
        return this.ayahs(p);
      case 'juz-and-pages':
        return this.juz(p);
      case 'translations':
        return this.translations(p);
      case 'tafsir':
        return this.tafsir(p);
      case 'word-by-word':
        return this.wordByWord(p);
      case 'transliteration':
        return this.transliteration(p);
      case 'tajweed':
        return this.tajweed(p);
      case 'languages':
        return this.languages(p);
      case 'content-sources':
        return this.contentSources(p);
      case 'content-synchronization':
        return this.contentSynchronization(p);
      default:
        throw new NotFoundException(`Unknown admin content resource "${resource}"`);
    }
  }

  private async surahs(p: Paging): Promise<ModuleResult> {
    const num = /^\d+$/.test(p.q) ? Number(p.q) : null;
    const where: Prisma.SurahWhereInput = p.q
      ? {
          OR: [
            { nameSimple: { contains: p.q, mode: 'insensitive' } },
            { nameArabic: { contains: p.q } },
            ...(num !== null ? [{ number: num }] : []),
          ],
        }
      : {};
    const [total, rows, ayahsStored, expected] = await Promise.all([
      this.prisma.surah.count({ where }),
      this.prisma.surah.findMany({
        where,
        orderBy: { number: 'asc' },
        skip: p.skip,
        take: p.pageSize,
        include: { _count: { select: { ayahs: true } } },
      }),
      this.prisma.ayah.count(),
      this.prisma.surah.aggregate({ _sum: { numberOfAyahs: true }, _count: { _all: true } }),
    ]);
    return {
      columns: [
        { key: 'number', label: '#', kind: 'number' },
        { key: 'nameSimple', label: 'Surah' },
        { key: 'nameArabic', label: 'Arabic', kind: 'arabic' },
        { key: 'revelationPlace', label: 'Revealed in' },
        { key: 'revelationOrder', label: 'Revelation order', kind: 'number', align: 'right' },
        { key: 'numberOfAyahs', label: 'Ayahs (expected)', kind: 'number', align: 'right' },
        { key: 'ayahsStored', label: 'Ayahs stored', kind: 'number', align: 'right' },
        { key: 'status', label: 'Data', kind: 'status' },
      ],
      rows: rows.map((s) => ({
        number: s.number,
        nameSimple: s.nameSimple,
        nameArabic: s.nameArabic,
        revelationPlace: s.revelationPlace,
        revelationOrder: s.revelationOrder,
        numberOfAyahs: s.numberOfAyahs,
        ayahsStored: s._count.ayahs,
        status: s._count.ayahs === s.numberOfAyahs ? 'Complete' : `Missing ${s.numberOfAyahs - s._count.ayahs}`,
      })),
      total,
      page: p.page,
      pageSize: p.pageSize,
      summary: [
        { label: 'Surahs stored', value: fmt(expected._count._all) },
        { label: 'Ayahs expected', value: fmt(expected._sum.numberOfAyahs ?? 0) },
        { label: 'Ayahs stored', value: fmt(ayahsStored) },
      ],
    };
  }

  private async ayahs(p: Paging): Promise<ModuleResult> {
    const ref = /^(\d{1,3}):(\d{1,3})$/.exec(p.q);
    const num = /^\d+$/.test(p.q) ? Number(p.q) : null;
    const where: Prisma.AyahWhereInput = ref
      ? { surah: { number: Number(ref[1]) }, number: Number(ref[2]) }
      : num !== null
        ? { surah: { number: num } }
        : p.q
          ? { textUthmani: { contains: p.q } }
          : {};
    const [total, rows, stored, noJuz, noPage] = await Promise.all([
      this.prisma.ayah.count({ where }),
      this.prisma.ayah.findMany({
        where,
        orderBy: [{ surahId: 'asc' }, { number: 'asc' }],
        skip: p.skip,
        take: p.pageSize,
        select: {
          number: true,
          juz: true,
          hizb: true,
          page: true,
          textUthmani: true,
          surah: { select: { number: true, nameSimple: true } },
        },
      }),
      this.prisma.ayah.count(),
      this.prisma.ayah.count({ where: { juz: null } }),
      this.prisma.ayah.count({ where: { page: null } }),
    ]);
    return {
      columns: [
        { key: 'ref', label: 'Ayah' },
        { key: 'surah', label: 'Surah' },
        { key: 'juz', label: 'Juz', kind: 'number', align: 'right' },
        { key: 'hizb', label: 'Hizb', kind: 'number', align: 'right' },
        { key: 'page', label: 'Page', kind: 'number', align: 'right' },
        { key: 'text', label: 'Text (Uthmani)', kind: 'arabic' },
      ],
      rows: rows.map((a) => ({
        ref: `${a.surah.number}:${a.number}`,
        surah: a.surah.nameSimple,
        juz: a.juz,
        hizb: a.hizb,
        page: a.page,
        text: a.textUthmani,
      })),
      total,
      page: p.page,
      pageSize: p.pageSize,
      summary: [
        { label: 'Ayahs stored', value: fmt(stored) },
        { label: 'Ayahs expected', value: fmt(AYAHS_IN_QURAN) },
        { label: 'Missing juz', value: fmt(noJuz) },
        { label: 'Missing page', value: fmt(noPage) },
      ],
      note: 'Search by reference (2:255), by surah number, or by Arabic text.',
    };
  }

  private async juz(p: Paging): Promise<ModuleResult> {
    const [groups, noJuz, pages] = await Promise.all([
      this.prisma.ayah.groupBy({
        by: ['juz'],
        where: { juz: { not: null } },
        _count: { _all: true },
        _min: { page: true },
        _max: { page: true },
        orderBy: { juz: 'asc' },
      }),
      this.prisma.ayah.count({ where: { juz: null } }),
      this.prisma.ayah.aggregate({ _max: { page: true } }),
    ]);
    const all = groups.map((g) => ({
      juz: g.juz,
      ayahs: g._count._all,
      firstPage: g._min.page,
      lastPage: g._max.page,
    }));
    return {
      columns: [
        { key: 'juz', label: 'Juz', kind: 'number' },
        { key: 'ayahs', label: 'Ayahs', kind: 'number', align: 'right' },
        { key: 'firstPage', label: 'First page', kind: 'number', align: 'right' },
        { key: 'lastPage', label: 'Last page', kind: 'number', align: 'right' },
      ],
      rows: paginate(all, p),
      total: all.length,
      page: p.page,
      pageSize: p.pageSize,
      summary: [
        { label: 'Juz with data', value: `${all.length} of 30` },
        { label: 'Highest page', value: fmt(pages._max.page ?? 0) },
        { label: 'Ayahs without juz', value: fmt(noJuz) },
      ],
    };
  }

  private async translations(p: Paging): Promise<ModuleResult> {
    const where: Prisma.TranslatorWhereInput = p.q
      ? {
          OR: [
            { name: { contains: p.q, mode: 'insensitive' } },
            { slug: { contains: p.q, mode: 'insensitive' } },
            { languageCode: { contains: p.q, mode: 'insensitive' } },
          ],
        }
      : {};
    const [total, rows, ayahs] = await Promise.all([
      this.prisma.translator.count({ where }),
      this.prisma.translator.findMany({
        where,
        orderBy: [{ languageCode: 'asc' }, { name: 'asc' }],
        skip: p.skip,
        take: p.pageSize,
        include: { _count: { select: { ayahTranslations: true } } },
      }),
      this.prisma.ayah.count(),
    ]);
    const all = await this.prisma.translator.count();
    return {
      columns: [
        { key: 'name', label: 'Translation' },
        { key: 'slug', label: 'Slug' },
        { key: 'language', label: 'Language' },
        { key: 'ayahs', label: 'Ayahs translated', kind: 'number', align: 'right' },
        { key: 'coverage', label: 'Coverage', align: 'right' },
      ],
      rows: rows.map((t) => ({
        name: t.name,
        slug: t.slug,
        language: `${languageName(t.languageCode)} (${t.languageCode})`,
        ayahs: t._count.ayahTranslations,
        coverage: pct(t._count.ayahTranslations, ayahs),
      })),
      total,
      page: p.page,
      pageSize: p.pageSize,
      summary: [
        { label: 'Translations', value: fmt(all) },
        { label: 'Ayahs stored', value: fmt(ayahs) },
      ],
    };
  }

  private async tafsir(p: Paging): Promise<ModuleResult> {
    const where: Prisma.TafsirSourceWhereInput = p.q
      ? {
          OR: [
            { name: { contains: p.q, mode: 'insensitive' } },
            { author: { contains: p.q, mode: 'insensitive' } },
            { languageCode: { contains: p.q, mode: 'insensitive' } },
          ],
        }
      : {};
    const [total, rows, entries, ayahs] = await Promise.all([
      this.prisma.tafsirSource.count({ where }),
      this.prisma.tafsirSource.findMany({
        where,
        orderBy: [{ languageCode: 'asc' }, { name: 'asc' }],
        skip: p.skip,
        take: p.pageSize,
        include: { _count: { select: { tafsirs: true } } },
      }),
      this.prisma.tafsir.count(),
      this.prisma.ayah.count(),
    ]);
    return {
      columns: [
        { key: 'name', label: 'Tafsir' },
        { key: 'author', label: 'Author' },
        { key: 'language', label: 'Language' },
        { key: 'entries', label: 'Ayah entries', kind: 'number', align: 'right' },
        { key: 'coverage', label: 'Coverage', align: 'right' },
        { key: 'externalId', label: 'Quran.com id', kind: 'number', align: 'right' },
      ],
      rows: rows.map((s) => ({
        name: s.name,
        author: s.author,
        language: `${languageName(s.languageCode)} (${s.languageCode})`,
        entries: s._count.tafsirs,
        coverage: pct(s._count.tafsirs, ayahs),
        externalId: s.externalId,
      })),
      total,
      page: p.page,
      pageSize: p.pageSize,
      summary: [
        { label: 'Tafsir sources', value: fmt(total) },
        { label: 'Stored entries', value: fmt(entries) },
      ],
      note: 'Entries are stored in this database; the reader can also load tafsir from Quran.com by id.',
    };
  }

  private async wordByWord(p: Paging): Promise<ModuleResult> {
    const [words, groups] = await Promise.all([
      this.prisma.word.count(),
      this.prisma.wordTranslation.groupBy({ by: ['languageCode'], _count: { _all: true }, orderBy: { languageCode: 'asc' } }),
    ]);
    const all = groups.map((g) => ({
      language: `${languageName(g.languageCode)} (${g.languageCode})`,
      meanings: g._count._all,
      coverage: pct(g._count._all, words),
    }));
    return {
      columns: [
        { key: 'language', label: 'Language' },
        { key: 'meanings', label: 'Word meanings', kind: 'number', align: 'right' },
        { key: 'coverage', label: 'Coverage of stored words', align: 'right' },
      ],
      rows: paginate(all, p),
      total: all.length,
      page: p.page,
      pageSize: p.pageSize,
      summary: [
        { label: 'Words stored', value: fmt(words) },
        { label: 'Languages with word meanings', value: fmt(all.length) },
      ],
    };
  }

  private async transliteration(p: Paging): Promise<ModuleResult> {
    const [words, translit, roots, audio] = await Promise.all([
      this.prisma.word.count(),
      this.prisma.word.count({ where: { transliteration: { not: null } } }),
      this.prisma.word.count({ where: { rootArabic: { not: null } } }),
      this.prisma.word.count({ where: { audioUrl: { not: null } } }),
    ]);
    const all = [
      { field: 'Transliteration', words: translit, coverage: pct(translit, words) },
      { field: 'Arabic root', words: roots, coverage: pct(roots, words) },
      { field: 'Word audio', words: audio, coverage: pct(audio, words) },
    ];
    return {
      columns: [
        { key: 'field', label: 'Word field' },
        { key: 'words', label: 'Words with value', kind: 'number', align: 'right' },
        { key: 'coverage', label: 'Coverage', align: 'right' },
      ],
      rows: all,
      total: all.length,
      page: p.page,
      pageSize: p.pageSize,
      summary: [{ label: 'Words stored', value: fmt(words) }],
    };
  }

  private async tajweed(p: Paging): Promise<ModuleResult> {
    const [surahs, withTajweed, withTotals] = await Promise.all([
      this.prisma.surah.findMany({ orderBy: { number: 'asc' }, select: { id: true, number: true, nameSimple: true } }),
      this.prisma.ayah.groupBy({ by: ['surahId'], where: { textTajweed: { not: null } }, _count: { _all: true } }),
      this.prisma.ayah.groupBy({ by: ['surahId'], _count: { _all: true } }),
    ]);
    const tajweed = new Map(withTajweed.map((g) => [g.surahId, g._count._all]));
    const totals = new Map(withTotals.map((g) => [g.surahId, g._count._all]));
    const q = p.q.toLowerCase();
    const all = surahs
      .filter((s) => !q || s.nameSimple.toLowerCase().includes(q) || String(s.number) === q)
      .map((s) => {
        const stored = totals.get(s.id) ?? 0;
        const marked = tajweed.get(s.id) ?? 0;
        return { number: s.number, surah: s.nameSimple, stored, marked, coverage: pct(marked, stored) };
      });
    const sumMarked = [...tajweed.values()].reduce((a, b) => a + b, 0);
    const sumStored = [...totals.values()].reduce((a, b) => a + b, 0);
    return {
      columns: [
        { key: 'number', label: '#', kind: 'number' },
        { key: 'surah', label: 'Surah' },
        { key: 'stored', label: 'Ayahs stored', kind: 'number', align: 'right' },
        { key: 'marked', label: 'With tajweed text', kind: 'number', align: 'right' },
        { key: 'coverage', label: 'Coverage', align: 'right' },
      ],
      rows: paginate(all, p),
      total: all.length,
      page: p.page,
      pageSize: p.pageSize,
      summary: [
        { label: 'Ayahs with tajweed text', value: fmt(sumMarked) },
        { label: 'Overall coverage', value: pct(sumMarked, sumStored) },
      ],
    };
  }

  private async languages(p: Paging): Promise<ModuleResult> {
    const [translators, tafsir, words] = await Promise.all([
      this.prisma.translator.groupBy({ by: ['languageCode'], _count: { _all: true } }),
      this.prisma.tafsirSource.groupBy({ by: ['languageCode'], _count: { _all: true } }),
      this.prisma.wordTranslation.groupBy({ by: ['languageCode'], _count: { _all: true } }),
    ]);
    const map = new Map<string, { translations: number; tafsir: number; words: number }>();
    const slot = (code: string) => {
      const cur = map.get(code) ?? { translations: 0, tafsir: 0, words: 0 };
      map.set(code, cur);
      return cur;
    };
    translators.forEach((g) => (slot(g.languageCode).translations = g._count._all));
    tafsir.forEach((g) => (slot(g.languageCode).tafsir = g._count._all));
    words.forEach((g) => (slot(g.languageCode).words = g._count._all));
    const q = p.q.toLowerCase();
    const all = [...map.entries()]
      .map(([code, v]) => ({ language: languageName(code), code, ...v }))
      .filter((r) => !q || r.language.toLowerCase().includes(q) || r.code.toLowerCase().includes(q))
      .sort((a, b) => a.language.localeCompare(b.language));
    return {
      columns: [
        { key: 'language', label: 'Language' },
        { key: 'code', label: 'Code' },
        { key: 'translations', label: 'Translations', kind: 'number', align: 'right' },
        { key: 'tafsir', label: 'Tafsir sources', kind: 'number', align: 'right' },
        { key: 'words', label: 'Word meanings', kind: 'number', align: 'right' },
      ],
      rows: paginate(all, p),
      total: all.length,
      page: p.page,
      pageSize: p.pageSize,
      summary: [{ label: 'Languages with content', value: fmt(map.size) }],
    };
  }

  private async contentSources(p: Paging): Promise<ModuleResult> {
    const where: Prisma.KnowledgeSourceWhereInput = p.q
      ? {
          OR: [
            { name: { contains: p.q, mode: 'insensitive' } },
            { slug: { contains: p.q, mode: 'insensitive' } },
            { sourceType: { contains: p.q, mode: 'insensitive' } },
            { scholarOrPublisher: { contains: p.q, mode: 'insensitive' } },
          ],
        }
      : {};
    const [total, rows, approved] = await Promise.all([
      this.prisma.knowledgeSource.count({ where }),
      this.prisma.knowledgeSource.findMany({ where, orderBy: [{ sourceType: 'asc' }, { name: 'asc' }], skip: p.skip, take: p.pageSize }),
      this.prisma.knowledgeSource.count({ where: { status: 'approved' } }),
    ]);
    return {
      columns: [
        { key: 'name', label: 'Source' },
        { key: 'sourceType', label: 'Type' },
        { key: 'language', label: 'Language' },
        { key: 'publisher', label: 'Scholar / publisher' },
        { key: 'tier', label: 'Reliability' },
        { key: 'status', label: 'Status', kind: 'status' },
        { key: 'externalRef', label: 'Linked to' },
      ],
      rows: rows.map((s) => ({
        name: s.name,
        sourceType: s.sourceType,
        language: s.languageCode,
        publisher: s.scholarOrPublisher,
        tier: s.reliabilityTier,
        status: s.status,
        externalRef: s.externalRef,
      })),
      total,
      page: p.page,
      pageSize: p.pageSize,
      summary: [
        { label: 'Sources', value: fmt(total) },
        { label: 'Approved', value: fmt(approved) },
      ],
    };
  }

  private async contentSynchronization(p: Paging): Promise<ModuleResult> {
    const [total, rows, failed, last] = await Promise.all([
      this.prisma.reciterSyncLog.count(),
      this.prisma.reciterSyncLog.findMany({ orderBy: { startedAt: 'desc' }, skip: p.skip, take: p.pageSize }),
      this.prisma.reciterSyncLog.count({ where: { status: 'failed' } }),
      this.prisma.reciterSyncLog.findFirst({ orderBy: { startedAt: 'desc' } }),
    ]);
    return {
      columns: [
        { key: 'startedAt', label: 'Started', kind: 'date' },
        { key: 'finishedAt', label: 'Finished', kind: 'date' },
        { key: 'mode', label: 'Mode' },
        { key: 'status', label: 'Status', kind: 'status' },
        { key: 'triggeredBy', label: 'Triggered by' },
        { key: 'message', label: 'Message' },
      ],
      rows: rows.map((r) => ({
        startedAt: iso(r.startedAt),
        finishedAt: iso(r.finishedAt),
        mode: r.mode,
        status: r.status,
        triggeredBy: r.triggeredBy,
        message: r.message,
      })),
      total,
      page: p.page,
      pageSize: p.pageSize,
      summary: [
        { label: 'Sync runs', value: fmt(total) },
        { label: 'Failed runs', value: fmt(failed) },
        { label: 'Last run', value: last ? `${last.status} · ${last.startedAt.toISOString().slice(0, 16).replace('T', ' ')} UTC` : 'Never' },
      ],
      note: 'Covers reciter and audio synchronization. Quran text and translations are imported by scripts, which do not write sync logs.',
    };
  }
}

/** Shared by the module services: clamp paging input the same way everywhere. */
export function toPaging(query: ContentQuery): Paging {
  const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 25));
  const page = Math.max(1, Number(query.page) || 1);
  return { page, pageSize, skip: (page - 1) * pageSize, q: (query.q ?? '').trim().slice(0, 100) };
}
