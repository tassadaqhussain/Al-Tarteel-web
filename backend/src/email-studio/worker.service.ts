import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { AutomationsService } from './automations.service';
import { EmailCampaignsService } from './campaigns.service';
import { DeliveryService } from './delivery.service';

/** Background scheduler. The queue lives in the database, so restarts lose nothing. */
@Injectable()
export class EmailWorkerService implements OnModuleInit, OnModuleDestroy {
  private readonly log = new Logger(EmailWorkerService.name);
  private timer: NodeJS.Timeout | null = null;
  private busy = false;
  private lastAutomationRun = 0;

  constructor(
    private readonly campaigns: EmailCampaignsService,
    private readonly delivery: DeliveryService,
    private readonly automations: AutomationsService,
  ) {}

  onModuleInit() {
    if (process.env.EMAIL_WORKER_ENABLED === 'false') return;
    const interval = Math.max(1000, Number(process.env.EMAIL_WORKER_INTERVAL_MS) || 15_000);
    this.timer = setInterval(() => void this.tick(), interval);
    this.timer.unref();
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  async tick() {
    if (this.busy) return;
    this.busy = true;
    try {
      await this.campaigns.launchDue();
      if (Date.now() - this.lastAutomationRun >= 60_000) {
        this.lastAutomationRun = Date.now();
        await this.automations.runDue();
      }
      await this.delivery.processQueue();
    } catch (err) {
      this.log.warn(`Email worker: ${err instanceof Error ? err.message : err}`);
    } finally {
      this.busy = false;
    }
  }
}
