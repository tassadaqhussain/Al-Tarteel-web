'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  BookOpen,
  Brain,
  CheckCircle2,
  Download,
  Headphones,
  HeartHandshake,
  Mail,
  Megaphone,
  MessageSquare,
  RefreshCw,
  Sparkles,
  Users,
  Mic2,
  BarChart3,
  Globe,
} from 'lucide-react';
import { adminApi, type AdminDashboardOverview } from '@/lib/api';
import { formatAdminDate, formatAdminNumber } from '@/lib/admin-utils';
import { cn } from '@/lib/utils';
import {
  AnalyticsCard,
  Donut,
  EmptyState,
  ErrorState,
  LineChart,
  MetricCard,
  NotConfigured,
  SectionBoundary,
  SkeletonBlock,
  SkeletonCard,
  SkeletonRows,
  StatusIndicator,
  useSection,
  type HealthState,
} from './ui';

const RANGES = [
  { days: 7, label: 'Last 7 days' },
  { days: 30, label: 'Last 30 days' },
  { days: 90, label: 'Last 90 days' },
];
const FEATURE_COLORS = ['#08664F', '#B39A62', '#3B7EA1', '#7C6BA8', '#C8743C'];

function Pattern() {
  // Subtle eight-pointed star lattice (khatam). Purely decorative.
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[420px] text-[rgb(var(--ad-green))] opacity-[0.07] md:block" viewBox="0 0 420 120" preserveAspectRatio="xMaxYMid slice">
      <defs>
        <pattern id="khatam" width="60" height="60" patternUnits="userSpaceOnUse">
          <path d="M30 4l7 14 14-7-7 14 14 7-14 7 7 14-14-7-7 14-7-14-14 7 7-14-14-7 14-7-7-14 14 7z" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </pattern>
        <linearGradient id="fade" x1="1" x2="0">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="m"><rect width="420" height="120" fill="url(#fade)" /></mask>
      </defs>
      <rect width="420" height="120" fill="url(#khatam)" mask="url(#m)" />
    </svg>
  );
}

function csvEscape(v: string | number) {
  return `"${String(v).replace(/"/g, '""')}"`;
}

function exportReport(d: AdminDashboardOverview) {
  const k = d.kpi;
  if (!k) return;
  const rows: (string | number)[][] = [
    ['Metric', `Current (${d.days}d)`, 'Previous period'],
    ['New registrations', k.users.current, k.users.previous],
    ['Active users', k.active.current, k.active.previous],
    ['Reading events', k.reading.current, k.reading.previous],
    ['Hifz learners', k.hifzLearners.current, k.hifzLearners.previous],
    ['Hifz attempts', k.hifzSessions.current, k.hifzSessions.previous],
    ['Hifz correct attempts', k.hifzCorrect.current, k.hifzCorrect.previous],
    ['Feedback received', k.feedback.current, k.feedback.previous],
  ];
  const blob = new Blob([rows.map((r) => r.map(csvEscape).join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `quranpilot-report-${d.days}d-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function OverviewDashboard() {
  const [days, setDays] = useState(30);
  const overview = useSection((s) => adminApi.dashboardOverview(days, s), [days]);
  const health = useSection((s) => adminApi.dashboardHealth(s));
  const sync = useSection((s) => adminApi.dashboardContentSync(s));

  const refreshAll = () => {
    overview.reload();
    health.reload();
    sync.reload();
  };
  const refreshing = overview.loading || health.loading || sync.loading;
  const d = overview.data;
  const overall: HealthState = health.data?.overall ?? 'unknown';

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="relative overflow-hidden rounded-xl border border-line bg-surface px-5 py-4">
        <Pattern />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs text-ink-3">Admin / Dashboard</p>
            <h1 className="mt-1 text-[28px] font-semibold leading-tight tracking-tight text-ink">Platform Overview</h1>
            <p className="mt-1 max-w-xl text-sm text-ink-3">
              Monitor QuranPilot&apos;s community, engagement, content and platform performance.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
              {health.data ? (
                <StatusIndicator
                  state={overall}
                  label={overall === 'healthy' ? 'All systems operational' : overall === 'degraded' ? 'Some services degraded' : overall === 'offline' ? 'Service outage detected' : 'Status unknown'}
                />
              ) : health.error ? (
                <StatusIndicator state="unknown" label="Health check unavailable" />
              ) : (
                <SkeletonBlock className="h-4 w-36" />
              )}
              <span className="text-xs text-ink-3">
                {overview.updatedAt ? `Updated ${overview.updatedAt.toLocaleTimeString()}` : 'Not yet loaded'}
                {overview.error && overview.updatedAt ? ' · showing last successful data' : ''}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="range">Date range</label>
            <select
              id="range"
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="h-9 rounded-lg border border-line bg-surface px-3 text-sm text-ink"
            >
              {RANGES.map((r) => (
                <option key={r.days} value={r.days}>{r.label}</option>
              ))}
            </select>
            <button type="button" onClick={refreshAll} disabled={refreshing} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink-2 hover:bg-surface-3 disabled:opacity-60">
              <RefreshCw className={cn('h-4 w-4', refreshing && 'animate-spin')} aria-hidden /> Refresh
            </button>
            <button type="button" onClick={() => d && exportReport(d)} disabled={!d?.kpi} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink-2 hover:bg-surface-3 disabled:opacity-50">
              <Download className="h-4 w-4" aria-hidden /> Export
            </button>
            <Link href="/admin/campaigns" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[rgb(var(--ad-green))] px-4 text-sm font-medium text-white hover:bg-[rgb(var(--ad-green-hover))]">
              <Megaphone className="h-4 w-4" aria-hidden /> New Campaign
            </Link>
          </div>
        </div>
      </header>

      {/* KPIs */}
      <SectionBoundary label="kpis">
        {overview.loading && !d ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : overview.error && !d ? (
          <div className="rounded-xl border border-line bg-surface"><ErrorState error={overview.error} onRetry={overview.reload} /></div>
        ) : d?.kpi ? (
          <KpiGrid d={d} />
        ) : (
          <div className="rounded-xl border border-line bg-surface"><ErrorState error={new Error('Metrics could not be computed.')} onRetry={overview.reload} /></div>
        )}
      </SectionBoundary>

      {/* Engagement + feature usage */}
      <div className="grid gap-4 lg:grid-cols-12">
        <AnalyticsCard className="lg:col-span-8" title="Community engagement" description={`Daily activity, last ${days} days`} refreshing={overview.loading && !!d} updatedAt={overview.updatedAt}>
          {overview.loading && !d ? <SkeletonBlock className="h-60 w-full" /> : overview.error && !d ? <ErrorState error={overview.error} onRetry={overview.reload} /> : d?.series ? (
            <LineChart
              series={[
                { key: 'reading', label: 'Reading events', color: '#08664F', points: d.series.reading },
                { key: 'hifz', label: 'Hifz attempts', color: '#B39A62', points: d.series.hifz },
                { key: 'active', label: 'Daily active users', color: '#3B7EA1', points: d.series.activeUsers },
              ]}
            />
          ) : <ErrorState error={new Error('Series unavailable.')} onRetry={overview.reload} />}
          <p className="mt-3 text-xs text-ink-faint">Audio listening is not tracked server-side, so it is not charted.</p>
        </AnalyticsCard>

        <AnalyticsCard className="lg:col-span-4" title="Feature usage" description="Share of tracked events">
          {overview.loading && !d ? <SkeletonRows rows={4} /> : d?.features && d.features.length > 0 ? (
            <Donut items={d.features.map((f, i) => ({ label: f.label, value: f.value, color: FEATURE_COLORS[i % FEATURE_COLORS.length] }))} />
          ) : d?.features ? (
            <EmptyState title="No feature activity in this period" />
          ) : <ErrorState error={overview.error ?? new Error('Unavailable')} onRetry={overview.reload} />}
          <p className="mt-3 text-xs text-ink-faint">Tajweed, Tafsir, Prayer and Zakat tools have no usage tracking yet.</p>
        </AnalyticsCard>
      </div>

      {/* Surahs + reciters + growth */}
      <div className="grid gap-4 lg:grid-cols-12">
        <AnalyticsCard className="lg:col-span-5" title="Popular surahs" description="By signed-in reading events">
          {overview.loading && !d ? <SkeletonRows /> : d?.surahs && d.surahs.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-ink-3">
                  <tr><th className="pb-2 font-medium">#</th><th className="pb-2 font-medium">Surah</th><th className="pb-2 text-right font-medium">Reads</th><th className="pb-2 text-right font-medium">Trend</th></tr>
                </thead>
                <tbody>
                  {d.surahs.map((s) => {
                    const pct = s.previous > 0 ? ((s.readings - s.previous) / s.previous) * 100 : null;
                    return (
                      <tr key={s.number} className="border-t border-line-subtle">
                        <td className="py-2 tabular-nums text-ink-3">{s.number}</td>
                        <td className="py-2"><span className="text-ink">{s.name}</span> <span lang="ar" dir="rtl" className="ml-1 font-arabic text-ink-3">{s.arabic}</span></td>
                        <td className="py-2 text-right tabular-nums">{formatAdminNumber(s.readings)}</td>
                        <td className={cn('py-2 text-right text-xs tabular-nums', pct === null ? 'text-ink-faint' : pct >= 0 ? 'text-success' : 'text-danger')}>{pct === null ? 'new' : `${pct >= 0 ? '▲' : '▼'} ${Math.abs(pct).toFixed(0)}%`}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : d?.surahs ? <EmptyState title="No reading activity yet" description="Signed-in reading events will rank surahs here." /> : <ErrorState error={overview.error ?? new Error('Unavailable')} onRetry={overview.reload} />}
          <p className="mt-3 text-xs text-ink-faint">Listening sessions per surah are not tracked.</p>
        </AnalyticsCard>

        <AnalyticsCard className="lg:col-span-3" title="Popular reciters">
          <NotConfigured title="Playback not tracked" description="Plays, listening time and downloads need audio analytics events, which the backend does not record yet. Reciter availability is under Reciters & Audio." />
          <Link href="/admin/reciters" className="mt-2 block text-center text-xs font-medium text-brand hover:underline">Manage reciters →</Link>
        </AnalyticsCard>

        <AnalyticsCard className="lg:col-span-4" title="User growth" description={`Last ${days} days`}>
          {overview.loading && !d ? <SkeletonRows rows={4} /> : d?.kpi && d.growth ? (
            <>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <Stat label="New registrations" value={d.kpi.users.current} />
                <Stat label="Returning users" value={d.growth.returningUsers} hint="Active, joined before period" />
                <Stat label="Active users" value={d.kpi.active.current} />
                <Stat label="Unique visitors" value={d.growth.uniqueVisitors} hint="Anonymous hashes" />
              </dl>
              {d.series ? <div className="mt-4"><p className="mb-1 text-xs text-ink-3">New registrations per day</p><LineChart height={110} series={[{ key: 'n', label: 'New users', color: '#08664F', points: d.series.newUsers }]} /></div> : null}
            </>
          ) : <ErrorState error={overview.error ?? new Error('Unavailable')} onRetry={overview.reload} />}
          <p className="mt-3 text-xs text-ink-faint">Retention, web vs mobile and country are not collected.</p>
        </AnalyticsCard>
      </div>

      {/* Feedback + quick actions */}
      <div className="grid gap-4 lg:grid-cols-12">
        <AnalyticsCard className="lg:col-span-7" title="Recent feedback" action={<Link href="/admin/feedback" className="text-xs font-medium text-brand hover:underline">View all</Link>}>
          {overview.loading && !d ? <SkeletonRows rows={4} /> : d?.feedback && d.feedback.length > 0 ? (
            <ul className="divide-y divide-line-subtle">
              {d.feedback.map((f) => (
                <li key={f.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[rgb(var(--ad-green-soft))] text-xs font-semibold text-brand" aria-hidden>{f.author.slice(0, 1).toUpperCase()}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-ink-3">
                      <span className="font-medium text-ink">{f.author}</span>
                      <span className="rounded bg-surface-3 px-1.5 py-0.5 capitalize">{f.category}</span>
                      {f.rating ? <span aria-label={`${f.rating} of 5`}>{'★'.repeat(f.rating)}</span> : null}
                      <span className="ml-auto">{formatAdminDate(f.createdAt)}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-ink-2">{f.preview}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : d?.feedback ? <EmptyState title="No feedback yet" /> : <ErrorState error={overview.error ?? new Error('Unavailable')} onRetry={overview.reload} />}
        </AnalyticsCard>

        <AnalyticsCard className="lg:col-span-5" title="Quick actions">
          <div className="grid grid-cols-2 gap-2">
            {[
              { href: '/admin/campaigns', label: 'Create campaign', icon: Megaphone },
              { href: '/admin/email', label: 'Send email', icon: Mail },
              { href: '/admin/reciters', label: 'Sync reciters', icon: Mic2 },
              { href: '/admin/messages', label: 'Publish motivation', icon: Sparkles },
              { href: '/admin/site-settings', label: 'Manage website', icon: Globe },
              { href: '/admin/feedback', label: 'Review feedback', icon: MessageSquare },
            ].map((a) => (
              <Link key={a.label} href={a.href} className="flex items-center gap-2.5 rounded-lg border border-line px-3 py-2.5 text-sm font-medium text-ink-2 transition-colors hover:border-line-strong hover:bg-[rgb(var(--ad-green-soft))]">
                <a.icon className="h-4 w-4 text-brand" aria-hidden /> {a.label}
              </Link>
            ))}
          </div>
          <p className="mt-3 text-xs text-ink-faint">Push notifications have no backend yet, so no action is offered.</p>
        </AnalyticsCard>
      </div>

      {/* Content sync + health */}
      <div className="grid gap-4 lg:grid-cols-12">
        <AnalyticsCard className="lg:col-span-7" title="Quran content synchronization" description="Reciters and audio from Quran Foundation" refreshing={sync.loading && !!sync.data} action={<Link href="/admin/reciters" className="text-xs font-medium text-brand hover:underline">Manage</Link>}>
          {sync.loading && !sync.data ? <SkeletonRows rows={4} /> : sync.error && !sync.data ? <ErrorState error={sync.error} onRetry={sync.reload} /> : sync.data ? (
            <>
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <Stat label="Reciters" value={sync.data.reciters.total} hint={`${sync.data.reciters.active} active`} />
                <Stat label="Synchronized" value={sync.data.reciters.synced} hint={`of ${sync.data.reciters.total}`} />
                <Stat label="Chapter audio files" value={sync.data.audio.chapterFiles} />
                <Stat label="Ayah audio files" value={sync.data.audio.ayahFiles} />
                <Stat label="Translations" value={sync.data.translations} />
                <Stat label="Failed jobs" value={sync.data.failedJobs} />
              </dl>
              <p className="mt-3 text-xs text-ink-3">
                Last sync: {sync.data.lastSync ? <>{formatAdminDate(sync.data.lastSync.at)} · <span className="capitalize">{sync.data.lastSync.status}</span></> : 'never run'}
              </p>
              {sync.data.recent.length > 0 && (
                <ul className="mt-2 divide-y divide-line-subtle text-xs">
                  {sync.data.recent.map((r) => (
                    <li key={r.id} className="flex items-center justify-between gap-2 py-1.5">
                      <span className="text-ink-2">{r.mode.replace('_', ' ')} · {r.triggeredBy}</span>
                      <span className="flex items-center gap-2 text-ink-3">{formatAdminDate(r.startedAt)}<StatusIndicator state={r.status === 'success' ? 'healthy' : r.status === 'failed' ? 'offline' : r.status === 'running' ? 'unknown' : 'degraded'} label={r.status} /></span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 text-xs text-ink-faint">{sync.data.storageNote} Quran text is never modified by this sync; only reciter and audio metadata.</p>
            </>
          ) : null}
        </AnalyticsCard>

        <AnalyticsCard className="lg:col-span-5" title="System health" refreshing={health.loading && !!health.data} updatedAt={health.updatedAt}>
          {health.loading && !health.data ? <SkeletonRows rows={6} /> : health.error && !health.data ? <ErrorState error={health.error} onRetry={health.reload} /> : health.data ? (
            <ul className="divide-y divide-line-subtle">
              {health.data.checks.map((c) => (
                <li key={c.key} className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="text-sm text-ink">{c.label}</p>
                    {c.detail ? <p className="truncate text-xs text-ink-3" title={c.detail}>{c.detail}</p> : null}
                  </div>
                  <div className="shrink-0 text-right">
                    <StatusIndicator state={c.state} />
                    {c.latencyMs !== undefined ? <p className="text-[11px] tabular-nums text-ink-faint">{c.latencyMs} ms</p> : null}
                  </div>
                </li>
              ))}
              <li className="pt-2 text-[11px] text-ink-faint">Checked {new Date(health.data.checkedAt).toLocaleTimeString()} · public website, background workers, storage and push are not probed.</li>
            </ul>
          ) : null}
        </AnalyticsCard>
      </div>

      <SearchVisibility />
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div>
      <dt className="text-xs text-ink-3">{label}</dt>
      <dd className="mt-0.5 text-xl font-semibold tabular-nums text-ink">{formatAdminNumber(value)}</dd>
      {hint ? <p className="text-[11px] text-ink-faint">{hint}</p> : null}
    </div>
  );
}

function KpiGrid({ d }: { d: AdminDashboardOverview }) {
  const k = d.kpi!;
  const s = d.series;
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard title="Registered users" icon={Users} tooltip="Total accounts. Change = new sign-ups vs the previous equivalent period." value={formatAdminNumber(k.users.total)} current={k.users.current} previous={k.users.previous} spark={s?.newUsers.map((p) => p.value)} href="/admin/email" />
      <MetricCard title="Active users" icon={Activity} tooltip="Signed-in users who read or practiced Hifz in the period." value={formatAdminNumber(k.active.current)} current={k.active.current} previous={k.active.previous} spark={s?.activeUsers.map((p) => p.value)} />
      <MetricCard title="Reading sessions" icon={BookOpen} tooltip="Ayah-read events from signed-in users." value={formatAdminNumber(k.reading.current)} current={k.reading.current} previous={k.reading.previous} spark={s?.reading.map((p) => p.value)} />
      <MetricCard title="Listening hours" icon={Headphones} tooltip="Audio playback is not instrumented in the backend." unavailable="Audio playback events are not recorded yet." />
      <MetricCard title="Hifz learners" icon={Brain} tooltip="Distinct users with at least one Hifz attempt." value={formatAdminNumber(k.hifzLearners.current)} current={k.hifzLearners.current} previous={k.hifzLearners.previous} />
      <MetricCard title="Correct Hifz attempts" icon={CheckCircle2} tooltip="Hifz attempts marked correct. Full 'completed sessions' are not a stored concept." value={formatAdminNumber(k.hifzCorrect.current)} current={k.hifzCorrect.current} previous={k.hifzCorrect.previous} spark={s?.hifz.map((p) => p.value)} />
      <MetricCard title="Feedback" icon={MessageSquare} tooltip="Feedback submissions in the period." value={formatAdminNumber(k.feedback.current)} current={k.feedback.current} previous={k.feedback.previous} href="/admin/feedback" />
      <MetricCard title="Donations" icon={HeartHandshake} tooltip="No donations ledger exists in the database." unavailable="Donation totals are not stored locally." />
    </div>
  );
}

/** Real, client-side probes of public SEO files. Search metrics need Search Console credentials. */
function SearchVisibility() {
  const probe = useSection(async (signal) => {
    const check = async (path: string) => {
      const t = performance.now();
      try {
        const r = await fetch(path, { signal, cache: 'no-store' });
        const text = r.ok ? await r.text() : '';
        return { ok: r.ok, status: r.status, ms: Math.round(performance.now() - t), text };
      } catch {
        return { ok: false, status: 0, ms: 0, text: '' };
      }
    };
    const [sitemap, robots, llms] = await Promise.all([check('/sitemap.xml'), check('/robots.txt'), check('/llms.txt')]);
    const urls = (sitemap.text.match(/<loc>/g) ?? []).length;
    const aiBots = ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'OAI-SearchBot'].filter((b) => robots.text.includes(b));
    return { sitemap, robots, llms, urls, aiBots, hasSitemapRef: /sitemap:/i.test(robots.text) };
  });
  const p = probe.data;
  const row = (label: string, state: HealthState, detail: string) => (
    <li key={label} className="flex items-center justify-between gap-3 py-2 text-sm">
      <span className="text-ink">{label}</span>
      <span className="flex items-center gap-3 text-xs text-ink-3">{detail}<StatusIndicator state={state} /></span>
    </li>
  );
  return (
    <AnalyticsCard title="Search visibility (SEO · AEO · AGO)" description="Live checks of public files. Rankings and AI citations cannot be measured directly." action={<BarChart3 className="h-4 w-4 text-ink-faint" aria-hidden />}>
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          {probe.loading && !p ? <SkeletonRows rows={4} /> : p ? (
            <ul className="divide-y divide-line-subtle">
              {row('sitemap.xml', p.sitemap.ok ? 'healthy' : 'offline', p.sitemap.ok ? `${p.urls} URLs` : `HTTP ${p.sitemap.status || 'error'}`)}
              {row('robots.txt', p.robots.ok ? (p.hasSitemapRef ? 'healthy' : 'degraded') : 'offline', p.robots.ok ? (p.hasSitemapRef ? 'references sitemap' : 'no Sitemap: line') : `HTTP ${p.robots.status || 'error'}`)}
              {row('AI crawler rules', p.aiBots.length ? 'healthy' : 'unknown', p.aiBots.length ? p.aiBots.join(', ') : 'none declared explicitly')}
              {row('llms.txt', p.llms.ok ? 'healthy' : 'unknown', p.llms.ok ? 'present' : 'not published')}
            </ul>
          ) : <ErrorState error={probe.error} onRetry={probe.reload} />}
        </div>
        <NotConfigured title="Search Console not connected" description="Indexed pages, impressions, clicks, Core Web Vitals and canonical or structured-data issues require a Google Search Console integration with valid credentials. See docs/SEO_INSTRUCTIONS.md." />
      </div>
    </AnalyticsCard>
  );
}

