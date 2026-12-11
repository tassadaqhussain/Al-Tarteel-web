'use client';

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { fmt } from '@/lib/i18n/format';
import { localizeHref } from '@/lib/i18n/localize-href';
import { planText } from '@/lib/i18n/ui/plan-text';
import {
  SORT_IDS,
  STATUS_IDS,
  availableCategories,
  availableDurations,
  hasListingFilters,
  parsePlanQuery,
  planQueryString,
  runPlanQuery,
  type PlanQuery,
} from '@/lib/learning/catalog';
import { LEARNING_PLANS } from '@/lib/learning-plans';
import { journeyFontVars } from '@/components/journey/fonts';
import { cn } from '@/lib/utils';
import { categoryLabel, durationLabel, sortLabel, statusLabel } from './labels';
import { LearningPlanCard } from './LearningPlanCard';
import { useLearningProgress } from './useLearningProgress';

const BASE = '/learning-plans';

/** Radio-style pills used inside the mobile sheet. */
function PillGroup<T extends string>({
  legend,
  value,
  options,
  onChange,
}: {
  legend: string;
  value: T | null;
  options: { id: T | null; label: string }[];
  onChange: (id: T | null) => void;
}) {
  return (
    <fieldset className="border-0 p-0">
      <legend className="ql-ui mb-2 text-sm font-semibold text-ink">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button key={o.id ?? 'any'} type="button" className="ql-chip" aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Listing: search, categories, sort and filters, results grid and pagination.
 * Every control writes to the URL query string, so the state survives reloads,
 * back navigation and sharing, and each page of results is a real link.
 */
export function LearningPlansBrowser() {
  const ui = useUi();
  const lp = ui.learningPlans;
  const locale = useAppLocale();
  const router = useRouter();
  const params = useSearchParams();
  const progress = useLearningProgress();
  const [pending, startTransition] = useTransition();
  const [sheet, setSheet] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  const query = useMemo(() => parsePlanQuery(params), [params]);
  const [text, setText] = useState(query.q);

  const categories = useMemo(() => availableCategories(), []);
  const durations = useMemo(() => availableDurations(), []);

  const hrefFor = useCallback((q: PlanQuery) => localizeHref(locale, `${BASE}${planQueryString(q)}`), [locale]);

  const go = useCallback(
    (patch: Partial<PlanQuery>, mode: 'push' | 'replace' = 'push') => {
      const next: PlanQuery = { ...query, page: 1, ...patch };
      const href = hrefFor(next);
      startTransition(() => (mode === 'push' ? router.push(href, { scroll: false }) : router.replace(href, { scroll: false })));
    },
    [query, hrefFor, router],
  );

  // Debounced search. Typing replaces the history entry so Back does not step through keystrokes.
  useEffect(() => {
    if (text.trim() === query.q) return;
    const id = window.setTimeout(() => go({ q: text.trim().slice(0, 80) }, 'replace'), 300);
    return () => window.clearTimeout(id);
  }, [text, query.q, go]);
  // Follow the URL when it changes elsewhere (Back, links, clear filters).
  useEffect(() => setText(query.q), [query.q]);

  const collator = useMemo(() => new Intl.Collator(locale, { sensitivity: 'base' }), [locale]);
  const result = useMemo(
    () =>
      runPlanQuery(LEARNING_PLANS, query, {
        titleOf: (plan) => planText(ui, plan),
        statusOf: progress.mounted ? (plan) => progress.of(plan).status : undefined,
        collator,
      }),
    [query, ui, progress, collator],
  );

  const filtered = hasListingFilters(query);
  const countText = result.total === 1 ? lp.resultsOne : fmt(lp.results, { n: result.total });
  const activeCount = [query.dur, query.status, query.sort !== 'recommended'].filter(Boolean).length;

  const changePage = (page: number) => {
    go({ page }, 'push');
    resultsRef.current?.scrollIntoView({ block: 'start' });
  };

  return (
    <div className="ql-shell pt-5">
      {/* Search + sort/filters */}
      <div className="flex items-center gap-2 md:gap-3">
        <form role="search" onSubmit={(e) => e.preventDefault()} className="relative min-w-0 flex-1">
          <label htmlFor="plan-search" className="sr-only">
            {lp.search}
          </label>
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
          <input
            id="plan-search"
            type="search"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            value={text}
            maxLength={80}
            onChange={(e) => setText(e.target.value)}
            placeholder={lp.search}
            className="ql-field ql-ui h-12 w-full ps-10 pe-11 [&::-webkit-search-cancel-button]:hidden"
          />
          {text && (
            <button
              type="button"
              aria-label={lp.clearSearch}
              onClick={() => {
                setText('');
                go({ q: '' }, 'replace');
              }}
              className="absolute end-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-ink-3 hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          )}
        </form>

        {/* Desktop controls */}
        <div className="hidden items-center gap-2 md:flex">
          <label className="sr-only" htmlFor="plan-duration">{lp.durationFilter}</label>
          <select id="plan-duration" className="ql-field ql-ui" value={query.dur ?? ''} onChange={(e) => go({ dur: (e.target.value || null) as PlanQuery['dur'] })}>
            <option value="">{lp.durationFilter}: {lp.anyDuration}</option>
            {durations.map((d) => (
              <option key={d.id} value={d.id}>{durationLabel(lp, d.id)}</option>
            ))}
          </select>
          <label className="sr-only" htmlFor="plan-status">{lp.progressFilter}</label>
          <select id="plan-status" className="ql-field ql-ui" value={query.status ?? ''} onChange={(e) => go({ status: (e.target.value || null) as PlanQuery['status'] })}>
            <option value="">{lp.progressFilter}: {lp.progressAll}</option>
            {STATUS_IDS.map((s) => (
              <option key={s} value={s}>{statusLabel(lp, s)}</option>
            ))}
          </select>
          <label className="sr-only" htmlFor="plan-sort">{lp.sort}</label>
          <select id="plan-sort" className="ql-field ql-ui" value={query.sort} onChange={(e) => go({ sort: e.target.value as PlanQuery['sort'] })}>
            {SORT_IDS.map((s) => (
              <option key={s} value={s}>{lp.sort}: {sortLabel(lp, s)}</option>
            ))}
          </select>
        </div>

        {/* Mobile: one button, bottom sheet */}
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => setSheet(true)}
          className="ql-field ql-ui inline-flex h-12 shrink-0 items-center justify-center gap-2 px-3 font-medium md:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden />
          <span className="hidden min-[420px]:inline">{lp.filters}</span>
          <span className="sr-only min-[420px]:hidden">{lp.filters}</span>
          {activeCount > 0 && <span className="rounded-full bg-[rgb(var(--qr-active))] px-2 text-xs font-semibold">{activeCount}</span>}
        </button>
      </div>

      {/* Category chips */}
      <nav aria-label={lp.categories} className="-mx-4 mt-3 px-4 sm:-mx-6 sm:px-6 xl:mx-0 xl:px-0">
        <ul className="ql-scroll pb-1">
          <li>
            <button type="button" className="ql-chip ql-ui" aria-pressed={query.cat === null} onClick={() => go({ cat: null })}>
              {lp.allPlans}
            </button>
          </li>
          {categories.map((id) => (
            <li key={id}>
              <button type="button" className="ql-chip ql-ui" aria-pressed={query.cat === id} onClick={() => go({ cat: query.cat === id ? null : id })}>
                {categoryLabel(lp, id)}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Results */}
      <div ref={resultsRef} className="qc-anchor mt-5 flex flex-wrap items-center justify-between gap-2" aria-live="polite">
        <h2 className="ql-ui text-sm font-semibold text-ink-2">
          {countText}
          {result.pages > 1 && <span className="font-normal text-ink-3"> · {fmt(lp.pageOf, { page: result.page, total: result.pages })}</span>}
        </h2>
        {filtered && (
          <Link href={BASE} className="ql-ui inline-flex min-h-11 items-center text-sm font-semibold text-[var(--accent)] hover:underline">
            {lp.clearFilters}
          </Link>
        )}
      </div>

      {result.items.length === 0 ? (
        <div className="ql-card mt-3 flex flex-col items-center gap-2 px-6 py-12 text-center">
          <p className="ql-title font-serif text-lg font-bold text-[rgb(var(--qp-heading))]">{lp.noResults}</p>
          <p className="ql-body text-sm text-ink-3">{lp.noResultsHint}</p>
          <Link href={BASE} className="ql-ui mt-2 inline-flex min-h-11 items-center rounded-lg border border-line px-4 text-sm font-semibold hover:border-[rgb(var(--qr-gold))]">
            {lp.clearFilters}
          </Link>
        </div>
      ) : (
        <ul className={cn('mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6', pending && 'opacity-70 transition-opacity')}>
          {result.items.map((plan, i) => (
            <li key={plan.slug} className="min-w-0">
              <LearningPlanCard plan={plan} priority={i < 3 && result.page === 1} />
            </li>
          ))}
        </ul>
      )}

      {/* Pagination: real links, so every page is crawlable */}
      {result.pages > 1 && (
        <nav aria-label={lp.pagination} className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <PageLink disabled={result.page <= 1} href={hrefFor({ ...query, page: result.page - 1 })} onNavigate={() => changePage(result.page - 1)} label={lp.previous} rel="prev">
            <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
            <span className="hidden sm:inline">{lp.previous}</span>
          </PageLink>
          {Array.from({ length: result.pages }, (_, i) => i + 1).map((n) => (
            <PageLink
              key={n}
              current={n === result.page}
              href={hrefFor({ ...query, page: n })}
              onNavigate={() => changePage(n)}
              label={fmt(lp.pageN, { n })}
            >
              {n}
            </PageLink>
          ))}
          <PageLink disabled={result.page >= result.pages} href={hrefFor({ ...query, page: result.page + 1 })} onNavigate={() => changePage(result.page + 1)} label={lp.next} rel="next">
            <span className="hidden sm:inline">{lp.next}</span>
            <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
          </PageLink>
        </nav>
      )}

      <Sheet open={sheet} onOpenChange={setSheet}>
        <SheetContent
          side="bottom"
          className={cn('qp-journey qp-collection qp-learning max-h-[88dvh] overflow-y-auto rounded-t-2xl px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-5', journeyFontVars)}
        >
          <SheetTitle className="font-serif text-lg font-bold text-ink">{lp.filters}</SheetTitle>
          <SheetDescription className="sr-only">{lp.filters}</SheetDescription>
          <div className="mt-4 space-y-5">
            <PillGroup
              legend={lp.sort}
              value={query.sort}
              options={SORT_IDS.map((s) => ({ id: s, label: sortLabel(lp, s) }))}
              onChange={(id) => go({ sort: id ?? 'recommended' })}
            />
            <PillGroup
              legend={lp.durationFilter}
              value={query.dur}
              options={[{ id: null, label: lp.anyDuration }, ...durations.map((d) => ({ id: d.id, label: durationLabel(lp, d.id) }))]}
              onChange={(id) => go({ dur: id })}
            />
            <PillGroup
              legend={lp.progressFilter}
              value={query.status}
              options={[{ id: null, label: lp.progressAll }, ...STATUS_IDS.map((s) => ({ id: s, label: statusLabel(lp, s) }))]}
              onChange={(id) => go({ status: id })}
            />
          </div>
          <div className="mt-6 flex gap-2">
            <Link href={BASE} onClick={() => setSheet(false)} className="ql-ui inline-flex min-h-12 flex-1 items-center justify-center rounded-lg border border-line text-sm font-semibold">
              {lp.clearFilters}
            </Link>
            <button type="button" onClick={() => setSheet(false)} className="ql-ui min-h-12 flex-1 rounded-lg bg-[#06483D] text-sm font-semibold text-[#FAF7F1] dark:bg-[rgb(var(--qr-active))] dark:text-[rgb(var(--c-ink))]">
              {lp.showResults} ({result.total})
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function PageLink({
  href,
  label,
  current,
  disabled,
  rel,
  onNavigate,
  children,
}: {
  href: string;
  label: string;
  current?: boolean;
  disabled?: boolean;
  rel?: 'prev' | 'next';
  onNavigate: () => void;
  children: React.ReactNode;
}) {
  const cls = cn(
    'ql-ui inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg border px-3 text-sm font-medium',
    current ? 'border-[#06483D] bg-[#06483D] text-[#FAF7F1] dark:border-[var(--accent)] dark:bg-[rgb(var(--qr-active))] dark:text-[rgb(var(--c-ink))]' : 'border-line bg-surface text-ink-2 hover:border-[rgb(var(--qr-gold))]',
    disabled && 'pointer-events-none opacity-40',
  );
  if (disabled) {
    return (
      <span className={cls} aria-disabled="true">
        {children}
      </span>
    );
  }
  return (
    <a
      href={href}
      rel={rel}
      aria-label={label}
      aria-current={current ? 'page' : undefined}
      className={cls}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        onNavigate();
      }}
    >
      {children}
    </a>
  );
}
