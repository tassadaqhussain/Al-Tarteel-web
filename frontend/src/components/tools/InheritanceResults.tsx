'use client';

import { AlertTriangle, Download, Pencil, Printer, RotateCcw } from 'lucide-react';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';
import { fmt } from '@/lib/i18n/format';
import {
  fracToString,
  type AnyHeirKey,
  type InheritanceInput,
  type InheritanceResult,
  type InheritanceSuccess,
} from '@/lib/tools/inheritance';
import { downloadText, formatDate, formatMoney, formatPercent } from '@/lib/tools/format';
import { cn } from '@/lib/utils';
import { FamilyTree } from './FamilyTree';
import { ShareChart } from './ShareChart';
import { VerseRef } from './VerseRef';

type T = ReturnType<typeof useUi>['tools'];

const label = (t: T['inheritance'], key: AnyHeirKey, count: number) => (count === 1 ? t.heirs[key] : t.heirsPlural[key]);

export function InheritanceResults({
  result, currency, onEdit, onRestart, onSave, canSave,
}: {
  result: InheritanceResult;
  currency: string;
  input: InheritanceInput;
  onEdit: () => void;
  onRestart: () => void;
  onSave?: () => void;
  canSave?: boolean;
}) {
  const ui = useUi();
  const t = ui.tools.inheritance;
  const c = ui.tools.common;
  const locale = useAppLocale();

  if (result.status === 'invalid') return null;

  if (result.status === 'unsupported') {
    return (
      <section aria-labelledby="inh-result-title" className="space-y-4">
        <div role="alert" className="qp-parchment p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-1 h-6 w-6 shrink-0 text-[rgb(var(--qp-gold-text))]" aria-hidden />
            <div>
              <h2 id="inh-result-title" className="font-serif text-xl font-bold text-ink">{t.unsupportedTitle}</h2>
              <p className="mt-1 text-sm leading-6 text-ink-2">{t.unsupportedLead}</p>
              <ul className="mt-3 list-disc space-y-2 ps-5 text-sm leading-6 text-ink">
                {result.reasons.map((r) => (
                  <li key={r}>{t.unsupported[r]}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Btn onClick={onEdit} icon={<Pencil className="h-4 w-4" aria-hidden />}>{t.editFamily}</Btn>
          <Btn onClick={onRestart} icon={<RotateCcw className="h-4 w-4" aria-hidden />}>{t.startOver}</Btn>
        </div>
        <p className="text-xs text-ink-muted">{c.reviewNote}</p>
      </section>
    );
  }

  const r: InheritanceSuccess = result;
  const m = (n: number) => formatMoney(locale, currency, n);
  const inheriting = r.heirs.filter((h) => h.status !== 'excluded');
  const excluded = r.heirs.filter((h) => h.status === 'excluded');
  const refs = Array.from(new Set(r.heirs.flatMap((h) => h.refs))).sort((a, b) => {
    const [as, aa] = a.split(':').map(Number);
    const [bs, ba] = b.split(':').map(Number);
    return as - bs || aa - ba;
  });
  if (r.estate.bequestApplied > 0 || r.estate.bequestRequested > 0) {
    ['4:11', '4:12'].forEach((x) => { if (!refs.includes(x)) refs.push(x); });
  }
  const names = (keys: AnyHeirKey[]) => keys.map((k) => t.heirs[k]).join(', ');
  const noteText = (n: InheritanceSuccess['notes'][number]) => {
    const p = n.params ?? {};
    const tpl = t.notes[n.code];
    return n.code === 'bequestCapped' ? fmt(tpl, { applied: m(Number(p.applied)) }) : fmt(tpl, p as Record<string, string | number>);
  };

  const download = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadText(`inheritance-report-${stamp}.txt`, inheritanceReport({ t, c, locale, currency, r, m, names, noteText }));
  };

  return (
    <section aria-labelledby="inh-result-title" className="space-y-6">
      <h2 id="inh-result-title" className="font-serif text-2xl font-bold text-ink">{t.resultsTitle}</h2>

      {r.estate.distributable != null && (
        <div className="qp-card p-5 print:border-0">
          <h3 className="text-sm font-bold text-ink">{t.estateTitleSummary}</h3>
          <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
            <Row k={t.sumAssets} v={m(r.estate.assets ?? 0)} />
            <Row k={t.sumFuneral} v={`−${m(r.estate.funeral)}`} />
            <Row k={t.sumDebts} v={`−${m(r.estate.debts)}`} />
            <Row k={t.sumBequest} v={`−${m(r.estate.bequestApplied)}`} />
            <Row k={t.sumDistributable} v={m(r.estate.distributable)} strong />
          </dl>
        </div>
      )}

      {r.notes.length > 0 && (
        <ul className="space-y-2">
          {r.notes.map((n) => (
            <li key={n.code} className="qp-parchment px-4 py-3 text-sm leading-6 text-ink-2">{noteText(n)}</li>
          ))}
        </ul>
      )}

      <div className="qp-card p-5">
        <h3 className="font-serif text-lg font-bold text-ink">{t.shareTitle}</h3>
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {inheriting.map((h) => (
            <li key={h.key} className={cn('rounded-xl border border-line p-4', h.status === 'nothingLeft' && 'bg-surface-2/60')}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-ink">
                    {label(t, h.key, h.count)}
                    {h.count > 1 ? <span dir="ltr"> ×{h.count}</span> : null}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {h.status === 'nothingLeft' ? t.statusNothing : h.basis.map((b) => t.basis[b]).join(' + ')}
                  </p>
                </div>
                <p className="shrink-0 font-serif text-2xl font-bold text-ink" dir="ltr">
                  {h.fraction ? fracToString(h.fraction) : '0'}
                </p>
              </div>
              <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-2">
                <div className="flex gap-1"><dt className="text-ink-muted">{t.colPercent}:</dt><dd className="font-semibold" dir="ltr">{formatPercent(locale, h.percent)}</dd></div>
                {h.amount != null && <div className="flex gap-1"><dt className="text-ink-muted">{t.colAmount}:</dt><dd className="font-semibold" dir="auto">{m(h.amount)}</dd></div>}
                {h.count > 1 && h.perPerson != null && <div className="flex gap-1"><dd className="font-semibold" dir="auto">{fmt(t.eachOf, { amount: m(h.perPerson) })}</dd></div>}
                {h.count > 1 && h.perPerson == null && h.perPersonFraction && <div className="flex gap-1"><dt className="text-ink-muted">{t.colEach}:</dt><dd className="font-semibold" dir="ltr">{fracToString(h.perPersonFraction)}</dd></div>}
              </dl>
              <p className="mt-2 text-[11px] text-ink-muted" dir="ltr">{h.refs.join(' · ')}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="qp-card p-5">
          <h3 className="font-serif text-lg font-bold text-ink">{t.chartTitle}</h3>
          <div className="mt-3"><ShareChart heirs={r.heirs} /></div>
        </div>
        <div className="qp-card p-5">
          <h3 className="font-serif text-lg font-bold text-ink">{t.treeTitle}</h3>
          <div className="mt-3"><FamilyTree heirs={r.heirs} /></div>
        </div>
      </div>

      <div className="qp-card p-5">
        <h3 className="font-serif text-lg font-bold text-ink">{t.excludedTitle}</h3>
        {excluded.length === 0 ? (
          <p className="mt-2 text-sm text-ink-2">{t.excludedNone}</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {excluded.map((h) => (
              <li key={h.key} className="py-3 text-sm">
                <p className="font-semibold text-ink">{label(t, h.key, h.count)}</p>
                <p className="mt-0.5 text-ink-2">{fmt(t.blockedBy, { by: names(h.blockedBy) })}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="qp-card p-5 print:hidden">
        <h3 className="font-serif text-lg font-bold text-ink">{t.refsTitle}</h3>
        <p className="mt-1 text-xs text-ink-muted">{t.refsHint}</p>
        <ul className="mt-2 flex flex-wrap gap-x-4">
          {refs.map((x) => (
            <li key={x}><VerseRef refId={x}>{x}</VerseRef></li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap gap-2 print:hidden">
        <Btn primary onClick={download} icon={<Download className="h-4 w-4" aria-hidden />}>{c.download}</Btn>
        <Btn onClick={() => window.print()} icon={<Printer className="h-4 w-4" aria-hidden />}>{c.print}</Btn>
        {onSave ? <Btn onClick={onSave} disabled={!canSave}>{c.historySave}</Btn> : null}
        <Btn onClick={onEdit} icon={<Pencil className="h-4 w-4" aria-hidden />}>{t.editFamily}</Btn>
        <Btn onClick={onRestart} icon={<RotateCcw className="h-4 w-4" aria-hidden />}>{t.startOver}</Btn>
      </div>
      <p className="text-xs text-ink-muted">{c.reviewNote} {c.disclaimerTitle}.</p>
    </section>
  );
}

function Row({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line py-1.5 last:border-0">
      <dt className="text-ink-2">{k}</dt>
      <dd className={cn('text-ink', strong ? 'font-serif text-lg font-bold' : 'font-semibold')} dir="auto">{v}</dd>
    </div>
  );
}

function Btn({ children, onClick, icon, primary, disabled }: { children: React.ReactNode; onClick: () => void; icon?: React.ReactNode; primary?: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold disabled:opacity-50',
        primary ? 'bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90' : 'border border-line-strong text-ink hover:bg-surface-3',
      )}
    >
      {icon}
      {children}
    </button>
  );
}

function inheritanceReport({
  t, c, locale, currency, r, m, names, noteText,
}: {
  t: T['inheritance']; c: T['common']; locale: string; currency: string; r: InheritanceSuccess;
  m: (n: number) => string; names: (k: AnyHeirKey[]) => string; noteText: (n: InheritanceSuccess['notes'][number]) => string;
}) {
  const L: string[] = [];
  L.push(`${c.reportTitle} — ${t.reportHeading}`, fmt(c.reportGenerated, { date: formatDate(locale, new Date().toISOString()) }), '');
  if (r.estate.distributable != null) {
    L.push(`${c.currency}: ${currency}`, `${t.sumAssets}: ${m(r.estate.assets ?? 0)}`, `${t.sumFuneral}: ${m(r.estate.funeral)}`, `${t.sumDebts}: ${m(r.estate.debts)}`, `${t.sumBequest}: ${m(r.estate.bequestApplied)}`, `${t.sumDistributable}: ${m(r.estate.distributable)}`, '');
  }
  L.push(`${t.shareTitle}:`);
  r.heirs.forEach((h) => {
    const name = `${h.count === 1 ? t.heirs[h.key] : t.heirsPlural[h.key]}${h.count > 1 ? ` x${h.count}` : ''}`;
    if (h.status === 'excluded') L.push(`- ${name}: ${t.statusExcluded} (${fmt(t.blockedBy, { by: names(h.blockedBy) })})`);
    else L.push(`- ${name}: ${h.fraction ? fracToString(h.fraction) : '0'} · ${formatPercent(locale, h.percent)}${h.amount != null ? ` · ${m(h.amount)}` : ''} [${h.refs.join(', ')}]`);
  });
  if (r.notes.length) L.push('', ...r.notes.map(noteText));
  L.push('', `${t.rulesTitle}:`, ...t.rules.map((x) => `- ${x}`), '', c.reviewNote, c.reportFooter);
  return L.join('\n');
}
