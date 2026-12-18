import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AnalyticsModule } from '../analytics/analytics.module';
import { CampaignsModule } from '../campaigns/campaigns.module';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AdminBootstrapService } from './admin.bootstrap.service';
import { AdminContentController } from './content/admin-content.controller';
import { AdminContentService } from './content/admin-content.service';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { AdminUsersController } from './users/admin-users.controller';
import { AdminUsersService } from './users/admin-users.service';
import { PermissionGuard } from './users/permission.guard';
import { AdminGuard } from './guards/admin.guard';
import { MotivationModule } from '../motivation/motivation.module';

@Module({
  imports: [AuthModule, AnalyticsModule, CampaignsModule, MotivationModule],
  controllers: [AdminController, DashboardController, AdminUsersController, AdminContentController],
  providers: [AdminService, DashboardService, AdminBootstrapService, AdminGuard, AdminUsersService, PermissionGuard, AdminContentService],
})
export class AdminModule {}
