'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { AlertTriangle, ChevronDown, Download, Plus, Printer, RotateCcw, Trash2 } from 'lucide-react';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';
import { fmt } from '@/lib/i18n/format';
import {
  NISAB_STANDARDS,
  calculateZakat,
  emptyMetalRow,
  emptyZakatInput,
  pureGrams,
  type MetalRow,
  type ZakatInput,
  type ZakatIssueCode,
  type ZakatResult,
} from '@/lib/tools/zakat';
import { CURRENCIES, downloadText, formatDate, formatMoney, formatNumber } from '@/lib/tools/format';
import { useLocalDraft, useToolHistory } from '@/lib/tools/storage';
import { guessCurrency, useLiveQuote } from '@/lib/tools/live-prices';
import { cn } from '@/lib/utils';
import { NumberField } from './NumberField';
import { ToolDialog } from './ToolDialog';
import { ToolErrorBoundary } from './ToolErrorBoundary';
import { ToolHistory } from './ToolHistory';
import { ToolSkeleton } from './ToolSkeleton';
import { VerseRef } from './VerseRef';

interface ZakatState {
  input: ZakatInput;
  /** ISO timestamp of when the person last typed a metal price. */
  pricesUpdatedAt: string | null;
  /** Where the current gold/silver prices came from. */
  priceSource: 'manual' | 'live';
}

const SECTION_IDS = ['cash', 'metals', 'business', 'investments', 'receivables', 'other', 'liabilities'] as const;
type SectionId = (typeof SECTION_IDS)[number];

export function ZakatCalculator() {
  const ui = useUi();
  const t = ui.tools.zakat;
  const c = ui.tools.common;
  return (
    <ToolErrorBoundary title={c.errorTitle} body={c.errorBody} reload={c.reload}>
      <ZakatInner t={t} c={c} />
    </ToolErrorBoundary>
  );
}

function ZakatInner({ t, c }: { t: ReturnType<typeof useUi>['tools']['zakat']; c: ReturnType<typeof useUi>['tools']['common'] }) {
  const locale = useAppLocale();
  const draft = useLocalDraft<ZakatState>('qp-tools-zakat-v1', { input: emptyZakatInput('USD'), pricesUpdatedAt: null, priceSource: 'manual' });
  const history = useToolHistory('zakat');
  const { input, pricesUpdatedAt, priceSource } = draft.value;
  const [open, setOpen] = useState<Set<SectionId>>(new Set(['cash']));
  const [sheet, setSheet] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const result = useMemo(() => calculateZakat(input), [input]);
  const money = (n: number) => formatMoney(locale, input.currency, n);

  const update = (fn: (d: ZakatInput) => void, priceChanged = false) =>
    draft.setValue((s) => {
      const next = structuredClone(s.input);
      fn(next);
      return {
        input: next,
        pricesUpdatedAt: priceChanged ? new Date().toISOString() : s.pricesUpdatedAt,
        priceSource: priceChanged ? 'manual' : s.priceSource,
      };
    });

  // Prices are per currency: changing currency clears them so an old-currency price is never reused.
  const changeCurrency = (cur: string) => {
    try { window.localStorage.setItem('qp-tools-zakat-currency-chosen', '1'); } catch { /* ignore */ }
    draft.setValue((s) => {
      const next = structuredClone(s.input);
      next.currency = cur;
      next.goldPricePerGram = null;
      next.silverPricePerGram = null;
      return { input: next, pricesUpdatedAt: null, priceSource: 'manual' };
    });
  };

  const live = useLiveQuote(input.currency);
  const applyLive = () => {
    const q = live.quote;
    if (!q) return;
    draft.setValue((s) => {
      const next = structuredClone(s.input);
      next.goldPricePerGram = q.goldPerGram;
      next.silverPricePerGram = q.silverPerGram;
      return { input: next, pricesUpdatedAt: q.quotedAt ?? new Date().toISOString(), priceSource: 'live' };
    });
  };
  // First visit: guess the currency from the browser language (no location lookup).
  useEffect(() => {
    if (!draft.ready || input.currency !== 'USD' || pricesUpdatedAt) return;
    try {
      if (window.localStorage.getItem('qp-tools-zakat-currency-chosen')) return;
    } catch { return; }
    const g = guessCurrency();
    if (g && g !== 'USD') draft.setValue((s) => ({ ...s, input: { ...s.input, currency: g } }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.ready]);
  // Keep live prices fresh; fill empty prices automatically (never overwrite manual entries).
  useEffect(() => {
    if (!draft.ready || !live.quote || live.quote.currency !== input.currency) return;
    const empty = input.goldPricePerGram == null && input.silverPricePerGram == null;
    if (priceSource === 'live' || empty) applyLive();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live.quote, draft.ready, input.currency]);

  const issueMsg = (field: string, only?: ZakatIssueCode[]): string | null => {
    const hit = result.issues.find((i) => i.field === field && (!only || only.includes(i.code)));
    return hit ? t.issues[hit.code] : null;
  };
  const amountErr = (field: string) => issueMsg(field, ['negative', 'tooLarge', 'notNumber']);

  if (!draft.ready) return <ToolSkeleton label={c.loading} />;

  const toggle = (id: SectionId) =>
    setOpen((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const allOpen = open.size === SECTION_IDS.length;

  const subtotals: Record<SectionId, number> = {
    cash: result.sections.cash,
    metals: result.sections.metals,
    business: result.sections.business,
    investments: result.sections.investments,
    receivables: result.sections.receivables,
    other: result.sections.other,
    liabilities: result.totalLiabilities,
  };

  const priceUnavailable = input.goldPricePerGram == null && input.silverPricePerGram == null;

  const money1 = (field: keyof ZakatInput['cash'], label: string) => (
    <NumberField
      key={field}
      label={label}
      value={input.cash[field]}
      onChange={(v) => update((d) => { d.cash[field] = v; })}
      error={amountErr(`cash.${field}`)}
      prefix={input.currency}
    />
  );

  const download = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadText(`zakat-report-${stamp}.txt`, zakatReport({ t, c, locale, input, result, pricesUpdatedAt, priceSource }));
  };
  const reset = () => {
    draft.clear();
    setConfirmReset(false);
    setSheet(false);
  };
  const saveHistory = () => {
    if (result.status === 'incomplete') return;
    history.add({
      title: t.title,
      lines: [
        `${t.netWealth}: ${money(result.netWealth)}`,
        `${t.payable}: ${money(result.zakatDue)} (${statusLabel(t, result.status)})`,
      ],
    });
  };

  const summary = (
    <SummaryBody
      t={t}
      c={c}
      result={result}
      money={money}
      onDownload={download}
      onReset={() => setConfirmReset(true)}
    />
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,13fr)_minmax(0,7fr)] lg:items-start">
      <div className="min-w-0 space-y-6 print:hidden">
        {/* Nisab */}
        <section aria-labelledby="nisab-title" className="qp-parchment p-5 sm:p-6">
          <p className="qp-eyebrow">{t.nisabLead}</p>
          <h2 id="nisab-title" className="mt-1 font-serif text-2xl font-bold text-ink">
            {t.nisabTitle}
          </h2>

          {priceUnavailable ? (
            <div role="status" className="mt-4 flex gap-3 rounded-lg border border-[rgb(var(--c-gold))]/60 bg-surface p-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[rgb(var(--qp-gold-text))]" aria-hidden />
              <div>
                <p className="text-sm font-bold text-ink">{t.pricesUnavailableTitle}</p>
                <p className="mt-0.5 text-xs leading-5 text-ink-2">{t.pricesUnavailableBody}</p>
              </div>
            </div>
          ) : null}

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="zk-currency" className="block text-sm font-semibold text-ink">
                {c.currency}
              </label>
              <select
                id="zk-currency"
                value={input.currency}
                onChange={(e) => changeCurrency(e.target.value)}
                className="mt-1.5 min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-base text-ink"
              >
                {CURRENCIES.map((cur) => (
                  <option key={cur} value={cur}>
                    {cur}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="zk-standard" className="block text-sm font-semibold text-ink">
                {t.standard}
              </label>
              <select
                id="zk-standard"
                value={input.nisabStandard}
                onChange={(e) => update((d) => { d.nisabStandard = e.target.value === 'common' ? 'common' : 'classical'; })}
                className="mt-1.5 min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-base text-ink"
              >
                <option value="classical">{t.standardClassical}</option>
                <option value="common">{t.standardCommon}</option>
              </select>
            </div>
            <div>
              <label htmlFor="zk-method" className="block text-sm font-semibold text-ink">
                {t.method}
              </label>
              <select
                id="zk-method"
                value={input.nisabBasis}
                onChange={(e) => update((d) => { d.nisabBasis = e.target.value === 'gold' ? 'gold' : 'silver'; })}
                aria-describedby="zk-method-hint"
                className="mt-1.5 min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-base text-ink"
              >
                <option value="silver">{t.methodSilver}</option>
                <option value="gold">{t.methodGold}</option>
              </select>
            </div>
            <NumberField
              label={t.goldPrice}
              hint={fmt(t.priceHint, { currency: input.currency })}
              value={input.goldPricePerGram}
              onChange={(v) => update((d) => { d.goldPricePerGram = v; }, true)}
              error={amountErr('goldPricePerGram') ?? issueMsg('goldPricePerGram', ['needsGoldPrice'])}
              prefix={input.currency}
            />
            <NumberField
              label={t.silverPrice}
              hint={fmt(t.priceHint, { currency: input.currency })}
              value={input.silverPricePerGram}
              onChange={(v) => update((d) => { d.silverPricePerGram = v; }, true)}
              error={amountErr('silverPricePerGram') ?? issueMsg('silverPricePerGram', ['needsSilverPrice'])}
              prefix={input.currency}
            />
          </div>
          <div className="mt-3 text-xs leading-5 text-ink-2" aria-live="polite">
            {priceSource === 'live' && live.quote ? (
              <p>
                <a href={live.quote.source.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--accent)] hover:underline">{live.quote.source.name}</a>
                {' · '}{t.liveNote}
                {live.quote.silverDerived ? <span> {t.liveDerived}</span> : null}
                {live.quote.stale ? <span className="font-semibold text-[rgb(var(--qp-gold-text))]"> {t.liveStale}</span> : null}
                <button type="button" onClick={live.refresh} className="ms-2 min-h-11 font-semibold text-[var(--accent)] hover:underline">{t.liveRefresh}</button>
              </p>
            ) : live.status === 'ok' && live.quote ? (
              <button type="button" onClick={applyLive} className="min-h-11 rounded-lg border border-line-strong px-3 font-semibold text-ink hover:bg-surface-3">{t.useLive}</button>
            ) : live.status === 'loading' ? (
              <p>{t.liveLoading}</p>
            ) : live.status === 'error' ? (
              <p>{t.liveFailed}</p>
            ) : live.status === 'unsupported' ? (
              <p>{fmt(t.liveUnsupported, { currency: input.currency })}</p>
            ) : null}
          </div>
          <p id="zk-method-hint" className="mt-2 text-xs leading-5 text-ink-muted">
            {t.methodHint}
          </p>

          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <Fact label={t.nisabSilverLabel} value={result.nisabSilver != null ? money(result.nisabSilver) : t.thresholdUnknown} sub={`${formatNumber(locale, NISAB_STANDARDS[input.nisabStandard].silver)} g`} />
            <Fact label={t.nisabGoldLabel} value={result.nisabGold != null ? money(result.nisabGold) : t.thresholdUnknown} sub={`${formatNumber(locale, NISAB_STANDARDS[input.nisabStandard].gold)} g`} />
            <Fact label={t.priceSource} value={priceSource === 'live' && live.quote ? `${live.quote.source.name} (${t.liveShort})` : t.priceSourceManual} small />
            <Fact
              label={t.lastUpdated}
              value={pricesUpdatedAt ? fmt(priceSource === 'live' ? t.lastUpdatedLive : t.lastUpdatedValue, { date: formatDate(locale, pricesUpdatedAt) }) : t.lastUpdatedNever}
              small
            />
          </dl>

          <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-lg bg-surface p-3">
            <input
              type="checkbox"
              checked={input.hawlComplete}
              onChange={(e) => update((d) => { d.hawlComplete = e.target.checked; })}
              className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--accent)]"
            />
            <span>
              <span className="block text-sm font-semibold text-ink">{t.hawlLabel}</span>
              <span className="mt-0.5 block text-xs leading-5 text-ink-muted">{t.hawlHint}</span>
            </span>
          </label>
          <p className="mt-3 text-sm text-ink-2">
            {t.whoReceives}: <VerseRef refId="9:60">9:60</VerseRef>
          </p>
        </section>

        {/* Asset sections */}
        <section aria-labelledby="wealth-title">
          <div className="mb-3 flex items-end justify-between gap-3">
            <h2 id="wealth-title" className="font-serif text-2xl font-bold text-ink">
              {t.sectionsTitle}
            </h2>
            <button
              type="button"
              onClick={() => setOpen(allOpen ? new Set() : new Set(SECTION_IDS))}
              className="min-h-11 text-sm font-semibold text-[var(--accent)] hover:underline"
            >
              {allOpen ? t.collapseAll : t.expandAll}
            </button>
          </div>
          <div className="space-y-3">
            {SECTION_IDS.map((id) => (
              <AssetSection
                key={id}
                id={id}
                title={t.sections[id].title}
                hint={t.sections[id].hint}
                total={money(subtotals[id])}
                open={open.has(id)}
                onToggle={() => toggle(id)}
                negative={id === 'liabilities'}
              >
                {id === 'cash' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {money1('inHand', t.fields.inHand)}
                    {money1('bank', t.fields.bank)}
                    {money1('wallets', t.fields.wallets)}
                  </div>
                )}
                {id === 'metals' && (
                  <div className="space-y-5">
                    <MetalRows
                      kind="gold"
                      title={t.goldHoldings}
                      rows={input.goldRows}
                      t={t}
                      locale={locale}
                      errFor={(i, f) => amountErr(`goldRows.${i}.${f}`) ?? issueMsg(`goldRows.${i}.${f}`, ['purityRange'])}
                      onRows={(fn) => update((d) => fn(d.goldRows))}
                    />
                    <MetalRows
                      kind="silver"
                      title={t.silverHoldings}
                      rows={input.silverRows}
                      t={t}
                      locale={locale}
                      errFor={(i, f) => amountErr(`silverRows.${i}.${f}`) ?? issueMsg(`silverRows.${i}.${f}`, ['purityRange'])}
                      onRows={(fn) => update((d) => fn(d.silverRows))}
                    />
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={input.includePersonalJewelry}
                        onChange={(e) => update((d) => { d.includePersonalJewelry = e.target.checked; })}
                        className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--accent)]"
                      />
                      <span>
                        <span className="block text-sm font-semibold text-ink">{t.includeJewelry}</span>
                        <span className="mt-0.5 block text-xs leading-5 text-ink-muted">{t.includeJewelryHint}</span>
                      </span>
                    </label>
                  </div>
                )}
                {id === 'business' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <NumberField label={t.fields.inventory} value={input.business.inventory} onChange={(v) => update((d) => { d.business.inventory = v; })} error={amountErr('business.inventory')} prefix={input.currency} />
                    <NumberField label={t.fields.bizReceivables} value={input.business.receivables} onChange={(v) => update((d) => { d.business.receivables = v; })} error={amountErr('business.receivables')} prefix={input.currency} />
                    <NumberField label={t.fields.bizCash} value={input.business.cash} onChange={(v) => update((d) => { d.business.cash = v; })} error={amountErr('business.cash')} prefix={input.currency} />
                  </div>
                )}
                {id === 'investments' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <NumberField label={t.fields.shares} value={input.investments.shares} onChange={(v) => update((d) => { d.investments.shares = v; })} error={amountErr('investments.shares')} prefix={input.currency} />
                    <NumberField label={t.fields.funds} value={input.investments.funds} onChange={(v) => update((d) => { d.investments.funds = v; })} error={amountErr('investments.funds')} prefix={input.currency} />
                    <NumberField label={t.fields.propertyForSale} value={input.investments.propertyForSale} onChange={(v) => update((d) => { d.investments.propertyForSale = v; })} error={amountErr('investments.propertyForSale')} prefix={input.currency} />
                  </div>
                )}
                {id === 'receivables' && (
                  <NumberField label={t.fields.loansGiven} value={input.receivables.loansGiven} onChange={(v) => update((d) => { d.receivables.loansGiven = v; })} error={amountErr('receivables.loansGiven')} prefix={input.currency} className="max-w-sm" />
                )}
                {id === 'other' && (
                  <NumberField label={t.fields.other} value={input.other.other} onChange={(v) => update((d) => { d.other.other = v; })} error={amountErr('other.other')} prefix={input.currency} className="max-w-sm" />
                )}
                {id === 'liabilities' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <NumberField label={t.fields.debts} value={input.liabilities.debts} onChange={(v) => update((d) => { d.liabilities.debts = v; })} error={amountErr('liabilities.debts')} prefix={input.currency} />
                    <NumberField label={t.fields.bills} value={input.liabilities.bills} onChange={(v) => update((d) => { d.liabilities.bills = v; })} error={amountErr('liabilities.bills')} prefix={input.currency} />
                    <NumberField label={t.fields.wages} value={input.liabilities.wages} onChange={(v) => update((d) => { d.liabilities.wages = v; })} error={amountErr('liabilities.wages')} prefix={input.currency} />
                    <NumberField label={t.fields.taxes} value={input.liabilities.taxes} onChange={(v) => update((d) => { d.liabilities.taxes = v; })} error={amountErr('liabilities.taxes')} prefix={input.currency} />
                  </div>
                )}
              </AssetSection>
            ))}
          </div>
        </section>

        <section className="qp-card p-5" aria-labelledby="zk-rules">
          <h3 id="zk-rules" className="text-sm font-bold text-ink">{t.rulesTitle}</h3>
          <ul className="mt-2 list-disc space-y-1 ps-5 text-xs leading-5 text-ink-2">
            {t.rules.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <p className="mt-3 text-xs leading-5 text-ink-muted">
            <span className="font-semibold text-ink-2">{t.notCoveredTitle}: </span>
            {t.notCovered}
          </p>
          <p className="mt-2 text-xs text-ink-muted">{c.reviewNote}</p>
          <p className="mt-2 flex flex-wrap gap-x-5 text-sm">
            <Link href="/tools/zakat-calculator/methodology" className="inline-flex min-h-11 items-center font-semibold text-[var(--accent)] hover:underline">{t.methodologyLink}</Link>
            <Link href="/tools/zakat-calculator/guide" className="inline-flex min-h-11 items-center font-semibold text-[var(--accent)] hover:underline">{t.guideLink}</Link>
          </p>
        </section>

        <ToolHistory history={history} canSave={result.status !== 'incomplete'} onSave={saveHistory} />
        <p className="text-xs text-ink-muted">{c.savedOnDevice}</p>
      </div>

      {/* Desktop sticky summary (also the printed report) */}
      <aside aria-label={t.summaryTitle} className="hidden lg:sticky lg:top-24 lg:block print:static print:block">
        <div className="qp-card p-5 sm:p-6">{summary}</div>
      </aside>

      {/* Mobile: compact result bar above the bottom navigation */}
      <div data-mobile-action-bar className="fixed inset-x-0 bottom-[var(--qp-bottom-nav,0px)] z-[60] border-t border-line bg-[var(--header-bg)] px-4 py-2.5 backdrop-blur lg:hidden print:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold text-ink-muted">
              {t.mobileBarLabel} · {statusLabel(t, result.status)}
            </p>
            <p className="truncate font-serif text-lg font-bold text-ink" aria-live="polite">
              {result.status === 'incomplete' ? '—' : money(result.zakatDue)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSheet(true)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-contrast)]"
          >
            {t.showDetails}
            <ChevronDown className="h-4 w-4 rotate-180" aria-hidden />
          </button>
        </div>
      </div>
      <ToolDialog open={sheet} onOpenChange={setSheet} title={t.summaryTitle} placement="bottom">
        {summary}
      </ToolDialog>

      <ToolDialog open={confirmReset} onOpenChange={setConfirmReset} title={c.reset}>
        <p className="text-sm text-ink-2">{c.resetConfirm}</p>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={reset} className="inline-flex min-h-11 items-center rounded-lg bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-contrast)]">
            {c.resetYes}
          </button>
          <button type="button" onClick={() => setConfirmReset(false)} className="inline-flex min-h-11 items-center rounded-lg border border-line-strong px-4 text-sm font-semibold text-ink">
            {c.cancel}
          </button>
        </div>
      </ToolDialog>
      {/* Bottom spacer so the fixed bar never covers the last section on phones */}
      <div aria-hidden className="h-16 lg:hidden" />
    </div>
  );
}

function statusLabel(t: ReturnType<typeof useUi>['tools']['zakat'], s: ZakatResult['status']) {
  return s === 'due' ? t.statusDue : s === 'awaitingHawl' ? t.statusAwaiting : s === 'belowNisab' ? t.statusBelow : t.statusIncomplete;
}

function Fact({ label, value, sub, small }: { label: string; value: string; sub?: string; small?: boolean }) {
  return (
    <div className="rounded-lg bg-surface p-3">
      <dt className="text-[11px] font-semibold text-ink-muted">{label}</dt>
      <dd className={cn('mt-0.5 font-semibold text-ink', small ? 'text-xs leading-5' : 'font-serif text-lg')}>{value}</dd>
      {sub ? <dd className="text-[11px] text-ink-muted" dir="ltr">{sub}</dd> : null}
    </div>
  );
}

function AssetSection({
  id, title, hint, total, open, onToggle, negative, children,
}: {
  id: string; title: string; hint: string; total: string; open: boolean; onToggle: () => void; negative?: boolean; children: React.ReactNode;
}) {
  return (
    <div className="qp-card overflow-hidden">
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`zk-panel-${id}`}
          id={`zk-head-${id}`}
          className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3 text-start sm:px-5"
        >
          <span className="min-w-0">
            <span className="block font-serif text-base font-bold text-ink sm:text-lg">{title}</span>
            <span className="block text-xs text-ink-muted">{hint}</span>
          </span>
          <span className="flex shrink-0 items-center gap-2">
            <span className="text-sm font-semibold text-ink" dir="auto">
              {negative ? '−' : ''}{total}
            </span>
            <ChevronDown className={cn('h-5 w-5 text-ink-muted transition-transform', open && 'rotate-180')} aria-hidden />
          </span>
        </button>
      </h3>
      <div id={`zk-panel-${id}`} role="region" aria-labelledby={`zk-head-${id}`} hidden={!open} className="border-t border-line px-4 py-4 sm:px-5">
        {children}
      </div>
    </div>
  );
}

function MetalRows({
  kind, title, rows, t, locale, errFor, onRows,
}: {
  kind: 'gold' | 'silver';
  title: string;
  rows: MetalRow[];
  t: ReturnType<typeof useUi>['tools']['zakat'];
  locale: string;
  errFor: (i: number, f: 'grams' | 'purity') => string | null;
  onRows: (fn: (rows: MetalRow[]) => void) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-bold text-ink">{title}</legend>
      <div className="mt-2 space-y-3">
        {rows.map((r, i) => (
          <div key={i} className="rounded-lg border border-line p-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <NumberField label={t.weightGrams} value={r.grams} onChange={(v) => onRows((rs) => { rs[i].grams = v; })} error={errFor(i, 'grams')} />
              <NumberField
                label={kind === 'gold' ? t.karat : t.fineness}
                value={r.purity}
                placeholder={kind === 'gold' ? '24' : '999'}
                onChange={(v) => onRows((rs) => { rs[i].purity = v; })}
                error={errFor(i, 'purity')}
              />
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink">
                <input type="checkbox" checked={r.jewelry} onChange={(e) => onRows((rs) => { rs[i].jewelry = e.target.checked; })} className="h-5 w-5 accent-[var(--accent)]" />
                {t.jewelry}
              </label>
              <span className="text-xs text-ink-muted">
                {fmt(t.pureWeight, { g: formatNumber(locale, pureGrams(r, kind)) })}
              </span>
              {rows.length > 1 ? (
                <button
                  type="button"
                  onClick={() => onRows((rs) => { rs.splice(i, 1); })}
                  aria-label={t.removeRow}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-3 hover:text-ink"
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onRows((rs) => { rs.push(emptyMetalRow()); })}
        className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
      >
        <Plus className="h-4 w-4" aria-hidden />
        {t.addRow}
      </button>
    </fieldset>
  );
}

function SummaryBody({
  t, c, result, money, onDownload, onReset,
}: {
  t: ReturnType<typeof useUi>['tools']['zakat'];
  c: ReturnType<typeof useUi>['tools']['common'];
  result: ZakatResult;
  money: (n: number) => string;
  onDownload: () => void;
  onReset: () => void;
}) {
  const s = result.status;
  const explain = s === 'due' ? t.explainDue : s === 'awaitingHawl' ? t.explainAwaiting : s === 'belowNisab' ? t.explainBelow : t.explainIncomplete;
  const row = 'flex items-baseline justify-between gap-3 py-2 text-sm';
  return (
    <div>
      <h2 className="font-serif text-xl font-bold text-ink">{t.summaryTitle}</h2>
      <dl className="mt-3 divide-y divide-line">
        <div className={row}><dt className="text-ink-2">{t.totalAssets}</dt><dd className="font-semibold text-ink" dir="auto">{money(result.totalAssets)}</dd></div>
        <div className={row}><dt className="text-ink-2">{t.totalDeductions}</dt><dd className="font-semibold text-ink" dir="auto">−{money(result.totalLiabilities)}</dd></div>
        <div className={row}><dt className="text-ink-2">{t.netWealth}</dt><dd className="font-semibold text-ink" dir="auto">{money(result.netWealth)}</dd></div>
        <div className={row}><dt className="text-ink-2">{t.nisabRow}</dt><dd className="font-semibold text-ink" dir="auto">{result.nisabUsed != null ? money(result.nisabUsed) : '—'}</dd></div>
        <div className={row}>
          <dt className="text-ink-2">{t.eligibility}</dt>
          <dd>
            <span className={cn(
              'inline-flex rounded-md px-2.5 py-1 text-xs font-bold',
              s === 'due' ? 'bg-[var(--accent)] text-[var(--accent-contrast)]' : 'bg-surface-3 text-ink',
            )}>
              {statusLabel(t, s)}
            </span>
          </dd>
        </div>
      </dl>

      <div className="qp-emerald mt-4 rounded-xl p-4 text-center">
        <p className="text-xs font-semibold text-[rgb(var(--qp-gold-muted))]">{t.payable}</p>
        <p className="mt-1 font-serif text-3xl font-bold text-white" aria-live="polite" dir="auto">
          {s === 'incomplete' ? '—' : money(result.zakatDue)}
        </p>
        <p className="mt-1 text-[11px] text-[#D9E3DC]">{t.rate}</p>
      </div>
      <p className="mt-3 text-xs leading-5 text-ink-2">{explain}</p>
      {s === 'awaitingHawl' ? <p className="mt-1 text-xs font-semibold text-ink">{fmt(t.ifYearComplete, { amount: money(result.zakatIfHawl) })}</p> : null}
      {result.issues.some((i) => i.code === 'liabilitiesExceedAssets') ? (
        <p role="status" className="mt-2 text-xs font-medium text-[rgb(var(--qp-gold-text))]">{t.issues.liabilitiesExceedAssets}</p>
      ) : null}
      {!result.valid ? <p role="alert" className="mt-2 text-xs font-medium text-red-700 dark:text-red-300">{t.explainIncomplete}</p> : null}

      <p className="mt-3 text-sm text-ink-2">
        {t.purifies}: <VerseRef refId="9:103">9:103</VerseRef>
      </p>

      <div className="mt-4 flex flex-wrap gap-2 print:hidden">
        <button type="button" onClick={onDownload} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-contrast)] hover:opacity-90">
          <Download className="h-4 w-4" aria-hidden />
          {c.download}
        </button>
        <button type="button" onClick={() => window.print()} aria-label={c.print} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-line-strong px-3 text-ink hover:bg-surface-3">
          <Printer className="h-4 w-4" aria-hidden />
        </button>
        <button type="button" onClick={onReset} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line-strong px-4 text-sm font-semibold text-ink hover:bg-surface-3">
          <RotateCcw className="h-4 w-4" aria-hidden />
          {c.reset}
        </button>
      </div>
      <p className="mt-3 text-[11px] leading-4 text-ink-muted">{c.disclaimerTitle}. {c.privacyNote}</p>
    </div>
  );
}

function zakatReport({
  t, c, locale, input, result, pricesUpdatedAt, priceSource,
}: {
  t: ReturnType<typeof useUi>['tools']['zakat'];
  c: ReturnType<typeof useUi>['tools']['common'];
  locale: string;
  input: ZakatInput;
  result: ZakatResult;
  pricesUpdatedAt: string | null;
  priceSource: 'manual' | 'live';
}) {
  const m = (n: number) => formatMoney(locale, input.currency, n);
  const L: string[] = [];
  L.push(`${c.reportTitle} — ${t.reportHeading}`, fmt(c.reportGenerated, { date: formatDate(locale, new Date().toISOString()) }), '');
  L.push(`${c.currency}: ${input.currency}`);
  L.push(`${t.nisabTitle}: ${input.nisabBasis === 'gold' ? t.methodGold : t.methodSilver} · ${input.nisabStandard === 'common' ? t.standardCommon : t.standardClassical}`);
  L.push(`${t.goldPrice}: ${input.goldPricePerGram ?? '—'}`, `${t.silverPrice}: ${input.silverPricePerGram ?? '—'}`);
  L.push(`${t.priceSource}: ${priceSource === 'live' ? `${t.liveShort} (alyawmgold.com)` : t.priceSourceManual}`);
  L.push(`${t.lastUpdated}: ${pricesUpdatedAt ? formatDate(locale, pricesUpdatedAt) : t.lastUpdatedNever}`, '');
  (['cash', 'metals', 'business', 'investments', 'receivables', 'other'] as const).forEach((k) => L.push(`${t.sections[k].title}: ${m(result.sections[k])}`));
  L.push('', `${t.totalAssets}: ${m(result.totalAssets)}`, `${t.totalDeductions}: ${m(result.totalLiabilities)}`, `${t.netWealth}: ${m(result.netWealth)}`);
  L.push(`${t.nisabRow}: ${result.nisabUsed != null ? m(result.nisabUsed) : '—'}`);
  L.push(`${t.hawlLabel}: ${input.hawlComplete ? '✓' : '✗'}`);
  L.push(`${t.eligibility}: ${statusLabel(t, result.status)}`);
  L.push(`${t.payable}: ${result.status === 'incomplete' ? '—' : m(result.zakatDue)}`, '');
  L.push(`${t.rulesTitle}:`, ...t.rules.map((r) => `- ${r}`), '', c.reviewNote, c.reportFooter);
  return L.join('\n');
}
