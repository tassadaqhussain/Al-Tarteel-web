import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query, UseGuards, BadRequestException, NotFoundException } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../users/guards/jwt-auth.guard';
import { AdminGuard } from '../admin/guards/admin.guard';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../cache/cache.service';
import { QuranFoundationReciterSyncService, RECITER_CACHE_PREFIX, type SyncMode } from './reciter-sync.service';
import { QfClientService } from './qf-client.service';

const MODES: SyncMode[] = ['full', 'incremental', 'chapter_audio', 'ayah_audio', 'retry_failed'];

@ApiTags('Admin Reciters')
@Controller('admin/reciters')
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth()
export class RecitersAdminController {
  constructor(
    private readonly sync: QuranFoundationReciterSyncService,
    private readonly qf: QfClientService,
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Reciter management list (including inactive)' })
  async list(@Query('q') q?: string) {
    const rows = await this.prisma.reciter.findMany({
      where: q ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { slug: { contains: q.toLowerCase() } }] } : undefined,
      orderBy: [{ isDefault: 'desc' }, { sortOrder: 'asc' }],
      select: {
        id: true, slug: true, name: true, style: true, qirat: true, country: true, isActive: true, isDefault: true,
        source: true, lastSyncedAt: true, qfChapterReciterId: true,
        resources: { select: { type: true, audioCount: true } },
      },
    });
    return {
      configured: this.qf.isConfigured(),
      items: rows.map((r) => ({
        ...r,
        resources: undefined,
        chapterAudioCount: r.resources.find((x) => x.type === 'chapter')?.audioCount ?? 0,
        ayahAudioCount: r.resources.find((x) => x.type === 'ayah')?.audioCount ?? 0,
      })),
    };
  }

  @Post('sync')
  @HttpCode(202)
  @ApiOperation({ summary: 'Start a Quran Foundation reciter sync in the background' })
  async start(@Body() body: { mode?: string; dryRun?: boolean; includeAyahAudio?: boolean }) {
    const mode = (body?.mode ?? 'incremental') as SyncMode;
    if (!MODES.includes(mode)) throw new BadRequestException(`mode must be one of ${MODES.join(', ')}`);
    const opts = { mode, dryRun: Boolean(body?.dryRun), includeAyahAudio: body?.includeAyahAudio, triggeredBy: 'admin' };
    const log = await this.sync.createLog(opts);
    void this.sync.execute(log.id, opts).catch(() => undefined);
    return { logId: log.id, status: 'running' };
  }

  @Get('sync-logs')
  @ApiOperation({ summary: 'Recent sync runs' })
  logs(@Query('limit') limit?: string) {
    const take = Math.min(100, Math.max(1, Number(limit) || 25));
    return this.prisma.reciterSyncLog.findMany({ orderBy: { startedAt: 'desc' }, take });
  }

  @Post(':id/sync')
  @HttpCode(202)
  @ApiOperation({ summary: 'Sync one reciter (chapter + ayah audio)' })
  async startOne(@Param('id', ParseIntPipe) id: number, @Body() body: { dryRun?: boolean }) {
    const exists = await this.prisma.reciter.findUnique({ where: { id }, select: { id: true } });
    if (!exists) throw new NotFoundException('Reciter not found');
    const opts = { mode: 'reciter' as SyncMode, reciterId: id, dryRun: Boolean(body?.dryRun), includeAyahAudio: true, triggeredBy: 'admin' };
    const log = await this.sync.createLog(opts);
    void this.sync.execute(log.id, opts).catch(() => undefined);
    return { logId: log.id, status: 'running' };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Edit curated reciter fields (all optional metadata stays null unless set here)' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { isActive?: boolean; sortOrder?: number; country?: string | null; biography?: string | null; portraitUrl?: string | null },
  ) {
    const data: Record<string, unknown> = {};
    if (typeof body.isActive === 'boolean') data.isActive = body.isActive;
    if (Number.isInteger(body.sortOrder)) data.sortOrder = body.sortOrder;
    for (const k of ['country', 'biography'] as const) if (k in body) data[k] = body[k]?.toString().trim() || null;
    if ('portraitUrl' in body) {
      const u = body.portraitUrl?.trim() || null;
      if (u && !/^https:\/\//i.test(u)) throw new BadRequestException('portraitUrl must be an https URL you have rights to use');
      data.portraitUrl = u;
    }
    const row = await this.prisma.reciter.update({ where: { id }, data }).catch(() => null);
    if (!row) throw new NotFoundException('Reciter not found');
    await this.cache.delByPrefix(RECITER_CACHE_PREFIX);
    await this.cache.del('audio:reciters:v5');
    return row;
  }
}
