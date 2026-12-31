import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { JwtAuthGuard } from '../../users/guards/jwt-auth.guard';
import { AdminGuard } from '../guards/admin.guard';
import { AdminAudioService } from './admin-audio.service';
import { AdminCommunityService } from './admin-community.service';
import { AdminContentService, type ContentQuery } from './admin-content.service';
import { AdminInsightsService } from './admin-insights.service';
import { AdminLearningService } from './admin-learning.service';
import { AdminPlatformService } from './admin-platform.service';

@ApiTags('Admin Content')
@Controller('admin/content')
@UseGuards(JwtAuthGuard, AdminGuard, ThrottlerGuard)
@Throttle({ default: { limit: 60, ttl: 60_000 } })
@ApiBearerAuth()
export class AdminContentController {
  constructor(
    private readonly content: AdminContentService,
    private readonly audio: AdminAudioService,
    private readonly learning: AdminLearningService,
    private readonly insights: AdminInsightsService,
    private readonly community: AdminCommunityService,
    private readonly platform: AdminPlatformService,
  ) {}

  @Get(':resource')
  @ApiOperation({ summary: 'Read-only, paginated view of stored content for an admin module (surahs, ayahs, translations …)' })
  get(@Param('resource') resource: string, @Query() query: ContentQuery) {
    if ((AdminAudioService.RESOURCES as readonly string[]).includes(resource)) return this.audio.get(resource, query);
    if ((AdminLearningService.RESOURCES as readonly string[]).includes(resource)) return this.learning.get(resource, query);
    if ((AdminInsightsService.RESOURCES as readonly string[]).includes(resource)) return this.insights.get(resource, query);
    if ((AdminCommunityService.RESOURCES as readonly string[]).includes(resource)) return this.community.get(resource, query);
    if ((AdminPlatformService.RESOURCES as readonly string[]).includes(resource)) return this.platform.get(resource, query);
    return this.content.get(resource, query);
  }
}
