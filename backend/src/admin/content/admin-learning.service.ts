import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { fmt, iso, toPaging, type ContentQuery, type ModuleResult, type Paging } from './admin-content.service';

const n = (v: unknown) => Number(v ?? 0);
const acc = (v: unknown) => `${Math.round(n(v) * 10) / 10}%`;

/**
 * Read-only views over memorization and reading-goal data for the admin "Learning & Memorization" pages.
 * Learners are shown by user id only; spoken/typed transcripts are never returned.
 */
@Injectable()
export class AdminLearningService {
  constructor(private readonly prisma: PrismaService) {}

  static readonly RESOURCES = [
    'hifz-dashboard',
    'memorization-progress',
    'recitation-attempts',
    'mistakes-accuracy',
    'learning-goals',
    'reading-streaks',
  ] as const;

  async get(resource: string, query: ContentQuery): Promise<ModuleResult> {
    const p = toPaging(query);
    switch (resource) {
      case 'hifz-dashboard':
        return this.dashboard(p);
      case 'memorization-progress':
        return this.progress(p);
      case 'recitation-attempts':
        return this.attempts(p);
      case 'mistakes-accuracy':
        return this.accuracy(p);
      case 'learning-goals':
        return this.goals(p);
      case 'reading-streaks':
        return this.streaks(p);
      default:
        throw new NotFoundException(`Unknown admin learning resource "${resource}"`);
    }
  }

  private async dashboard(p: Paging): Promise<ModuleResult> {
    const [rows, count, totals] = await Promise.all([
      this.prisma.$queryRaw<{ date: string; learners: bigint; attempts: bigint; correct: bigint; acc_sum: number }[]>(Prisma.sql`
        SELECT date, COUNT(*) AS learners, SUM(attempts) AS attempts, SUM(correct) AS correct, SUM(accuracy_sum) AS acc_sum
        FROM hifz_daily_stats GROUP BY date ORDER BY date DESC LIMIT ${p.pageSize} OFFSET ${p.skip}`),
      this.prisma.$queryRaw<{ c: bigint }[]>(Prisma.sql`SELECT COUNT(DISTINCT date) AS c FROM hifz_daily_stats`),
      this.prisma.hifzDailyStat.aggregate({ _sum: { attempts: true, correct: true }, _count: { _all: true } }),
    ]);
    const learners = await this.prisma.hifzDailyStat.groupBy({ by: ['userId'] });
    return {
      columns: [
        { key: 'date', label: 'Date' },
        { key: 'learners', label: 'Learners', kind: 'number', align: 'right' },
        { key: 'attempts', label: 'Attempts', kind: 'number', align: 'right' },
        { key: 'correct', label: 'Correct', kind: 'number', align: 'right' },
        { key: 'accuracy', label: 'Avg accuracy', align: 'right' },
      ],
      rows: rows.map((r) => ({
        date: r.date,
        learners: n(r.learners),
        attempts: n(r.attempts),
        correct: n(r.correct),
        accuracy: n(r.attempts) > 0 ? acc(n(r.acc_sum) / n(r.attempts)) : '–',
      })),
      total: n(count[0]?.c),
      page: p.page,
      pageSize: p.pageSize,
      summary: [
        { label: 'Hifz learners', value: fmt(learners.length) },
        { label: 'Attempts', value: fmt(totals._sum.attempts ?? 0) },
        { label: 'Correct', value: fmt(totals._sum.correct ?? 0) },
      ],
      note: 'Daily totals across all learners.',
    };
  }

  private async progress(p: Paging): Promise<ModuleResult> {
    const uid = /^\d+$/.test(p.q) ? Number(p.q) : null;
    const filter = uid !== null ? Prisma.sql`WHERE user_id = ${uid}` : Prisma.empty;
    const [rows, count] = await Promise.all([
      this.prisma.$queryRaw<
        { user_id: number; attempts: bigint; practiced: bigint; mastered: bigint; avg: number; last: string }[]
      >(Prisma.sql`
        SELECT user_id, COUNT(*) AS attempts,
               COUNT(DISTINCT surah_number * 1000 + ayah_number) AS practiced,
               COUNT(DISTINCT CASE WHEN is_correct THEN surah_number * 1000 + ayah_number END) AS mastered,
               AVG(accuracy) AS avg, MAX(practice_date) AS last
        FROM hifz_attempts ${filter} GROUP BY user_id ORDER BY MAX(created_at) DESC LIMIT ${p.pageSize} OFFSET ${p.skip}`),
      this.prisma.$queryRaw<{ c: bigint }[]>(Prisma.sql`SELECT COUNT(DISTINCT user_id) AS c FROM hifz_attempts ${filter}`),
    ]);
    return {
      columns: [
        { key: 'user', label: 'Learner', kind: 'number' },
        { key: 'attempts', label: 'Attempts', kind: 'number', align: 'right' },
        { key: 'practiced', label: 'Ayahs practiced', kind: 'number', align: 'right' },
        { key: 'mastered', label: 'Ayahs recited correctly', kind: 'number', align: 'right' },
        { key: 'avg', label: 'Avg accuracy', align: 'right' },
        { key: 'last', label: 'Last practice' },
      ],
      rows: rows.map((r) => ({
        user: r.user_id,
        attempts: n(r.attempts),
        practiced: n(r.practiced),
        mastered: n(r.mastered),
        avg: acc(r.avg),
        last: r.last,
      })),
      total: n(count[0]?.c),
      page: p.page,
      pageSize: p.pageSize,
      summary: [{ label: 'Learners with attempts', value: fmt(n(count[0]?.c)) }],
      note: 'One row per learner (user id). Search by user id. "Recited correctly" counts distinct ayahs with at least one correct attempt.',
    };
  }

  private async attempts(p: Paging): Promise<ModuleResult> {
    const key = /^(\d+):(\d+)$/.exec(p.q);
    const where: Prisma.HifzAttemptWhereInput = key
      ? { surahNumber: Number(key[1]), ayahNumber: Number(key[2]) }
      : /^\d+$/.test(p.q)
        ? { userId: Number(p.q) }
        : {};
    const [total, all, rows] = await Promise.all([
      this.prisma.hifzAttempt.count({ where }),
      this.prisma.hifzAttempt.count(),
      this.prisma.hifzAttempt.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: p.skip,
        take: p.pageSize,
        select: { createdAt: true, userId: true, surahNumber: true, ayahNumber: true, mode: true, accuracy: true, isCorrect: true },
      }),
    ]);
    return {
      columns: [
        { key: 'at', label: 'When', kind: 'date' },
        { key: 'user', label: 'Learner', kind: 'number' },
        { key: 'ayah', label: 'Ayah' },
        { key: 'mode', label: 'Mode' },
        { key: 'accuracy', label: 'Accuracy', align: 'right' },
        { key: 'result', label: 'Result', kind: 'status' },
      ],
      rows: rows.map((r) => ({
        at: iso(r.createdAt),
        user: r.userId,
        ayah: `${r.surahNumber}:${r.ayahNumber}`,
        mode: r.mode,
        accuracy: acc(r.accuracy),
        result: r.isCorrect ? 'correct' : 'incorrect',
      })),
      total,
      page: p.page,
      pageSize: p.pageSize,
      summary: [{ label: 'Attempts recorded', value: fmt(all) }],
      note: 'Search by user id or ayah (e.g. 2:255). Spoken or typed transcripts are not shown.',
    };
  }

  private async accuracy(p: Paging): Promise<ModuleResult> {
    const num = /^\d+$/.test(p.q) ? Number(p.q) : null;
    const filter = num !== null ? Prisma.sql`WHERE surah_number = ${num}` : Prisma.empty;
    const [rows, count] = await Promise.all([
      this.prisma.$queryRaw<{ s: number; a: number; attempts: bigint; wrong: bigint; avg: number }[]>(Prisma.sql`
        SELECT surah_number AS s, ayah_number AS a, COUNT(*) AS attempts,
               COUNT(*) FILTER (WHERE NOT is_correct) AS wrong, AVG(accuracy) AS avg
        FROM hifz_attempts ${filter} GROUP BY surah_number, ayah_number
        ORDER BY COUNT(*) FILTER (WHERE NOT is_correct) DESC, surah_number, ayah_number LIMIT ${p.pageSize} OFFSET ${p.skip}`),
      this.prisma.$queryRaw<{ c: bigint }[]>(Prisma.sql`SELECT COUNT(*) AS c FROM (SELECT 1 FROM hifz_attempts ${filter} GROUP BY surah_number, ayah_number) t`),
    ]);
    return {
      columns: [
        { key: 'ayah', label: 'Ayah' },
        { key: 'attempts', label: 'Attempts', kind: 'number', align: 'right' },
        { key: 'wrong', label: 'Incorrect', kind: 'number', align: 'right' },
        { key: 'rate', label: 'Incorrect rate', align: 'right' },
        { key: 'avg', label: 'Avg accuracy', align: 'right' },
      ],
      rows: rows.map((r) => ({
        ayah: `${r.s}:${r.a}`,
        attempts: n(r.attempts),
        wrong: n(r.wrong),
        rate: `${Math.round((n(r.wrong) / n(r.attempts)) * 1000) / 10}%`,
        avg: acc(r.avg),
      })),
      total: n(count[0]?.c),
      page: p.page,
      pageSize: p.pageSize,
      summary: [{ label: 'Ayahs attempted', value: fmt(n(count[0]?.c)) }],
      note: 'Ayahs learners get wrong most often, from recorded attempts. Search by surah number.',
    };
  }

  private async goals(p: Paging): Promise<ModuleResult> {
    const groups = await this.prisma.userDailyGoal.groupBy({
      by: ['goalType'],
      _count: { _all: true },
      _avg: { goalValue: true },
    });
    const active = await this.prisma.userDailyGoal.groupBy({ by: ['goalType'], where: { isActive: true }, _count: { _all: true } });
    const activeMap = new Map(active.map((g) => [g.goalType, g._count._all]));
    const all = groups
      .filter((g) => !p.q || g.goalType.includes(p.q.toLowerCase()))
      .map((g) => ({
        type: g.goalType.replace(/_/g, ' '),
        goals: g._count._all,
        active: activeMap.get(g.goalType) ?? 0,
        avg: Math.round((g._avg.goalValue ?? 0) * 10) / 10,
      }))
      .sort((a, b) => b.goals - a.goals);
    return {
      columns: [
        { key: 'type', label: 'Goal type' },
        { key: 'goals', label: 'Goals set', kind: 'number', align: 'right' },
        { key: 'active', label: 'Active', kind: 'number', align: 'right' },
        { key: 'avg', label: 'Average target', kind: 'number', align: 'right' },
      ],
      rows: all.slice(p.skip, p.skip + p.pageSize),
      total: all.length,
      page: p.page,
      pageSize: p.pageSize,
      summary: [{ label: 'Goals set', value: fmt(all.reduce((s, g) => s + g.goals, 0)) }],
    };
  }

  private async streaks(p: Paging): Promise<ModuleResult> {
    const uid = /^\d+$/.test(p.q) ? Number(p.q) : null;
    const filter = uid !== null ? Prisma.sql`WHERE user_id = ${uid}` : Prisma.empty;
    const [rows, count] = await Promise.all([
      this.prisma.$queryRaw<{ user_id: number; days: bigint; goal_days: bigint; ayahs: bigint; last: string }[]>(Prisma.sql`
        SELECT user_id, COUNT(*) AS days, COUNT(*) FILTER (WHERE goal_completed) AS goal_days,
               SUM(ayahs_read) AS ayahs, MAX(date) AS last
        FROM daily_progress ${filter} GROUP BY user_id ORDER BY COUNT(*) FILTER (WHERE goal_completed) DESC, MAX(date) DESC
        LIMIT ${p.pageSize} OFFSET ${p.skip}`),
      this.prisma.$queryRaw<{ c: bigint }[]>(Prisma.sql`SELECT COUNT(DISTINCT user_id) AS c FROM daily_progress ${filter}`),
    ]);
    return {
      columns: [
        { key: 'user', label: 'Reader', kind: 'number' },
        { key: 'days', label: 'Days with activity', kind: 'number', align: 'right' },
        { key: 'goalDays', label: 'Days goal met', kind: 'number', align: 'right' },
        { key: 'ayahs', label: 'Ayahs read', kind: 'number', align: 'right' },
        { key: 'last', label: 'Last active' },
      ],
      rows: rows.map((r) => ({ user: r.user_id, days: n(r.days), goalDays: n(r.goal_days), ayahs: n(r.ayahs), last: r.last })),
      total: n(count[0]?.c),
      page: p.page,
      pageSize: p.pageSize,
      summary: [{ label: 'Readers tracked', value: fmt(n(count[0]?.c)) }],
      note: 'Totals per reader from daily progress records. Search by user id.',
    };
  }
}
