import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { QuranFoundationReciterSyncService, type SyncMode } from './reciter-sync.service';
import { QfClientService } from './qf-client.service';

const num = (v: string | undefined, d: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : d;
};

/**
 * The backend has no task queue, so this is a small in-process interval runner
 * (no new infrastructure). Overlap across instances is prevented by the
 * Postgres advisory lock inside the sync service. If Quran Foundation is down a
 * run just logs a failure; the site keeps serving from PostgreSQL/Redis.
 *
 *   RECITER_SYNC_ENABLED                 default: true when QF credentials exist
 *   RECITER_SYNC_INCREMENTAL_INTERVAL_MIN default 360 (6 h)
 *   RECITER_SYNC_FULL_INTERVAL_HOURS     default 168 (weekly)
 *   RECITER_SYNC_RETRY_INTERVAL_MIN      default 60
 *   RECITER_SYNC_STARTUP_DELAY_SEC       default 120
 */
@Injectable()
export class ReciterSyncScheduler implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ReciterSyncScheduler.name);
  private timers: NodeJS.Timeout[] = [];

  constructor(
    private readonly sync: QuranFoundationReciterSyncService,
    private readonly qf: QfClientService,
  ) {}

  isEnabled() {
    const flag = process.env.RECITER_SYNC_ENABLED;
    if (flag !== undefined && flag !== '') return !['0', 'false', 'off', 'no'].includes(flag.toLowerCase());
    return this.qf.isConfigured();
  }

  onModuleInit() {
    if (!this.isEnabled()) {
      this.logger.log('Reciter sync scheduler disabled (no credentials or RECITER_SYNC_ENABLED=false)');
      return;
    }
    const startup = num(process.env.RECITER_SYNC_STARTUP_DELAY_SEC, 120) * 1000;
    const every = (ms: number, mode: SyncMode, delay: number) => {
      const first = setTimeout(() => {
        void this.tick(mode);
        const t = setInterval(() => void this.tick(mode), ms);
        t.unref();
        this.timers.push(t);
      }, delay);
      first.unref();
      this.timers.push(first);
    };
    every(num(process.env.RECITER_SYNC_INCREMENTAL_INTERVAL_MIN, 360) * 60_000, 'incremental', startup);
    every(num(process.env.RECITER_SYNC_FULL_INTERVAL_HOURS, 168) * 3_600_000, 'full', startup + 10 * 60_000);
    every(num(process.env.RECITER_SYNC_RETRY_INTERVAL_MIN, 60) * 60_000, 'retry_failed', startup + 30 * 60_000);
    this.logger.log('Reciter sync scheduler armed');
  }

  async tick(mode: SyncMode) {
    try {
      await this.sync.run({ mode, triggeredBy: 'scheduler' });
    } catch (e: any) {
      this.logger.error(`Scheduled ${mode} sync crashed: ${e?.message}`);
    }
  }

  onModuleDestroy() {
    this.timers.forEach((t) => {
      clearTimeout(t);
      clearInterval(t);
    });
    this.timers = [];
  }
}
