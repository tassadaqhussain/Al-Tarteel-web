import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { DashboardService } from '../dashboard.service';
import { fmt, toPaging, type ContentQuery, type ModuleResult, type Paging } from './admin-content.service';

const n = (v: unknown) => Number(v ?? 0);
const dayStr = (d: Date) => d.toISOString().slice(0, 10);
const daysAgo = (k: number) => dayStr(new Date(Date.now() - k * 86_400_000));

type Page = Omit<ModuleResult, 'page' | 'pageSize'>;

/**
 * Read-only engagement, analytics and system-status views for the admin console.
 * Only data the platform already collects is reported: visitors are anonymous hashes, searches carry no
 * user or IP, and signed-in readers are counted, never named.
 */
@Injectable()
export class AdminInsightsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly dashboard: DashboardService,
  ) {}

  static readonly RESOURCES = [
    'reading-sessions',
    'bookmarks-analytics',
    'search-history',
    'popular-searches',
    'searches-without-results',
    'analytics-overview',
    'user-growth',
    'daily-active-users',
    'monthly-active-users',
    'traffic-sources',
    'popular-surahs',
    'system-health',
    'api-health',
    'database-status',
    'redis-cache',
  ] as const;

  async get(resource: string, query: ContentQuery): Promise<ModuleResult> {
    const p = toPaging(query);
    const out = await this.run(resource, p);
    return { ...out, page: p.page, pageSize: p.pageSize };
  }

  private run(resource: string, p: Paging): Promise<Page> {
    switch (resource) {
      case 'reading-sessions':
        return this.readingSessions(p);
      case 'bookmarks-analytics':
        return this.bookmarks(p);
      case 'search-history':
        return this.searchHistory(p);
      case 'popular-searches':
        return this.searches(p, false);
      case 'searches-without-results':
        return this.searches(p, true);
      case 'analytics-overview':
        return this.overview();
      case 'user-growth':
        return this.userGrowth(p);
      case 'daily-active-users':
        return this.activeUsers(p, 'day');
      case 'monthly-active-users':
        return this.activeUsers(p, 'month');
      case 'traffic-sources':
        return this.trafficSources(p);
      case 'popular-surahs':
        return this.popularSurahs(p);
      case 'system-health':
        return this.health(p, null);
      case 'api-health':
        return this.health(p, ['api']);
      case 'database-status':
        return this.databaseStatus(p);
      case 'redis-cache':
        return this.health(p, ['redis']);
      default:
        throw new NotFoundException(`Unknown admin insights resource "${resource}"`);
    }
  }

  private async readingSessions(p: Paging): Promise<Page> {
    const [rows, count, totals] = await Promise.all([
      this.prisma.$queryRaw<{ d: string; reads: bigint; readers: bigint }[]>(Prisma.sql`
        SELECT to_char(read_at, 'YYYY-MM-DD') AS d, COUNT(*) AS reads, COUNT(DISTINCT user_id) AS readers
        FROM reading_history GROUP BY 1 ORDER BY 1 DESC LIMIT ${p.pageSize} OFFSET ${p.skip}`),
      this.prisma.$queryRaw<{ c: bigint }[]>(Prisma.sql`SELECT COUNT(DISTINCT to_char(read_at, 'YYYY-MM-DD')) AS c FROM reading_history`),
      this.prisma.$queryRaw<{ reads: bigint; readers: bigint }[]>(Prisma.sql`SELECT COUNT(*) AS reads, COUNT(DISTINCT user_id) AS readers FROM reading_history`),
    ]);
    return {
      columns: [
        { key: 'day', label: 'Date' },
        { key: 'reads', label: 'Ayahs read', kind: 'number', align: 'right' },
        { key: 'readers', label: 'Signed-in readers', kind: 'number', align: 'right' },
      ],
      rows: rows.map((r) => ({ day: r.d, reads: n(r.reads), readers: n(r.readers) })),
      total: n(count[0]?.c),
      summary: [
        { label: 'Ayah reads recorded', value: fmt(n(totals[0]?.reads)) },
        { label: 'Signed-in readers', value: fmt(n(totals[0]?.readers)) },
      ],
      note: 'Reading history is recorded for signed-in users only.',
    };
  }

  private async bookmarks(p: Paging): Promise<Page> {
    const num = /^\d+$/.test(p.q) ? Number(p.q) : null;
    const filter = num !== null ? Prisma.sql`WHERE s.number = ${num}` : Prisma.empty;
    const [rows, count, totals] = await Promise.all([
      this.prisma.$queryRaw<{ s: number; name: string; a: number; saves: bigint }[]>(Prisma.sql`
        SELECT s.number AS s, s.name_simple AS name, a.number AS a, COUNT(*) AS saves
        FROM bookmarks b JOIN ayahs a ON a.id = b.ayah_id JOIN surahs s ON s.id = a.surah_id ${filter}
        GROUP BY s.number, s.name_simple, a.number ORDER BY COUNT(*) DESC, s.number, a.number LIMIT ${p.pageSize} OFFSET ${p.skip}`),
      this.prisma.$queryRaw<{ c: bigint }[]>(Prisma.sql`
        SELECT COUNT(*) AS c FROM (SELECT 1 FROM bookmarks b JOIN ayahs a ON a.id = b.ayah_id JOIN surahs s ON s.id = a.surah_id ${filter} GROUP BY a.id) t`),
      this.prisma.$queryRaw<{ total: bigint; users: bigint }[]>(Prisma.sql`SELECT COUNT(*) AS total, COUNT(DISTINCT user_id) AS users FROM bookmarks`),
    ]);
    return {
      columns: [
        { key: 'ayah', label: 'Ayah' },
        { key: 'surah', label: 'Surah' },
        { key: 'saves', label: 'Times bookmarked', kind: 'number', align: 'right' },
      ],
      rows: rows.map((r) => ({ ayah: `${r.s}:${r.a}`, surah: r.name, saves: n(r.saves) })),
      total: n(count[0]?.c),
      summary: [
        { label: 'Bookmarks', value: fmt(n(totals[0]?.total)) },
        { label: 'Users with bookmarks', value: fmt(n(totals[0]?.users)) },
      ],
      note: 'Most-bookmarked ayahs. Personal notes are never shown. Search by surah number.',
    };
  }

  private async searchHistory(p: Paging): Promise<Page> {
    const [rows, count, totals] = await Promise.all([
      this.prisma.$queryRaw<{ day: string; searches: bigint; distinct: bigint; empty: bigint }[]>(Prisma.sql`
        SELECT day, SUM(hits) AS searches, COUNT(*) AS distinct,
               COUNT(*) FILTER (WHERE last_results_count = 0) AS empty
        FROM search_query_logs GROUP BY day ORDER BY day DESC LIMIT ${p.pageSize} OFFSET ${p.skip}`),
      this.prisma.$queryRaw<{ c: bigint }[]>(Prisma.sql`SELECT COUNT(DISTINCT day) AS c FROM search_query_logs`),
      this.prisma.searchQueryLog.aggregate({ _sum: { hits: true } }),
    ]);
    return {
      columns: [
        { key: 'day', label: 'Date' },
        { key: 'searches', label: 'Searches', kind: 'number', align: 'right' },
        { key: 'distinct', label: 'Distinct queries', kind: 'number', align: 'right' },
        { key: 'empty', label: 'Queries with no results', kind: 'number', align: 'right' },
      ],
      rows: rows.map((r) => ({ day: r.day, searches: n(r.searches), distinct: n(r.distinct), empty: n(r.empty) })),
      total: n(count[0]?.c),
      summary: [{ label: 'Searches logged', value: fmt(totals._sum.hits ?? 0) }],
      note: 'Search logs are anonymous aggregates: no user or IP is stored.',
    };
  }

  private async searches(p: Paging, noResults: boolean): Promise<Page> {
    const where: Prisma.SearchQueryLogWhereInput = {
      ...(noResults ? { lastResultsCount: 0 } : {}),
      ...(p.q ? { normalizedQuery: { contains: p.q.toLowerCase() } } : {}),
    };
    const [groups, count] = await Promise.all([
      this.prisma.searchQueryLog.groupBy({
        by: ['normalizedQuery'],
        where,
        _sum: { hits: true },
        _max: { day: true },
        orderBy: { _sum: { hits: 'desc' } },
        skip: p.skip,
        take: p.pageSize,
      }),
      this.prisma.searchQueryLog.groupBy({ by: ['normalizedQuery'], where }),
    ]);
    return {
      columns: [
        { key: 'query', label: 'Query' },
        { key: 'hits', label: 'Searches', kind: 'number', align: 'right' },
        { key: 'last', label: 'Last searched' },
      ],
      rows: groups.map((g) => ({ query: g.normalizedQuery, hits: g._sum.hits ?? 0, last: g._max.day })),
      total: count.length,
      summary: [{ label: noResults ? 'Queries with no results' : 'Distinct queries', value: fmt(count.length) }],
      note: noResults ? 'Queries whose latest result count was zero: candidates for new content or synonyms.' : undefined,
    };
  }

  private async overview(): Promise<Page> {
    const since = daysAgo(30);
    const sinceDate = new Date(Date.now() - 30 * 86_400_000);
    const [users, newUsers, visitors, reads, bookmarks, searches, attempts, reciters] = await Promise.all([
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.user.count({ where: { deletedAt: null, createdAt: { gte: sinceDate } } }),
      this.prisma.$queryRaw<{ c: bigint }[]>(Prisma.sql`SELECT COUNT(DISTINCT visitor_hash) AS c FROM site_visitors WHERE day >= ${since}`),
      this.prisma.readingHistory.count({ where: { readAt: { gte: sinceDate } } }),
      this.prisma.bookmark.count(),
      this.prisma.searchQueryLog.aggregate({ where: { day: { gte: since } }, _sum: { hits: true } }),
      this.prisma.hifzAttempt.count({ where: { createdAt: { gte: sinceDate } } }),
      this.prisma.reciter.count({ where: { isActive: true } }),
    ]);
    const rows = [
      { metric: 'Registered users', value: users, period: 'All time' },
      { metric: 'New registrations', value: newUsers, period: 'Last 30 days' },
      { metric: 'Unique visitors', value: n(visitors[0]?.c), period: 'Last 30 days' },
      { metric: 'Ayahs read (signed-in)', value: reads, period: 'Last 30 days' },
      { metric: 'Searches', value: searches._sum.hits ?? 0, period: 'Last 30 days' },
      { metric: 'Hifz attempts', value: attempts, period: 'Last 30 days' },
      { metric: 'Bookmarks', value: bookmarks, period: 'All time' },
      { metric: 'Active reciters', value: reciters, period: 'Now' },
    ];
    return {
      columns: [
        { key: 'metric', label: 'Metric' },
        { key: 'value', label: 'Value', kind: 'number', align: 'right' },
        { key: 'period', label: 'Period' },
      ],
      rows,
      total: rows.length,
      summary: [
        { label: 'Registered users', value: fmt(users) },
        { label: 'Unique visitors (30d)', value: fmt(n(visitors[0]?.c)) },
      ],
      note: 'Every figure is counted from stored records. Visitors are anonymous daily hashes, so a returning visitor on another day counts again only once within the window.',
    };
  }

  private async userGrowth(p: Paging): Promise<Page> {
    const [rows, count, total] = await Promise.all([
      this.prisma.$queryRaw<{ d: string; added: bigint; cumulative: bigint }[]>(Prisma.sql`
        SELECT d, added, cumulative FROM (
          SELECT d, added, SUM(added) OVER (ORDER BY d) AS cumulative FROM (
            SELECT to_char(created_at, 'YYYY-MM-DD') AS d, COUNT(*) AS added FROM users WHERE deleted_at IS NULL GROUP BY 1
          ) g
        ) t ORDER BY d DESC LIMIT ${p.pageSize} OFFSET ${p.skip}`),
      this.prisma.$queryRaw<{ c: bigint }[]>(Prisma.sql`SELECT COUNT(DISTINCT to_char(created_at, 'YYYY-MM-DD')) AS c FROM users WHERE deleted_at IS NULL`),
      this.prisma.user.count({ where: { deletedAt: null } }),
    ]);
    return {
      columns: [
        { key: 'day', label: 'Date' },
        { key: 'added', label: 'New users', kind: 'number', align: 'right' },
        { key: 'cumulative', label: 'Total users', kind: 'number', align: 'right' },
      ],
      rows: rows.map((r) => ({ day: r.d, added: n(r.added), cumulative: n(r.cumulative) })),
      total: n(count[0]?.c),
      summary: [{ label: 'Registered users', value: fmt(total) }],
      note: 'Deleted accounts are excluded.',
    };
  }

  private async activeUsers(p: Paging, unit: 'day' | 'month'): Promise<Page> {
    // Literals chosen from two fixed values (never user input), inlined so GROUP BY expressions match.
    const len = Prisma.raw(unit === 'day' ? '10' : '7');
    const fmtStr = Prisma.raw(unit === 'day' ? "'YYYY-MM-DD'" : "'YYYY-MM'");
    const [rows, count] = await Promise.all([
      this.prisma.$queryRaw<{ k: string; visitors: bigint; readers: bigint }[]>(Prisma.sql`
        SELECT COALESCE(v.k, r.k) AS k, COALESCE(v.visitors, 0) AS visitors, COALESCE(r.readers, 0) AS readers
        FROM (SELECT substr(day, 1, ${len}) AS k, COUNT(DISTINCT visitor_hash) AS visitors FROM site_visitors GROUP BY 1) v
        FULL OUTER JOIN (SELECT to_char(read_at, ${fmtStr}) AS k, COUNT(DISTINCT user_id) AS readers FROM reading_history GROUP BY 1) r ON r.k = v.k
        ORDER BY 1 DESC LIMIT ${p.pageSize} OFFSET ${p.skip}`),
      this.prisma.$queryRaw<{ c: bigint }[]>(Prisma.sql`
        SELECT COUNT(*) AS c FROM (
          SELECT substr(day, 1, ${len}) AS k FROM site_visitors UNION SELECT to_char(read_at, ${fmtStr}) FROM reading_history
        ) t`),
    ]);
    return {
      columns: [
        { key: 'period', label: unit === 'day' ? 'Date' : 'Month' },
        { key: 'visitors', label: 'Unique visitors', kind: 'number', align: 'right' },
        { key: 'readers', label: 'Signed-in readers', kind: 'number', align: 'right' },
      ],
      rows: rows.map((r) => ({ period: r.k, visitors: n(r.visitors), readers: n(r.readers) })),
      total: n(count[0]?.c),
      summary: [{ label: unit === 'day' ? 'Days with activity' : 'Months with activity', value: fmt(n(count[0]?.c)) }],
      note: 'Visitors are anonymous hashes (all site traffic); signed-in readers are users with reading history that period.',
    };
  }

  private async trafficSources(p: Paging): Promise<Page> {
    const where: Prisma.SiteVisitorWhereInput = p.q ? { source: { contains: p.q, mode: 'insensitive' } } : {};
    const [groups, all] = await Promise.all([
      this.prisma.siteVisitor.groupBy({ by: ['source'], where, _count: { _all: true }, _sum: { hits: true } }),
      this.prisma.siteVisitor.count(),
    ]);
    const rows = groups
      .map((g) => ({ source: g.source, visits: g._count._all, hits: g._sum.hits ?? 0, share: all ? `${Math.round((g._count._all / all) * 1000) / 10}%` : '–' }))
      .sort((a, b) => b.visits - a.visits);
    return {
      columns: [
        { key: 'source', label: 'Source' },
        { key: 'visits', label: 'Visitor-days', kind: 'number', align: 'right' },
        { key: 'hits', label: 'Page views', kind: 'number', align: 'right' },
        { key: 'share', label: 'Share', align: 'right' },
      ],
      rows: rows.slice(p.skip, p.skip + p.pageSize),
      total: rows.length,
      summary: [{ label: 'Visitor-days recorded', value: fmt(all) }],
      note: 'A visitor-day is one anonymous visitor on one day.',
    };
  }

  private async popularSurahs(p: Paging): Promise<Page> {
    const num = /^\d+$/.test(p.q) ? Number(p.q) : null;
    const filter = num !== null ? Prisma.sql`WHERE s.number = ${num}` : Prisma.empty;
    const [rows, count] = await Promise.all([
      this.prisma.$queryRaw<{ s: number; name: string; reads: bigint; readers: bigint }[]>(Prisma.sql`
        SELECT s.number AS s, s.name_simple AS name, COUNT(*) AS reads, COUNT(DISTINCT h.user_id) AS readers
        FROM reading_history h JOIN ayahs a ON a.id = h.ayah_id JOIN surahs s ON s.id = a.surah_id ${filter}
        GROUP BY s.number, s.name_simple ORDER BY COUNT(*) DESC, s.number LIMIT ${p.pageSize} OFFSET ${p.skip}`),
      this.prisma.$queryRaw<{ c: bigint }[]>(Prisma.sql`
        SELECT COUNT(DISTINCT s.number) AS c FROM reading_history h JOIN ayahs a ON a.id = h.ayah_id JOIN surahs s ON s.id = a.surah_id ${filter}`),
    ]);
    return {
      columns: [
        { key: 'number', label: '#', kind: 'number' },
        { key: 'name', label: 'Surah' },
        { key: 'reads', label: 'Ayah reads', kind: 'number', align: 'right' },
        { key: 'readers', label: 'Signed-in readers', kind: 'number', align: 'right' },
      ],
      rows: rows.map((r) => ({ number: r.s, name: r.name, reads: n(r.reads), readers: n(r.readers) })),
      total: n(count[0]?.c),
      summary: [{ label: 'Surahs read', value: fmt(n(count[0]?.c)) }],
      note: 'Based on signed-in reading history.',
    };
  }

  private async health(p: Paging, keys: string[] | null): Promise<Page> {
    const h = await this.dashboard.health();
    const checks = keys ? h.checks.filter((c) => keys.includes(c.key)) : h.checks;
    return {
      columns: [
        { key: 'component', label: 'Component' },
        { key: 'status', label: 'Status', kind: 'status' },
        { key: 'latency', label: 'Latency (ms)', kind: 'number', align: 'right' },
        { key: 'detail', label: 'Detail' },
        { key: 'checkedAt', label: 'Checked', kind: 'date' },
      ],
      rows: checks.slice(p.skip, p.skip + p.pageSize).map((c) => ({
        component: c.label,
        status: c.state,
        latency: c.latencyMs ?? null,
        detail: c.detail ?? null,
        checkedAt: c.checkedAt,
      })),
      total: checks.length,
      summary: [{ label: 'Overall', value: keys ? (checks[0]?.state ?? 'unknown') : h.overall }],
      note: 'Live checks run when this page loads.',
    };
  }

  private async databaseStatus(p: Paging): Promise<Page> {
    const [h, size, tables] = await Promise.all([
      this.dashboard.health(),
      this.prisma.$queryRaw<{ size: string; bytes: bigint }[]>(Prisma.sql`SELECT pg_size_pretty(pg_database_size(current_database())) AS size, pg_database_size(current_database()) AS bytes`),
      this.prisma.$queryRaw<{ name: string; rows: number; size: string }[]>(Prisma.sql`
        SELECT relname AS name, n_live_tup::float8 AS rows, pg_size_pretty(pg_total_relation_size(relid)) AS size
        FROM pg_stat_user_tables ORDER BY pg_total_relation_size(relid) DESC`),
    ]);
    const db = h.checks.find((c) => c.key === 'database');
    const filtered = tables.filter((t) => !p.q || t.name.includes(p.q.toLowerCase()));
    return {
      columns: [
        { key: 'table', label: 'Table' },
        { key: 'rows', label: 'Approx. rows', kind: 'number', align: 'right' },
        { key: 'size', label: 'Size on disk', align: 'right' },
      ],
      rows: filtered.slice(p.skip, p.skip + p.pageSize).map((t) => ({ table: t.name, rows: Math.round(n(t.rows)), size: t.size })),
      total: filtered.length,
      summary: [
        { label: 'Status', value: db?.state ?? 'unknown' },
        { label: 'Latency', value: db?.latencyMs != null ? `${db.latencyMs} ms` : '–' },
        { label: 'Database size', value: size[0]?.size ?? '–' },
      ],
      note: 'Row counts are PostgreSQL estimates, not exact counts.',
    };
  }
}
