import { Module } from '@nestjs/common';
import { AdminGuard } from '../admin/guards/admin.guard';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { AudienceService } from './audience.service';
import { AutomationsService } from './automations.service';
import { EmailCampaignsService } from './campaigns.service';
import { EmailContentService } from './content.service';
import { DeliveryService } from './delivery.service';
import { EmailPublicController } from './public.controller';
import { EmailReportsService } from './reports.service';
import { EmailSettingsService } from './settings.service';
import { EmailStudioController } from './studio.controller';
import { EmailWorkerService } from './worker.service';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [EmailStudioController, EmailPublicController],
  providers: [
    AdminGuard,
    EmailSettingsService,
    EmailContentService,
    AudienceService,
    DeliveryService,
    EmailCampaignsService,
    EmailReportsService,
    AutomationsService,
    EmailWorkerService,
  ],
})
export class EmailStudioModule {}
