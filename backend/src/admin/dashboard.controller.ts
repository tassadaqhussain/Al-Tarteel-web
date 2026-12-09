import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { JwtAuthGuard } from '../users/guards/jwt-auth.guard';
import { AdminGuard } from './guards/admin.guard';
import { DashboardService } from './dashboard.service';

@ApiTags('Admin Dashboard')
@Controller('admin/dashboard')
@UseGuards(JwtAuthGuard, AdminGuard, ThrottlerGuard)
@Throttle({ default: { limit: 60, ttl: 60_000 } })
@ApiBearerAuth()
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get('overview')
  @ApiOperation({ summary: 'KPIs, daily series, popular surahs and feature usage for a period' })
  overview(@Query('days') days?: string) {
    return this.dashboard.overview(Number(days) || 30);
  }

  @Get('health')
  @ApiOperation({ summary: 'Live health checks (database, Redis, email, sync, audio)' })
  health() {
    return this.dashboard.health();
  }

  @Get('content-sync')
  @ApiOperation({ summary: 'Reciter and audio synchronization summary' })
  contentSync() {
    return this.dashboard.contentSync();
  }
}
