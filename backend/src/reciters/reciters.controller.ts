import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RecitersService } from './reciters.service';

const bool = (v?: string) => (v === undefined ? undefined : ['1', 'true', 'yes'].includes(v.toLowerCase()));
const int = (v?: string) => (v === undefined || v === '' || !Number.isFinite(Number(v)) ? undefined : Number(v));

@ApiTags('Reciters')
@Controller('reciters')
export class RecitersController {
  constructor(private readonly reciters: RecitersService) {}

  @Get()
  @ApiOperation({ summary: 'Paginated reciter directory (search, filters, sort)' })
  list(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('q') q?: string,
    @Query('style') style?: string,
    @Query('qirat') qirat?: string,
    @Query('country') country?: string,
    @Query('hasChapterAudio') hasChapterAudio?: string,
    @Query('hasAyahAudio') hasAyahAudio?: string,
    @Query('sort') sort?: string,
    @Query('order') order?: string,
  ) {
    return this.reciters.list({
      page: int(page),
      limit: int(limit),
      q,
      style,
      qirat,
      country,
      hasChapterAudio: bool(hasChapterAudio),
      hasAyahAudio: bool(hasAyahAudio),
      sort: (['popular', 'name', 'recent', 'surahs'].includes(sort ?? '') ? sort : undefined) as any,
      order: order === 'desc' ? 'desc' : order === 'asc' ? 'asc' : undefined,
    });
  }

  @Get('filters')
  @ApiOperation({ summary: 'Available filter values' })
  filters() {
    return this.reciters.filters();
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Directory counts' })
  statistics() {
    return this.reciters.statistics();
  }

  @Get('resolve')
  @ApiOperation({ summary: 'Resolve a stored legacy slug/id preference to the canonical reciter' })
  resolve(@Query('slug') slug?: string, @Query('id') id?: string) {
    return this.reciters.resolve({ slug, id: int(id) });
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Reciter profile' })
  detail(@Param('slug') slug: string) {
    return this.reciters.detail(slug);
  }

  @Get(':slug/recitations')
  @ApiOperation({ summary: 'Chapter and ayah recitation resources of a reciter' })
  recitations(@Param('slug') slug: string) {
    return this.reciters.recitations(slug);
  }

  @Get(':slug/surahs')
  @ApiOperation({ summary: 'Full-surah recordings available for a reciter' })
  surahs(@Param('slug') slug: string) {
    return this.reciters.surahs(slug);
  }

  @Get(':slug/surahs/:n')
  @ApiOperation({ summary: 'One full-surah recording (official audio URL)' })
  surah(@Param('slug') slug: string, @Param('n', ParseIntPipe) n: number) {
    return this.reciters.surah(slug, n);
  }

  @Get(':slug/styles')
  @ApiOperation({ summary: 'Other styles/recordings of the same reciter' })
  styles(@Param('slug') slug: string) {
    return this.reciters.styles(slug);
  }
}
