import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { JwtAuthGuard } from '../../users/guards/jwt-auth.guard';
import { AdminGuard } from '../guards/admin.guard';
import { AdminContentService, type ContentQuery } from './admin-content.service';

@ApiTags('Admin Content')
@Controller('admin/content')
@UseGuards(JwtAuthGuard, AdminGuard, ThrottlerGuard)
@Throttle({ default: { limit: 60, ttl: 60_000 } })
@ApiBearerAuth()
export class AdminContentController {
  constructor(private readonly content: AdminContentService) {}

  @Get(':resource')
  @ApiOperation({ summary: 'Read-only, paginated view of stored content for an admin module (surahs, ayahs, translations …)' })
  get(@Param('resource') resource: string, @Query() query: ContentQuery) {
    return this.content.get(resource, query);
  }
}
