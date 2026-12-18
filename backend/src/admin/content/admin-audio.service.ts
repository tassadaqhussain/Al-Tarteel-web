import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { fmt, iso, pct, toPaging, type ContentQuery, type ModuleResult, type Paging } from './admin-content.service';

const CHAPTERS = 114;
const AYAHS_IN_QURAN = 6236;

/** Read-only views over reciter and recitation-audio tables for the admin "Reciters & Audio" pages. */
@Injectable()
export class AdminAudioService {
  constructor(private readonly prisma: PrismaService) {}

  static readonly RESOURCES = ['recitation-styles', 'surah-audio', 'ayah-audio', 'audio-availability', 'failed-sync-jobs'] as const;

  async get(resource: string, query: ContentQuery): Promise<ModuleResult> {
    const p = toPaging(query);
    switch (resource) {
      case 'recitation-styles':
        return this.styles(p);
      case 'surah-audio':
        return this.surahAudio(p);
      case 'ayah-audio':
        return this.ayahAudio(p);
      case 'audio-availability':
        return this.availability(p);
      case 'failed-sync-jobs':
        return this.failedJobs(p);
      default:
        throw new NotFoundException(`Unknown admin audio resource "${resource}"`);
    }
  }

  private async styles(p: Paging): Promise<ModuleResult> {
    const where: Prisma.ReciterWhereInput = p.q ? { style: { contains: p.q, mode: 'insensitive' } } : {};
    const [groups, activeGroups, reciters] = await Promise.all([
      this.prisma.reciter.groupBy({ by: ['style'], where, _count: { _all: true } }),
      this.prisma.reciter.groupBy({ by: ['style'], where: { ...where, isActive: true }, _count: { _all: true } }),
      this.prisma.reciter.count(),
    ]);
    const active = new Map(activeGroups.map((g) => [g.style, g._count._all]));
    const all = groups
      .map((g) => ({ style: g.style ?? 'Not specified', reciters: g._count._all, active: active.get(g.style) ?? 0 }))
      .sort((a, b) => b.reciters - a.reciters);
    return {
      columns: [
        { key: 'style', label: 'Recitation style' },
        { key: 'reciters', label: 'Reciters', kind: 'number', align: 'right' },
        { key: 'active', label: 'Active', kind: 'number', align: 'right' },
      ],
      rows: all.slice(p.skip, p.skip + p.pageSize),
      total: all.length,
      page: p.page,
      pageSize: p.pageSize,
      summary: [
        { label: 'Styles', value: fmt(all.length) },
        { label: 'Reciters', value: fmt(reciters) },
      ],
    };
  }

  private async surahAudio(p: Paging): Promise<ModuleResult> {
    const num = /^\d+$/.test(p.q) ? Number(p.q) : null;
    const where: Prisma.RecitationChapterAudioWhereInput = p.q
      ? { OR: [{ resource: { reciterName: { contains: p.q, mode: 'insensitive' } } }, ...(num !== null ? [{ chapterNumber: num }] : [])] }
      : {};
    const [total, all, rows] = await Promise.all([
      this.prisma.recitationChapterAudio.count({ where }),
      this.prisma.recitationChapterAudio.count(),
      this.prisma.recitationChapterAudio.findMany({
        where,
        orderBy: [{ resourceId: 'asc' }, { chapterNumber: 'asc' }],
        skip: p.skip,
        take: p.pageSize,
        include: { resource: { select: { reciterName: true, style: true } } },
      }),
    ]);
    return {
      columns: [
        { key: 'reciter', label: 'Reciter' },
        { key: 'style', label: 'Style' },
        { key: 'chapter', label: 'Surah #', kind: 'number', align: 'right' },
        { key: 'format', label: 'Format' },
        { key: 'duration', label: 'Duration (min)', kind: 'number', align: 'right' },
        { key: 'status', label: 'Status', kind: 'status' },
        { key: 'updatedAt', label: 'Updated', kind: 'date' },
      ],
      rows: rows.map((r) => ({
        reciter: r.resource.reciterName,
        style: r.resource.style,
        chapter: r.chapterNumber,
        format: r.format,
        duration: r.durationMs != null ? Math.round((r.durationMs / 60000) * 10) / 10 : null,
        status: r.isActive ? 'active' : 'inactive',
        updatedAt: iso(r.updatedAt),
      })),
      total,
      page: p.page,
      pageSize: p.pageSize,
      summary: [{ label: 'Surah recordings stored', value: fmt(all) }],
      note: 'Search by reciter name or surah number.',
    };
  }

  private async ayahAudio(p: Paging): Promise<ModuleResult> {
    const where: Prisma.RecitationAyahAudioWhereInput = p.q
      ? { OR: [{ verseKey: { startsWith: p.q } }, { resource: { reciterName: { contains: p.q, mode: 'insensitive' } } }] }
      : {};
    const [total, all, rows] = await Promise.all([
      this.prisma.recitationAyahAudio.count({ where }),
      this.prisma.recitationAyahAudio.count(),
      this.prisma.recitationAyahAudio.findMany({
        where,
        orderBy: [{ resourceId: 'asc' }, { surahNumber: 'asc' }, { ayahNumber: 'asc' }],
        skip: p.skip,
        take: p.pageSize,
        include: { resource: { select: { reciterName: true, style: true } } },
      }),
    ]);
    return {
      columns: [
        { key: 'reciter', label: 'Reciter' },
        { key: 'style', label: 'Style' },
        { key: 'verseKey', label: 'Ayah' },
        { key: 'timing', label: 'Word timing' },
        { key: 'updatedAt', label: 'Updated', kind: 'date' },
      ],
      rows: rows.map((r) => ({
        reciter: r.resource.reciterName,
        style: r.resource.style,
        verseKey: r.verseKey,
        timing: r.segments ? 'yes' : 'no',
        updatedAt: iso(r.updatedAt),
      })),
      total,
      page: p.page,
      pageSize: p.pageSize,
      summary: [{ label: 'Ayah recordings stored', value: fmt(all) }],
      note: 'Search by reciter name or verse key prefix such as 2:255.',
    };
  }

  private async availability(p: Paging): Promise<ModuleResult> {
    const where: Prisma.RecitationResourceWhereInput = p.q
      ? { OR: [{ reciterName: { contains: p.q, mode: 'insensitive' } }, { style: { contains: p.q, mode: 'insensitive' } }] }
      : {};
    const [total, rows, withAudio] = await Promise.all([
      this.prisma.recitationResource.count({ where }),
      this.prisma.recitationResource.findMany({
        where,
        orderBy: [{ type: 'asc' }, { reciterName: 'asc' }],
        skip: p.skip,
        take: p.pageSize,
        include: { _count: { select: { chapterAudio: true, ayahAudio: true } } },
      }),
      this.prisma.recitationResource.count({ where: { audioCount: { gt: 0 } } }),
    ]);
    return {
      columns: [
        { key: 'reciter', label: 'Reciter' },
        { key: 'style', label: 'Style' },
        { key: 'type', label: 'Recordings' },
        { key: 'stored', label: 'Files stored', kind: 'number', align: 'right' },
        { key: 'expected', label: 'Full set', kind: 'number', align: 'right' },
        { key: 'coverage', label: 'Coverage', align: 'right' },
        { key: 'status', label: 'Status', kind: 'status' },
      ],
      rows: rows.map((r) => {
        const chapter = r.type === 'chapter';
        const stored = chapter ? r._count.chapterAudio : r._count.ayahAudio;
        const expected = chapter ? CHAPTERS : AYAHS_IN_QURAN;
        return {
          reciter: r.reciterName,
          style: r.style,
          type: chapter ? 'Full surah' : 'Ayah by ayah',
          stored,
          expected,
          coverage: pct(stored, expected),
          status: !r.isActive ? 'inactive' : stored >= expected ? 'complete' : stored > 0 ? 'partial' : 'empty',
        };
      }),
      total,
      page: p.page,
      pageSize: p.pageSize,
      summary: [
        { label: 'Recitation sets', value: fmt(total) },
        { label: 'Sets with audio', value: fmt(withAudio) },
      ],
      note: 'Files stored are counted from the database; the full set is 114 surahs or 6,236 ayahs.',
    };
  }

  private async failedJobs(p: Paging): Promise<ModuleResult> {
    const where: Prisma.ReciterSyncLogWhereInput = { status: { in: ['failed', 'partial'] } };
    const [total, rows, failed] = await Promise.all([
      this.prisma.reciterSyncLog.count({ where }),
      this.prisma.reciterSyncLog.findMany({ where, orderBy: { startedAt: 'desc' }, skip: p.skip, take: p.pageSize }),
      this.prisma.reciterSyncLog.count({ where: { status: 'failed' } }),
    ]);
    return {
      columns: [
        { key: 'startedAt', label: 'Started', kind: 'date' },
        { key: 'mode', label: 'Mode' },
        { key: 'status', label: 'Status', kind: 'status' },
        { key: 'triggeredBy', label: 'Triggered by' },
        { key: 'errors', label: 'Errors', kind: 'number', align: 'right' },
        { key: 'message', label: 'Message' },
      ],
      rows: rows.map((r) => ({
        startedAt: iso(r.startedAt),
        mode: r.mode,
        status: r.status,
        triggeredBy: r.triggeredBy,
        errors: Array.isArray(r.errors) ? r.errors.length : null,
        message: r.message,
      })),
      total,
      page: p.page,
      pageSize: p.pageSize,
      summary: [
        { label: 'Failed or partial runs', value: fmt(total) },
        { label: 'Failed', value: fmt(failed) },
      ],
    };
  }
}
