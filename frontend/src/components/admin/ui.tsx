'use client';

import { Component, useCallback, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowUpRight, Info, RefreshCw, ShieldOff, WifiOff } from 'lucide-react';
import { ApiError } from '@/lib/api';
import { cn } from '@/lib/utils';

/* ── Status ──────────────────────────────────────────────────────────── */

export type HealthState = 'healthy' | 'degraded' | 'offline' | 'unknown';

const STATE_STYLE: Record<HealthState, { dot: string; text: string; label: string }> = {
  healthy: { dot: 'bg-success', text: 'text-success', label: 'Healthy' },
  degraded: { dot: 'bg-warning', text: 'text-warning', label: 'Degraded' },
  offline: { dot: 'bg-danger', text: 'text-danger', label: 'Offline' },
  unknown: { dot: 'bg-ink-faint', text: 'text-ink-3', label: 'Unknown' },
};

export function StatusIndicator({ state, label, className }: { state: HealthState; label?: string; className?: string }) {
  const s = STATE_STYLE[state];
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium', s.text, className)}>
      <span className={cn('h-2 w-2 rounded-full', s.dot)} aria-hidden />
      {label ?? s.label}
    </span>
  );
}

/* ── Skeletons ───────────────────────────────────────────────────────── */

export function SkeletonBlock({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-md bg-surface-3', className)} />;
}

export function SkeletonCard({ className, lines = 3 }: { className?: string; lines?: number }) {
  return (
    <div className={cn('rounded-xl border border-line bg-surface p-4', className)} aria-busy="true" aria-label="Loading">
      <SkeletonBlock className="h-3 w-24" />
      <SkeletonBlock className="mt-3 h-7 w-20" />
      {Array.from({ length: Math.max(0, lines - 2) }).map((_, i) => (
        <SkeletonBlock key={i} className="mt-3 h-3 w-full" />
      ))}
    </div>
  );
}

export function SkeletonRows({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonBlock key={i} className="h-8 w-full" />
      ))}
    </div>
  );
}

/* ── States ──────────────────────────────────────────────────────────── */

export function EmptyState({ title, description, className }: { title: string; description?: string; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-4 py-10 text-center', className)}>
      <Info className="mb-2 h-5 w-5 text-ink-faint" aria-hidden />
      <p className="text-sm font-medium text-ink">{title}</p>
      {description ? <p className="mt-1 max-w-xs text-xs text-ink-3">{description}</p> : null}
    </div>
  );
}

export function ErrorState({ error, onRetry, className }: { error: unknown; onRetry?: () => void; className?: string }) {
  const status = error instanceof ApiError ? error.status : undefined;
  const forbidden = status === 401 || status === 403;
  const network = !(error instanceof ApiError);
  const Icon = forbidden ? ShieldOff : network ? WifiOff : AlertTriangle;
  const title = forbidden ? 'Permission denied' : network ? 'Network problem' : 'Could not load this section';
  const detail = forbidden
    ? 'Your account is not authorized to view this data.'
    : network
      ? 'The server could not be reached. Check your connection and retry.'
      : error instanceof Error
        ? error.message
        : 'Unexpected error.';
  return (
    <div role="alert" className={cn('flex flex-col items-center justify-center px-4 py-10 text-center', className)}>
      <Icon className="mb-2 h-5 w-5 text-danger" aria-hidden />
      <p className="text-sm font-medium text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-xs text-ink-3">{detail}</p>
      {onRetry && !forbidden ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-xs font-medium text-ink-2 hover:bg-surface-3"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden /> Retry
        </button>
      ) : null}
    </div>
  );
}

export function NotConfigured({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-8 text-center">
      <Info className="mb-2 h-5 w-5 text-ink-faint" aria-hidden />
      <p className="text-sm font-medium text-ink">{title}</p>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-3">{description}</p>
    </div>
  );
}

/** Catches render errors so one broken widget never blanks the page. */
export class SectionBoundary extends Component<{ children: ReactNode; label?: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: Error, info: ErrorInfo) {
    console.error('Admin section crashed', this.props.label, err, info.componentStack);
  }
  render() {
    if (this.state.failed) {
      return (
        <ErrorState error={new Error('This section failed to render.')} onRetry={() => this.setState({ failed: false })} />
      );
    }
    return this.props.children;
  }
}

/* ── Data hook: per-section fetch with cancel, stale data and retry ──── */

export function useSection<T>(fetcher: (signal: AbortSignal) => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [tick, setTick] = useState(0);
  const ref = useRef(fetcher);
  ref.current = fetcher;

  useEffect(() => {
    const ctl = new AbortController();
    setLoading(true);
    ref
      .current(ctl.signal)
      .then((d) => {
        if (ctl.signal.aborted) return;
        setData(d);
        setError(null);
        setUpdatedAt(new Date());
      })
      .catch((e) => {
        if (ctl.signal.aborted) return;
        setError(e); // keep previous data so the last good value stays visible
      })
      .finally(() => {
        if (!ctl.signal.aborted) setLoading(false);
      });
    return () => ctl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, ...deps]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, error, loading, updatedAt, reload };
}

/* ── Cards ───────────────────────────────────────────────────────────── */

export function AnalyticsCard({
  title,
  description,
  action,
  children,
  className,
  refreshing,
  updatedAt,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  refreshing?: boolean;
  updatedAt?: Date | null;
}) {
  return (
    <section className={cn('rounded-xl border border-line bg-surface', className)} aria-label={title}>
      <header className="flex items-start justify-between gap-3 border-b border-line-subtle px-4 py-3">
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
          {description ? <p className="mt-0.5 text-xs text-ink-3">{description}</p> : null}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {refreshing ? <RefreshCw className="h-3.5 w-3.5 animate-spin text-ink-faint" aria-label="Refreshing" /> : null}
          {updatedAt ? (
            <span className="hidden text-[11px] text-ink-faint sm:inline">
              {updatedAt.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
            </span>
          ) : null}
          {action}
        </div>
      </header>
      <div className="p-4">{children}</div>
    </section>
  );
}

export function Delta({ current, previous }: { current: number; previous: number }) {
  if (previous === 0 && current === 0) return <span className="text-xs text-ink-faint">No change</span>;
  if (previous === 0) return <span className="text-xs text-ink-3">New · no prior data</span>;
  const pct = ((current - previous) / previous) * 100;
  const up = pct >= 0;
  return (
    <span className={cn('text-xs font-medium tabular-nums', up ? 'text-success' : 'text-danger')}>
      {up ? '▲' : '▼'} {Math.abs(pct).toFixed(1)}%
      <span className="ml-1 font-normal text-ink-3">vs previous</span>
    </span>
  );
}

export function MetricCard({
  title,
  value,
  icon: Icon,
  tooltip,
  href,
  current,
  previous,
  spark,
  unavailable,
}: {
  title: string;
  value?: string;
  icon: React.ComponentType<{ className?: string }>;
  tooltip: string;
  href?: string;
  current?: number;
  previous?: number;
  spark?: number[];
  unavailable?: string;
}) {
  const body = (
    <>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium text-ink-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[rgb(var(--ad-green-soft))] text-brand">
            <Icon className="h-4 w-4" aria-hidden />
          </span>
          <span title={tooltip}>{title}</span>
        </div>
        {href ? <ArrowUpRight className="h-3.5 w-3.5 text-ink-faint" aria-hidden /> : null}
      </div>
      {unavailable ? (
        <>
          <p className="mt-3 text-sm font-medium text-ink-3">Not tracked</p>
          <p className="mt-1 text-xs leading-snug text-ink-faint">{unavailable}</p>
        </>
      ) : (
        <div className="mt-3 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[28px] font-semibold leading-none tabular-nums text-ink">{value}</p>
            <div className="mt-2">
              {current !== undefined && previous !== undefined ? <Delta current={current} previous={previous} /> : null}
            </div>
          </div>
          {spark && spark.some((v) => v > 0) ? <Sparkline values={spark} className="h-9 w-24 shrink-0" /> : null}
        </div>
      )}
    </>
  );
  const cls =
    'block rounded-xl border border-line bg-surface p-4 transition-colors focus-visible:ring-2 focus-visible:ring-brand';
  return href ? (
    <Link href={href} className={cn(cls, 'hover:border-line-strong')}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

/* ── Charts (dependency-free SVG) ────────────────────────────────────── */

export function Sparkline({ values, className }: { values: number[]; className?: string }) {
  const max = Math.max(...values, 1);
  const w = 100;
  const h = 32;
  const pts = values.map((v, i) => `${(i / Math.max(values.length - 1, 1)) * w},${h - 2 - (v / max) * (h - 4)}`);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={className} aria-hidden>
      <polyline points={pts.join(' ')} fill="none" stroke="rgb(var(--c-accent))" strokeWidth="1.8" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

export type ChartSeries = { key: string; label: string; color: string; points: { day: string; value: number }[] };

export function LineChart({ series, height = 240 }: { series: ChartSeries[]; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const shown = series.filter((s) => !hidden.has(s.key));
  const n = series[0]?.points.length ?? 0;
  const max = Math.max(1, ...shown.flatMap((s) => s.points.map((p) => p.value)));
  const W = 800;
  const padL = 36;
  const padB = 22;
  const H = height;
  const x = (i: number) => padL + (i / Math.max(n - 1, 1)) * (W - padL - 8);
  const y = (v: number) => 8 + (1 - v / max) * (H - padB - 8);
  const ticks = [0, 0.5, 1].map((t) => Math.round(max * t));
  const fmt = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' });

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1" role="group" aria-label="Chart series">
        {series.map((s) => (
          <button
            key={s.key}
            type="button"
            aria-pressed={!hidden.has(s.key)}
            onClick={() =>
              setHidden((prev) => {
                const next = new Set(prev);
                if (next.has(s.key)) next.delete(s.key);
                else next.add(s.key);
                return next;
              })
            }
            className={cn('inline-flex items-center gap-1.5 text-xs text-ink-2', hidden.has(s.key) && 'opacity-40')}
          >
            <span className="h-2 w-2 rounded-full" style={{ background: s.color }} aria-hidden />
            {s.label}
          </button>
        ))}
      </div>
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full"
          role="img"
          aria-label={`Line chart of ${series.map((s) => s.label).join(', ')} over ${n} days`}
          onMouseLeave={() => setHover(null)}
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const rel = ((e.clientX - r.left) / r.width) * W;
            setHover(Math.max(0, Math.min(n - 1, Math.round(((rel - padL) / (W - padL - 8)) * (n - 1)))));
          }}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={padL} x2={W - 8} y1={y(t)} y2={y(t)} stroke="rgb(var(--c-line))" strokeDasharray="3 3" />
              <text x={padL - 6} y={y(t) + 3} textAnchor="end" fontSize="10" fill="rgb(var(--c-ink-3))">
                {t.toLocaleString()}
              </text>
            </g>
          ))}
          {[0, Math.floor((n - 1) / 2), n - 1].filter((i, idx, a) => n > 0 && a.indexOf(i) === idx).map((i) => (
            <text key={i} x={x(i)} y={H - 6} textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'} fontSize="10" fill="rgb(var(--c-ink-3))">
              {series[0]?.points[i] ? fmt(series[0].points[i].day) : ''}
            </text>
          ))}
          {shown.map((s) => (
            <polyline
              key={s.key}
              points={s.points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')}
              fill="none"
              stroke={s.color}
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}
          {hover !== null ? (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={8} y2={H - padB} stroke="rgb(var(--c-line-strong))" />
              {shown.map((s) => (
                <circle key={s.key} cx={x(hover)} cy={y(s.points[hover]?.value ?? 0)} r="3.5" fill={s.color} />
              ))}
            </g>
          ) : null}
        </svg>
        {hover !== null && series[0]?.points[hover] ? (
          <div
            className="pointer-events-none absolute top-2 rounded-lg border border-line bg-surface px-2.5 py-2 text-xs shadow-sm"
            style={{ left: `${Math.min(75, Math.max(2, (x(hover) / W) * 100))}%` }}
          >
            <p className="mb-1 font-medium text-ink">{fmt(series[0].points[hover].day)}</p>
            {shown.map((s) => (
              <p key={s.key} className="flex items-center gap-1.5 text-ink-2">
                <span className="h-2 w-2 rounded-full" style={{ background: s.color }} aria-hidden />
                {s.label}: <span className="font-medium tabular-nums">{(s.points[hover]?.value ?? 0).toLocaleString()}</span>
              </p>
            ))}
          </div>
        ) : null}
      </div>
      {/* Accessible data table equivalent */}
      <details className="mt-2 text-xs text-ink-3">
        <summary className="cursor-pointer">View chart data as table</summary>
        <div className="mt-2 max-h-48 overflow-auto">
          <table className="w-full text-left">
            <thead>
              <tr>
                <th className="py-1 pr-3 font-medium">Date</th>
                {series.map((s) => (
                  <th key={s.key} className="py-1 pr-3 font-medium">{s.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {series[0]?.points.map((p, i) => (
                <tr key={p.day} className="border-t border-line-subtle">
                  <td className="py-1 pr-3">{p.day}</td>
                  {series.map((s) => (
                    <td key={s.key} className="py-1 pr-3 tabular-nums">{s.points[i]?.value ?? 0}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

export function Donut({ items }: { items: { label: string; value: number; color: string }[] }) {
  const total = items.reduce((a, b) => a + b.value, 0);
  const r = 42;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
      <div className="relative h-32 w-32 shrink-0">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" role="img" aria-label="Feature usage distribution">
          <circle cx="50" cy="50" r={r} fill="none" stroke="rgb(var(--c-surface-3))" strokeWidth="12" />
          {items.map((it) => {
            const len = (it.value / total) * c;
            const el = (
              <circle key={it.label} cx="50" cy="50" r={r} fill="none" stroke={it.color} strokeWidth="12" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} />
            );
            offset += len;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-semibold tabular-nums text-ink">{total.toLocaleString()}</span>
          <span className="text-[10px] uppercase tracking-wide text-ink-3">events</span>
        </div>
      </div>
      <ul className="w-full space-y-2">
        {items.map((it) => (
          <li key={it.label} className="flex items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-2 text-ink-2">
              <span className="h-2 w-2 rounded-full" style={{ background: it.color }} aria-hidden />
              {it.label}
            </span>
            <span className="tabular-nums text-ink">
              {it.value.toLocaleString()} <span className="text-ink-3">· {Math.round((it.value / total) * 100)}%</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
