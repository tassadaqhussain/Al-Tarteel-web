'use client';

import { forwardRef, useEffect, useMemo, useRef } from 'react';
import { ArrowRight, Check, Minus, Plus } from 'lucide-react';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';
import { fmt } from '@/lib/i18n/format';
import {
  HEIR_KEYS,
  calculateInheritance,
  emptyInheritanceInput,
  fracToString,
  validateInheritance,
  type HeirKey,
  type InheritanceInput,
  type InheritanceIssue,
} from '@/lib/tools/inheritance';
import { CURRENCIES, formatMoney } from '@/lib/tools/format';
import { useLocalDraft, useToolHistory } from '@/lib/tools/storage';
import { cn } from '@/lib/utils';
import { InheritanceResults } from './InheritanceResults';
import { NumberField } from './NumberField';
import { ToolErrorBoundary } from './ToolErrorBoundary';
import { ToolHistory } from './ToolHistory';
import { ToolSkeleton } from './ToolSkeleton';
import { VerseRef } from './VerseRef';

interface WizardState {
  step: number;
  currency: string;
  input: InheritanceInput;
}

const GROUPS: { id: 'spouse' | 'parents' | 'children' | 'grandchildren' | 'siblings'; keys: HeirKey[]; refs: string[] }[] = [
  { id: 'spouse', keys: ['husband', 'wife'], refs: ['4:12'] },
  { id: 'parents', keys: ['father', 'mother'], refs: ['4:11'] },
  { id: 'children', keys: ['son', 'daughter'], refs: ['4:11'] },
  { id: 'grandchildren', keys: ['grandson', 'granddaughter'], refs: ['4:11'] },
  { id: 'siblings', keys: ['fullBrother', 'fullSister', 'paternalBrother', 'paternalSister', 'maternalBrother', 'maternalSister'], refs: ['4:176', '4:12'] },
];
const MAX: Partial<Record<HeirKey, number>> = { husband: 1, wife: 4, father: 1, mother: 1 };

function stepOfIssue(i: InheritanceIssue): number {
  if (i.field === 'estate.assets') return 1;
  if (i.field.startsWith('heirs.')) return 2;
  return 3;
}

export function InheritanceWizard() {
  const c = useUi().tools.common;
  return (
    <ToolErrorBoundary title={c.errorTitle} body={c.errorBody} reload={c.reload}>
      <WizardInner />
    </ToolErrorBoundary>
  );
}

function WizardInner() {
  const ui = useUi();
  const t = ui.tools.inheritance;
  const c = ui.tools.common;
  const locale = useAppLocale();
  const draft = useLocalDraft<WizardState>('qp-tools-inheritance-v1', { step: 1, currency: 'USD', input: emptyInheritanceInput() });
  const history = useToolHistory('inheritance');
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const { input, currency } = draft.value;
  const issues = useMemo(() => validateInheritance(input), [input]);
  const result = useMemo(() => calculateInheritance(input), [input]);
  const heirTotal = HEIR_KEYS.reduce((s, k) => s + (input.heirs[k] || 0), 0)
    + input.unsupported.grandfather + input.unsupported.grandmother + (input.unsupported.otherRelatives ? 1 : 0);
  const savedStep = Math.min(5, Math.max(1, draft.value.step || 1));
  // Never open on results with entries that cannot be calculated.
  const step = savedStep === 5 && (issues.length > 0 || heirTotal === 0) ? 4 : savedStep;

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    heading.current?.focus();
    heading.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [step]);

  if (!draft.ready) return <ToolSkeleton label={c.loading} />;

  const update = (fn: (d: InheritanceInput) => void) =>
    draft.setValue((s) => {
      const next = structuredClone(s.input);
      fn(next);
      return { ...s, input: next };
    });
  const go = (n: number) => draft.setValue((s) => ({ ...s, step: n }));
  const restart = () => draft.clear();
  const err = (field: string) => {
    const hit = issues.find((i) => i.field === field);
    return hit ? t.issues[hit.code] : null;
  };

  const stepIssues = issues.filter((i) => stepOfIssue(i) === step);
  const canContinue = step === 4 ? issues.length === 0 && heirTotal > 0 : stepIssues.length === 0;
  const showResults = step === 5;

  const saveHistory = () => {
    if (result.status !== 'ok') return;
    history.add({
      title: t.title,
      lines: result.heirs.filter((h) => h.status === 'inherits').map((h) => `${h.count === 1 ? t.heirs[h.key] : t.heirsPlural[h.key]}: ${fracToString(h.fraction!)}`),
    });
  };

  const setGender = (g: 'male' | 'female') =>
    update((d) => {
      d.deceasedGender = g;
      if (g === 'male') d.heirs.husband = 0; else d.heirs.wife = 0;
    });

  const stepTitles = t.steps;
  const visibleGroups = GROUPS.map((g) => ({
    ...g,
    keys: g.id === 'spouse' ? (input.deceasedGender === 'male' ? (['wife'] as HeirKey[]) : (['husband'] as HeirKey[])) : g.keys,
  }));

  return (
    <div className="mx-auto w-full max-w-3xl">
      <StepNav steps={stepTitles} step={step} ariaLabel={t.stepsAria} stepOf={fmt(t.stepOf, { n: step })} onGo={(n) => n < step && go(n)} />

      <div className="qp-card mt-5 p-5 sm:p-7">
        {step === 1 && (
          <section aria-labelledby="inh-h">
            <StepHeading ref={heading} id="inh-h" title={t.estateTitle} lead={t.estateLead} />
            <fieldset className="mt-5">
              <legend className="text-sm font-semibold text-ink">{t.deceased}</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(['male', 'female'] as const).map((g) => (
                  <label
                    key={g}
                    className={cn(
                      'flex min-h-12 cursor-pointer items-center justify-center rounded-lg border px-3 text-sm font-semibold',
                      input.deceasedGender === g ? 'border-[var(--accent)] bg-surface-3 text-[var(--accent)]' : 'border-line-strong text-ink hover:bg-surface-2',
                    )}
                  >
                    <input type="radio" name="gender" value={g} checked={input.deceasedGender === g} onChange={() => setGender(g)} className="sr-only" />
                    {g === 'male' ? t.male : t.female}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_10rem]">
              <NumberField label={t.assets} hint={t.assetsHint} value={input.estate.assets} onChange={(v) => update((d) => { d.estate.assets = v; })} error={err('estate.assets')} prefix={currency} />
              <div>
                <label htmlFor="inh-cur" className="block text-sm font-semibold text-ink">{t.currency}</label>
                <select id="inh-cur" value={currency} onChange={(e) => draft.setValue((s) => ({ ...s, currency: e.target.value }))} className="mt-1.5 min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-base text-ink">
                  {CURRENCIES.map((x) => <option key={x} value={x}>{x}</option>)}
                </select>
              </div>
            </div>
            <p className="mt-4 text-sm text-ink-2">4:7 <VerseRef refId="4:7">{c.readVerse}</VerseRef></p>
          </section>
        )}

        {step === 2 && (
          <section aria-labelledby="inh-h">
            <StepHeading ref={heading} id="inh-h" title={t.familyTitle} lead={t.familyLead} />
            <div className="mt-5 space-y-6">
              {visibleGroups.map((g) => (
                <fieldset key={g.id}>
                  <legend className="flex flex-wrap items-baseline gap-x-3 text-sm font-bold text-ink">
                    {t.groups[g.id]}
                    {g.refs.map((r) => <VerseRef key={r} refId={r} showIcon={false} className="text-xs">{r}</VerseRef>)}
                  </legend>
                  <p className="mt-0.5 text-xs text-ink-muted">{t.groupHints[g.id]}</p>
                  <ul className="mt-2 divide-y divide-line rounded-lg border border-line">
                    {g.keys.map((k) => (
                      <li key={k}>
                        <CountRow
                          label={t.heirs[k]}
                          value={input.heirs[k]}
                          max={MAX[k] ?? 50}
                          error={err(`heirs.${k}`)}
                          onChange={(v) => update((d) => { d.heirs[k] = v; })}
                          incLabel={fmt(t.increase, { label: t.heirs[k] })}
                          decLabel={fmt(t.decrease, { label: t.heirs[k] })}
                        />
                      </li>
                    ))}
                  </ul>
                </fieldset>
              ))}
              <fieldset>
                <legend className="text-sm font-bold text-ink">{t.groups.beyond}</legend>
                <p className="mt-0.5 text-xs text-ink-muted">{t.groupHints.beyond}</p>
                <ul className="mt-2 divide-y divide-line rounded-lg border border-line">
                  <li>
                    <CountRow label={t.heirs.grandfather} value={input.unsupported.grandfather} max={1} onChange={(v) => update((d) => { d.unsupported.grandfather = v; })} incLabel={fmt(t.increase, { label: t.heirs.grandfather })} decLabel={fmt(t.decrease, { label: t.heirs.grandfather })} />
                  </li>
                  <li>
                    <CountRow label={t.heirs.grandmother} value={input.unsupported.grandmother} max={2} onChange={(v) => update((d) => { d.unsupported.grandmother = v; })} incLabel={fmt(t.increase, { label: t.heirs.grandmother })} decLabel={fmt(t.decrease, { label: t.heirs.grandmother })} />
                  </li>
                  <li>
                    <label className="flex min-h-14 cursor-pointer items-center gap-3 px-3 py-2 text-sm text-ink">
                      <input type="checkbox" checked={input.unsupported.otherRelatives} onChange={(e) => update((d) => { d.unsupported.otherRelatives = e.target.checked; })} className="h-5 w-5 shrink-0 accent-[var(--accent)]" />
                      {t.otherRelativesLabel}
                    </label>
                  </li>
                </ul>
              </fieldset>
            </div>
          </section>
        )}

        {step === 3 && (
          <section aria-labelledby="inh-h">
            <StepHeading ref={heading} id="inh-h" title={t.deductionsTitle} lead={t.deductionsLead} />
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <NumberField label={t.funeral} value={input.estate.funeral} onChange={(v) => update((d) => { d.estate.funeral = v; })} error={err('estate.funeral')} prefix={currency} />
              <NumberField label={t.debts} value={input.estate.debts} onChange={(v) => update((d) => { d.estate.debts = v; })} error={err('estate.debts')} prefix={currency} />
              <NumberField label={t.bequest} hint={t.bequestHint} value={input.estate.bequest} onChange={(v) => update((d) => { d.estate.bequest = v; })} error={err('estate.bequest')} prefix={currency} className="sm:col-span-2" />
            </div>
            {err('estate') ? <p role="alert" className="mt-3 text-sm font-medium text-red-700 dark:text-red-300">{err('estate')}</p> : null}
            <p className="mt-4 flex flex-wrap items-center gap-x-4 text-sm text-ink-2">
              <VerseRef refId="4:11">4:11</VerseRef>
              <VerseRef refId="4:12">4:12</VerseRef>
            </p>
          </section>
        )}

        {step === 4 && (
          <section aria-labelledby="inh-h">
            <StepHeading ref={heading} id="inh-h" title={t.reviewTitle} lead={t.reviewLead} />
            {(issues.length > 0 || heirTotal === 0) && (
              <div role="alert" className="mt-4 rounded-lg border border-red-600/50 bg-surface p-4 dark:border-red-400/50">
                <p className="text-sm font-bold text-ink">{t.problemsTitle}</p>
                <ul className="mt-2 space-y-1.5 text-sm text-ink-2">
                  {issues.map((i) => (
                    <li key={`${i.field}-${i.code}`} className="flex flex-wrap items-center justify-between gap-2">
                      <span>{t.issues[i.code]}</span>
                      <button type="button" onClick={() => go(stepOfIssue(i))} className="min-h-11 text-sm font-semibold text-[var(--accent)] hover:underline">{c.edit}</button>
                    </li>
                  ))}
                  {heirTotal === 0 && (
                    <li className="flex flex-wrap items-center justify-between gap-2">
                      <span>{t.unsupported.noHeirs}</span>
                      <button type="button" onClick={() => go(2)} className="min-h-11 text-sm font-semibold text-[var(--accent)] hover:underline">{c.edit}</button>
                    </li>
                  )}
                </ul>
              </div>
            )}
            <div className="mt-5 space-y-4">
              <ReviewBlock title={t.reviewEstate} onEdit={() => go(1)} editLabel={c.edit}>
                <p>{input.deceasedGender === 'male' ? t.male : t.female}</p>
                <p>{t.assets}: {input.estate.assets != null && Number.isFinite(input.estate.assets) ? formatMoney(locale, currency, input.estate.assets) : t.reviewNone}</p>
              </ReviewBlock>
              <ReviewBlock title={t.reviewFamily} onEdit={() => go(2)} editLabel={c.edit}>
                {heirTotal === 0 ? <p>{t.reviewNone}</p> : (
                  <ul className="space-y-0.5">
                    {HEIR_KEYS.filter((k) => input.heirs[k] > 0).map((k) => <li key={k}>{input.heirs[k] === 1 ? t.heirs[k] : t.heirsPlural[k]} <span dir="ltr">×{input.heirs[k]}</span></li>)}
                    {input.unsupported.grandfather > 0 && <li>{t.heirs.grandfather}</li>}
                    {input.unsupported.grandmother > 0 && <li>{t.heirsPlural.grandmother} <span dir="ltr">×{input.unsupported.grandmother}</span></li>}
                    {input.unsupported.otherRelatives && <li>{t.heirs.otherRelatives}</li>}
                  </ul>
                )}
              </ReviewBlock>
              <ReviewBlock title={t.reviewDeductions} onEdit={() => go(3)} editLabel={c.edit}>
                {([['funeral', input.estate.funeral], ['debts', input.estate.debts], ['bequest', input.estate.bequest]] as const).map(([k, v]) => (
                  <p key={k}>{t[k]}: {v != null && Number.isFinite(v) ? formatMoney(locale, currency, v) : t.reviewNone}</p>
                ))}
              </ReviewBlock>
            </div>
          </section>
        )}

        {showResults && (
          <div>
            <h2 ref={heading} tabIndex={-1} className="sr-only">{t.resultsTitle}</h2>
            <InheritanceResults
              result={result}
              currency={currency}
              input={input}
              onEdit={() => go(2)}
              onRestart={restart}
              onSave={history.enabled ? saveHistory : undefined}
              canSave={result.status === 'ok'}
            />
          </div>
        )}

        {step < 5 && stepIssues.length > 0 && step !== 4 && (
          <ul role="alert" className="mt-4 space-y-1 text-sm font-medium text-red-700 dark:text-red-300">
            {stepIssues.map((i) => <li key={`${i.field}-${i.code}`}>{t.issues[i.code]}</li>)}
          </ul>
        )}
      </div>

      {step < 5 && (
        <div data-mobile-action-bar className="fixed inset-x-0 bottom-[var(--qp-bottom-nav,0px)] z-[60] border-t border-line bg-[var(--header-bg)] px-4 py-2.5 backdrop-blur lg:static lg:z-auto lg:mt-4 lg:border-0 lg:bg-transparent lg:px-0 lg:py-0 lg:backdrop-blur-none print:hidden">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => go(step - 1)}
              disabled={step === 1}
              className="inline-flex min-h-11 items-center rounded-lg border border-line-strong px-5 text-sm font-semibold text-ink hover:bg-surface-3 disabled:invisible"
            >
              {c.back}
            </button>
            <button
              type="button"
              onClick={() => go(step + 1)}
              disabled={!canContinue}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-contrast)] hover:opacity-90 disabled:opacity-50"
            >
              {step === 4 ? t.calculate : c.next}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
            </button>
          </div>
        </div>
      )}
      <div aria-hidden className="h-16 lg:hidden" />

      <div className="mt-6 space-y-4">
        <section className="qp-card p-5 print:hidden" aria-labelledby="inh-rules">
          <h3 id="inh-rules" className="text-sm font-bold text-ink">{t.rulesTitle}</h3>
          <ul className="mt-2 list-disc space-y-1 ps-5 text-xs leading-5 text-ink-2">
            {t.rules.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </section>
        <ToolHistory history={history} canSave={result.status === 'ok' && step === 5} onSave={saveHistory} />
        <p className="text-xs text-ink-muted print:hidden">{c.savedOnDevice}</p>
      </div>
    </div>
  );
}

const StepHeading = forwardRef<HTMLHeadingElement, { id: string; title: string; lead: string }>(function StepHeading({ id, title, lead }, ref) {
  return (
    <div>
      <h2 id={id} ref={ref} tabIndex={-1} className="font-serif text-2xl font-bold text-ink outline-none">{title}</h2>
      <p className="mt-1 text-sm leading-6 text-ink-2">{lead}</p>
    </div>
  );
});

function ReviewBlock({ title, onEdit, editLabel, children }: { title: string; onEdit: () => void; editLabel: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-line p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-bold text-ink">{title}</h3>
        <button type="button" onClick={onEdit} className="min-h-11 text-sm font-semibold text-[var(--accent)] hover:underline">{editLabel}</button>
      </div>
      <div className="mt-1 space-y-0.5 text-sm text-ink-2">{children}</div>
    </div>
  );
}

function CountRow({
  label, value, max, onChange, error, incLabel, decLabel,
}: {
  label: string; value: number; max: number; onChange: (v: number) => void; error?: string | null; incLabel: string; decLabel: string;
}) {
  const btn = 'inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line-strong text-ink hover:bg-surface-3 disabled:opacity-40';
  return (
    <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 px-3 py-1.5">
      <span className="text-sm font-medium text-ink">{label}</span>
      <div className="flex items-center gap-2">
        <button type="button" className={btn} aria-label={decLabel} disabled={value <= 0} onClick={() => onChange(Math.max(0, value - 1))}>
          <Minus className="h-4 w-4" aria-hidden />
        </button>
        <span className="w-8 text-center text-base font-bold text-ink" aria-live="polite" dir="ltr">{Number.isFinite(value) ? value : 0}</span>
        <button type="button" className={btn} aria-label={incLabel} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>
          <Plus className="h-4 w-4" aria-hidden />
        </button>
      </div>
      {error ? <p role="alert" className="w-full text-xs font-medium text-red-700 dark:text-red-300">{error}</p> : null}
    </div>
  );
}

function StepNav({ steps, step, ariaLabel, stepOf, onGo }: { steps: string[]; step: number; ariaLabel: string; stepOf: string; onGo: (n: number) => void }) {
  return (
    <nav aria-label={ariaLabel} className="print:hidden">
      <div className="sm:hidden">
        <p className="text-xs font-semibold text-ink-2">{stepOf} · <span className="text-ink">{steps[step - 1]}</span></p>
        <div role="progressbar" aria-valuemin={1} aria-valuemax={5} aria-valuenow={step} aria-label={stepOf} className="mt-2 h-1 overflow-hidden rounded-full bg-line-strong">
          <div className="h-full bg-[var(--accent)] transition-all" style={{ width: `${(step / 5) * 100}%` }} />
        </div>
      </div>
      <ol className="hidden items-center gap-2 sm:flex">
        {steps.map((label, i) => {
          const n = i + 1;
          const done = n < step;
          const on = n === step;
          return (
            <li key={label} className="flex flex-1 items-center gap-2 last:flex-none">
              <button type="button" disabled={!done} onClick={() => onGo(n)} aria-current={on ? 'step' : undefined} className="flex min-h-11 items-center gap-2 disabled:cursor-default">
                <span className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full border text-sm font-bold',
                  on && 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]',
                  done && 'border-[var(--accent)] bg-surface-3 text-[var(--accent)]',
                  !on && !done && 'border-line-strong text-ink-muted',
                )}>
                  {done ? <Check className="h-4 w-4" aria-hidden /> : n}
                </span>
                <span className={cn('text-sm font-semibold', on ? 'text-ink' : 'text-ink-muted')}>{label}</span>
              </button>
              {n < steps.length && <span aria-hidden className={cn('h-px flex-1', done ? 'bg-[var(--accent)]' : 'bg-line-strong')} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
