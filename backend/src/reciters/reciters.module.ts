import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { QfClientService } from './qf-client.service';
import { QuranFoundationReciterSyncService } from './reciter-sync.service';
import { ReciterSyncScheduler } from './reciter-sync.scheduler';
import { RecitersService } from './reciters.service';
import { RecitersController } from './reciters.controller';
import { RecitersAdminController } from './reciters-admin.controller';
import { AdminGuard } from '../admin/guards/admin.guard';

@Module({
  imports: [AuthModule],
  controllers: [RecitersController, RecitersAdminController],
  providers: [QfClientService, QuranFoundationReciterSyncService, ReciterSyncScheduler, RecitersService, AdminGuard],
  exports: [RecitersService, QuranFoundationReciterSyncService],
})
export class RecitersModule {}
