import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AnalyticsModule } from '../analytics/analytics.module';
import { CampaignsModule } from '../campaigns/campaigns.module';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AdminBootstrapService } from './admin.bootstrap.service';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { AdminGuard } from './guards/admin.guard';
import { MotivationModule } from '../motivation/motivation.module';

@Module({
  imports: [AuthModule, AnalyticsModule, CampaignsModule, MotivationModule],
  controllers: [AdminController, DashboardController],
  providers: [AdminService, DashboardService, AdminBootstrapService, AdminGuard],
})
export class AdminModule {}
