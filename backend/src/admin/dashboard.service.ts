import { Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../cache/cache.service';
import { MailService } from '../mail/mail.service';

type Daily = { day: string; value: number };
const DAY_MS = 86_400_000;

function dayKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

/** Real-data aggregations for the admin dashboard. Nothing here is estimated. */
@Injectable()
export class DashboardService {
  private readonly log = new Logger(DashboardService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
    private readonly mail: MailService,
  ) {}

  /** Runs a section query; a failing section degrades to `null` instead of failing the page. */
  private async section<T>(name: string, fn: () => Promise<T>): Promise<T | null> {
    try {
      return await fn();
    } catch (err) {
      if (!(err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2021')) {
        this.log.warn(`dashboard section "${name}" failed: ${err instanceof Error ? err.message : err}`);
      }
      return null;
    }
  }

  private fill(rows: { day: string; value: number }[], from: Date, days: number): Daily[] {
    const map = new Map(rows.map((r) => [r.day, Number(r.value)]));
    return Array.from({ length: days }, (_, i) => {
      const day = dayKey(new Date(from.getTime() + i * DAY_MS));
      return { day, value: map.get(day) ?? 0 };
    });
  }

  private async daily(table: 'reading_history' | 'hifz_attempts' | 'users', col: string, from: Date, to: Date) {
    // table/col are compile-time constants from this file, never user input.
    const rows = await this.prisma.$queryRawUnsafe<{ day: string; value: bigint }[]>(
      `SELECT to_char(${col}, 'YYYY-MM-DD') AS day, COUNT(*)::bigint AS value
       FROM ${table} WHERE ${col} >= $1 AND ${col} < $2 GROUP BY 1`,
      from,
      to,
    );
    return rows.map((r) => ({ day: r.day, value: Number(r.value) }));
  }

  private async activeUsers(from: Date, to: Date): Promise<number> {
    const r = await this.prisma.$queryRaw<{ n: bigint }[]>`
      SELECT COUNT(*)::bigint AS n FROM (
        SELECT user_id FROM reading_history WHERE read_at >= ${from} AND read_at < ${to}
        UNION
        SELECT user_id FROM hifz_attempts WHERE created_at >= ${from} AND created_at < ${to}
      ) u`;
    return Number(r[0]?.n ?? 0);
  }

  private async activeUsersDaily(from: Date, to: Date) {
    const rows = await this.prisma.$queryRaw<{ day: string; value: bigint }[]>`
      SELECT day, COUNT(DISTINCT user_id)::bigint AS value FROM (
        SELECT to_char(read_at, 'YYYY-MM-DD') AS day, user_id FROM reading_history WHERE read_at >= ${from} AND read_at < ${to}
        UNION ALL
        SELECT to_char(created_at, 'YYYY-MM-DD') AS day, user_id FROM hifz_attempts WHERE created_at >= ${from} AND created_at < ${to}
      ) x GROUP BY day`;
    return rows.map((r) => ({ day: r.day, value: Number(r.value) }));
  }

  async overview(daysInput: number) {
    const days = [7, 30, 90].includes(daysInput) ? daysInput : 30;
    const now = new Date();
    const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
    const start = new Date(end.getTime() - days * DAY_MS);
    const prevStart = new Date(start.getTime() - days * DAY_MS);
    const p = this.prisma;

    const [kpi, series, surahs, features, growth, feedback] = await Promise.all([
      this.section('kpi', async () => {
        const [usersTotal, usersNow, usersPrev, readNow, readPrev, hifzNow, hifzPrev, learnersNow, learnersPrev, activeNow, activePrev, fbNow, fbPrev, fbTotal, hifzCorrectNow, hifzCorrectPrev] =
          await Promise.all([
            p.user.count(),
            p.user.count({ where: { createdAt: { gte: start, lt: end } } }),
            p.user.count({ where: { createdAt: { gte: prevStart, lt: start } } }),
            p.readingHistory.count({ where: { readAt: { gte: start, lt: end } } }),
            p.readingHistory.count({ where: { readAt: { gte: prevStart, lt: start } } }),
            p.hifzAttempt.count({ where: { createdAt: { gte: start, lt: end } } }),
            p.hifzAttempt.count({ where: { createdAt: { gte: prevStart, lt: start } } }),
            p.hifzAttempt.findMany({ where: { createdAt: { gte: start, lt: end } }, distinct: ['userId'], select: { userId: true } }),
            p.hifzAttempt.findMany({ where: { createdAt: { gte: prevStart, lt: start } }, distinct: ['userId'], select: { userId: true } }),
            this.activeUsers(start, end),
            this.activeUsers(prevStart, start),
            p.feedback.count({ where: { createdAt: { gte: start, lt: end } } }),
            p.feedback.count({ where: { createdAt: { gte: prevStart, lt: start } } }),
            p.feedback.count(),
            p.hifzAttempt.count({ where: { createdAt: { gte: start, lt: end }, isCorrect: true } }),
            p.hifzAttempt.count({ where: { createdAt: { gte: prevStart, lt: start }, isCorrect: true } }),
          ]);
        return {
          users: { total: usersTotal, current: usersNow, previous: usersPrev },
          active: { current: activeNow, previous: activePrev },
          reading: { current: readNow, previous: readPrev },
          hifzLearners: { current: learnersNow.length, previous: learnersPrev.length },
          hifzSessions: { current: hifzNow, previous: hifzPrev },
          hifzCorrect: { current: hifzCorrectNow, previous: hifzCorrectPrev },
          feedback: { current: fbNow, previous: fbPrev, total: fbTotal },
        };
      }),
      this.section('series', async () => {
        const [reading, hifz, users, active, visitors] = await Promise.all([
          this.daily('reading_history', 'read_at', start, end),
          this.daily('hifz_attempts', 'created_at', start, end),
          this.daily('users', 'created_at', start, end),
          this.activeUsersDaily(start, end),
          p.siteVisitor.groupBy({
            by: ['day'],
            where: { day: { gte: dayKey(start), lt: dayKey(end) } },
            _count: { _all: true },
          }),
        ]);
        return {
          reading: this.fill(reading, start, days),
          hifz: this.fill(hifz, start, days),
          newUsers: this.fill(users, start, days),
          activeUsers: this.fill(active, start, days),
          visitors: this.fill(visitors.map((v) => ({ day: v.day, value: v._count._all })), start, days),
        };
      }),
      this.section('surahs', async () => {
        const rows = await p.$queryRaw<{ number: number; name: string; arabic: string; cur: bigint; prev: bigint }[]>`
          SELECT s.number, s.name_simple AS name, s.name_arabic AS arabic,
                 COUNT(*) FILTER (WHERE rh.read_at >= ${start} AND rh.read_at < ${end})::bigint AS cur,
                 COUNT(*) FILTER (WHERE rh.read_at >= ${prevStart} AND rh.read_at < ${start})::bigint AS prev
          FROM reading_history rh
          JOIN ayahs a ON a.id = rh.ayah_id
          JOIN surahs s ON s.id = a.surah_id
          WHERE rh.read_at >= ${prevStart} AND rh.read_at < ${end}
          GROUP BY s.number, s.name_simple, s.name_arabic
          ORDER BY cur DESC LIMIT 8`;
        return rows
          .map((r) => ({ number: r.number, name: r.name, arabic: r.arabic, readings: Number(r.cur), previous: Number(r.prev) }))
          .filter((r) => r.readings > 0);
      }),
      this.section('features', async () => {
        const [reading, hifz, bookmarks, searches] = await Promise.all([
          p.readingHistory.count({ where: { readAt: { gte: start, lt: end } } }),
          p.hifzAttempt.count({ where: { createdAt: { gte: start, lt: end } } }),
          p.bookmark.count({ where: { createdAt: { gte: start, lt: end } } }),
          p.searchQueryLog.aggregate({ where: { day: { gte: dayKey(start), lt: dayKey(end) } }, _sum: { hits: true } }),
        ]);
        return [
          { key: 'reading', label: 'Quran reading', value: reading },
          { key: 'hifz', label: 'Hifz practice', value: hifz },
          { key: 'bookmarks', label: 'Bookmarks', value: bookmarks },
          { key: 'search', label: 'Search', value: searches._sum.hits ?? 0 },
        ].filter((f) => f.value > 0);
      }),
      this.section('growth', async () => {
        const [returning, visitorsNow] = await Promise.all([
          p.$queryRaw<{ n: bigint }[]>`
            SELECT COUNT(*)::bigint AS n FROM (
              SELECT user_id FROM reading_history WHERE read_at >= ${start} AND read_at < ${end}
              UNION SELECT user_id FROM hifz_attempts WHERE created_at >= ${start} AND created_at < ${end}
            ) cur JOIN users u ON u.id = cur.user_id WHERE u.created_at < ${start}`,
          p.siteVisitor.findMany({ where: { day: { gte: dayKey(start), lt: dayKey(end) } }, distinct: ['visitorHash'], select: { visitorHash: true } }),
        ]);
        return { returningUsers: Number(returning[0]?.n ?? 0), uniqueVisitors: visitorsNow.length };
      }),
      this.section('feedback', async () => {
        const rows = await p.feedback.findMany({
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: { id: true, name: true, category: true, rating: true, message: true, createdAt: true },
        });
        return rows.map((r) => ({
          id: r.id,
          // Never expose email; show first name only or an anonymous label.
          author: r.name ? r.name.trim().split(/\s+/)[0] : 'Anonymous',
          category: r.category,
          rating: r.rating,
          preview: r.message.length > 140 ? `${r.message.slice(0, 140)}…` : r.message,
          createdAt: r.createdAt.toISOString(),
        }));
      }),
    ]);

    return {
      generatedAt: new Date().toISOString(),
      days,
      range: { start: start.toISOString(), end: end.toISOString() },
      kpi,
      series,
      surahs,
      features,
      growth,
      feedback,
      // Honest availability flags: these are not instrumented in the backend.
      unavailable: {
        listeningSessions: 'Audio playback is not tracked server-side yet.',
        donations: 'No donations ledger exists in the database.',
        retention: 'Cohort retention is not computed yet.',
        platformSplit: 'Web vs mobile usage is not recorded.',
        countries: 'Country is not collected (privacy by design).',
      },
    };
  }

  async health() {
    const checkedAt = new Date().toISOString();
    type State = 'healthy' | 'degraded' | 'offline' | 'unknown';
    type Check = { key: string; label: string; state: State; latencyMs?: number; detail?: string; checkedAt: string };
    const checks: Check[] = [];
    const add = (c: Omit<Check, 'checkedAt'>) => checks.push({ ...c, checkedAt });

    // Database
    {
      const t = Date.now();
      try {
        await this.prisma.$queryRaw`SELECT 1`;
        const ms = Date.now() - t;
        add({ key: 'database', label: 'PostgreSQL', state: ms > 1000 ? 'degraded' : 'healthy', latencyMs: ms });
      } catch (err) {
        add({ key: 'database', label: 'PostgreSQL', state: 'offline', detail: err instanceof Error ? err.message.slice(0, 120) : 'query failed' });
      }
    }
    // Redis
    {
      const r = await this.cache.ping();
      add({
        key: 'redis',
        label: 'Redis cache',
        state: !r.configured ? 'unknown' : r.ok ? 'healthy' : 'offline',
        latencyMs: r.latencyMs,
        detail: !r.configured ? 'REDIS_URL not configured' : r.error,
      });
    }
    // Email
    {
      const ok = await this.mail.isConfigured().catch(() => false);
      add({ key: 'email', label: 'Email (SMTP)', state: ok ? 'healthy' : 'unknown', detail: ok ? 'Configured (connection not probed)' : 'SMTP not configured' });
    }
    // Reciter sync / scheduled jobs
    {
      try {
        const [last, failed24h] = await Promise.all([
          this.prisma.reciterSyncLog.findFirst({ orderBy: { startedAt: 'desc' }, select: { status: true, startedAt: true, finishedAt: true } }),
          this.prisma.reciterSyncLog.count({ where: { status: 'failed', startedAt: { gte: new Date(Date.now() - DAY_MS) } } }),
        ]);
        add({
          key: 'sync',
          label: 'Reciter sync job',
          state: !last ? 'unknown' : last.status === 'failed' ? 'degraded' : 'healthy',
          detail: !last ? 'No sync has run yet' : `Last run ${last.status} at ${last.startedAt.toISOString()}${failed24h ? ` · ${failed24h} failed in 24h` : ''}`,
        });
      } catch {
        add({ key: 'sync', label: 'Reciter sync job', state: 'unknown', detail: 'Sync log table unavailable' });
      }
    }
    // Audio catalogue
    {
      try {
        const n = await this.prisma.recitationChapterAudio.count();
        add({ key: 'audio', label: 'Audio catalogue', state: n > 0 ? 'healthy' : 'degraded', detail: `${n.toLocaleString('en-US')} chapter recordings indexed` });
      } catch {
        add({ key: 'audio', label: 'Audio catalogue', state: 'unknown' });
      }
    }
    add({ key: 'api', label: 'Backend API', state: 'healthy', detail: `Uptime ${Math.round(process.uptime() / 60)} min` });
    return { checkedAt, overall: checks.some((c) => c.state === 'offline') ? 'offline' : checks.some((c) => c.state === 'degraded') ? 'degraded' : 'healthy', checks };
  }

  async contentSync() {
    const p = this.prisma;
    const [total, active, synced, chapterAudio, ayahAudio, translations, lastLog, failed, recent] = await Promise.all([
      p.reciter.count(),
      p.reciter.count({ where: { isActive: true } }),
      p.reciter.count({ where: { lastSyncedAt: { not: null } } }),
      p.recitationChapterAudio.count(),
      p.recitationAyahAudio.count(),
      p.translator.count(),
      p.reciterSyncLog.findFirst({ orderBy: { startedAt: 'desc' } }),
      p.reciterSyncLog.count({ where: { status: 'failed' } }),
      p.reciterSyncLog.findMany({ orderBy: { startedAt: 'desc' }, take: 5, select: { id: true, mode: true, status: true, startedAt: true, finishedAt: true, message: true, triggeredBy: true } }),
    ]);
    return {
      reciters: { total, active, synced },
      audio: { chapterFiles: chapterAudio, ayahFiles: ayahAudio },
      translations,
      lastSync: lastLog ? { status: lastLog.status, at: (lastLog.finishedAt ?? lastLog.startedAt).toISOString() } : null,
      failedJobs: failed,
      recent,
      // Storage usage is not measurable from the database (audio is CDN-hosted).
      storageNote: 'Audio is streamed from the source CDN; local storage usage is not measured.',
    };
  }
}
