'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, Clock, Settings } from 'lucide-react';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';
import { useMounted } from '@/components/journey/useJourney';
import { localizeHref } from '@/lib/i18n/localize-href';
import { fmt } from '@/lib/i18n/format';
import { getAyahPath } from '@/lib/surah-meta';
import { TOTAL_PROGRAM_WEEKS } from '@/lib/quranic-calendar';
import { useDailyMotivationStore } from '@/stores/dailyMotivationStore';
import { useSettingsStore, type ReadingGoalId } from '@/stores/settingsStore';
import { planName } from './labels';
import {
  draftFromPlan,
  draftToDailyGoal,
  draftToPlan,
  isValid,
  presetDraft,
  reminderSlot,
  validate,
  type PlanDraft,
} from './plan';
import { CustomGoalBuilder } from './CustomGoalBuilder';
import { MobileGoalActionBar } from './MobileGoalActionBar';
import { QuranVersePanel } from './QuranVersePanel';
import { ReadingGoalCard } from './ReadingGoalCard';
import { ReadingGoalProgress } from './ReadingGoalProgress';
import { ReadingGoalStepper } from './ReadingGoalStepper';
import { ReadingPlanPreview } from './ReadingPlanPreview';
import { ReadingPlanReview } from './ReadingPlanReview';
import { ReadingPreferencesForm, type DisplayPrefs } from './ReadingPreferencesForm';

type Step = 1 | 2 | 3;

export function ReadingGoalPage({ verse }: { verse: { arabic: string; translation: string } }) {
  const rj = useUi().readingJourney;
  const locale = useAppLocale();
  const router = useRouter();
  const mounted = useMounted();
  const settings = useSettingsStore();
  const { readingGoal: existing, lastRead } = settings;
  const setGoal = useDailyMotivationStore((s) => s.setGoal);
  const clearGoal = useDailyMotivationStore((s) => s.clearGoal);
  const setReminder = useDailyMotivationStore((s) => s.setReminder);

  const [step, setStep] = useState<Step>(1);
  const [draft, setDraft] = useState<PlanDraft>(() => presetDraft('minutes-10'));
  const [prefs, setPrefs] = useState<DisplayPrefs>({ fontSize: 'md', translationFontSize: 'md', readingMode: 'paged', reciterSlug: null });
  const [managing, setManaging] = useState(true);
  const seeded = useRef(false);
  const top = useRef<HTMLDivElement>(null);

  // Seed the draft from stored settings once the device's persisted state is available.
  useEffect(() => {
    if (!mounted || seeded.current) return;
    seeded.current = true;
    setPrefs({
      fontSize: settings.fontSize,
      translationFontSize: settings.translationFontSize,
      readingMode: settings.readingMode,
      reciterSlug: settings.reciterSlug,
    });
    if (existing) setDraft(draftFromPlan(existing.id, existing.plan));
  }, [mounted, existing, settings.fontSize, settings.translationFontSize, settings.readingMode, settings.reciterSlug]);

  const showManage = mounted && Boolean(existing) && managing;
  const errors = validate(draft);
  const valid = isValid(errors);
  const go = (s: Step) => {
    setStep(s);
    top.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };

  const choose = (id: ReadingGoalId) => {
    if (id === draft.id) return;
    setDraft(presetDraft(id, { days: draft.days, time: draft.time, customTime: draft.customTime, reminder: draft.reminder }));
  };

  const confirm = () => {
    if (!valid) return;
    const prev = existing?.id === draft.id ? existing : null;
    settings.setReadingGoal({
      id: draft.id,
      title: planName(rj, draft.id),
      startedAt: prev?.startedAt ?? Date.now(),
      plan: draftToPlan(draft, false),
    });
    const daily = draftToDailyGoal(draft);
    if (daily) setGoal(daily);
    else clearGoal();
    setReminder(draft.reminder, draft.reminder ? reminderSlot(draft.time) : null);
    settings.setFontSize(prefs.fontSize);
    settings.setTranslationFontSize(prefs.translationFontSize);
    settings.setReadingMode(prefs.readingMode);
    if (prefs.reciterSlug) settings.setReciterSlug(prefs.reciterSlug);
    router.push(localizeHref(locale, destination(draft.id)));
  };

  const destination = (id: ReadingGoalId) => {
    if (id === 'year') return '/quran-in-year';
    if (lastRead) return getAyahPath(lastRead.surahNumber, lastRead.ayahNumber);
    return id === 'days-30' ? '/juz/1' : '/al-fatihah';
  };

  const onPause = (paused: boolean) => {
    if (!existing) return;
    const d = draftFromPlan(existing.id, existing.plan);
    settings.setReadingGoal({ ...existing, plan: draftToPlan(d, paused) });
    if (paused) clearGoal();
    else {
      const daily = draftToDailyGoal(d);
      if (daily) setGoal(daily);
    }
  };

  const onReset = () => {
    settings.setReadingGoal(null);
    clearGoal();
    setReminder(false, null);
    setDraft(presetDraft('minutes-10'));
    setStep(1);
    setManaging(false);
  };

  const startEditing = (fresh: boolean) => {
    if (existing) setDraft(fresh ? presetDraft('minutes-10', { days: draft.days }) : draftFromPlan(existing.id, existing.plan));
    setManaging(false);
    setStep(fresh ? 1 : 2);
  };

  const cards = [
    { id: 'minutes-10' as const, icon: Clock, cat: rj.categoryHabit, t: rj.planHabit },
    { id: 'days-30' as const, icon: BookOpen, cat: rj.categoryKhatm, t: rj.plan30 },
    { id: 'year' as const, icon: CalendarDays, cat: rj.categoryYear, t: rj.planYear },
    { id: 'custom' as const, icon: Settings, cat: rj.categoryCustom, t: rj.planCustom },
  ];
  const canNext = step === 1 ? valid : step === 2 ? !errors.days : valid;
  const next = () => (step < 3 ? go((step + 1) as Step) : confirm());
  const nextLabel = step === 3 ? (existing ? rj.saveChanges : rj.start) : rj.continue;
  const primary =
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-contrast)] transition hover:opacity-90 disabled:opacity-50';

  return (
    <>
      <main ref={top} className="mx-auto w-full max-w-[1200px] flex-1 scroll-mt-20 px-4 pb-40 pt-6 sm:px-8 lg:px-12 lg:pb-16">
        {showManage ? (
          <ReadingGoalProgress onEdit={() => startEditing(false)} onChange={() => startEditing(true)} onPause={onPause} onReset={onReset} />
        ) : (
          <>
            <ReadingGoalStepper rj={rj} step={step} onGo={go} />

            <div className="mt-6">
              {step === 1 && (
                <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-ink">{rj.step1}</h2>
                    <div role="radiogroup" aria-label={rj.step1} className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
                      {cards.map((c) => (
                        <ReadingGoalCard
                          key={c.id}
                          icon={c.icon}
                          category={c.cat}
                          title={c.t.title}
                          description={c.t.description}
                          target={c.id === 'year' ? fmt(rj.planYear.target, { n: TOTAL_PROGRAM_WEEKS }) : c.t.target}
                          selected={draft.id === c.id}
                          selectedLabel={rj.selected}
                          onSelect={() => choose(c.id)}
                        />
                      ))}
                    </div>
                    {draft.id === 'custom' && (
                      <div className="mt-4">
                        <CustomGoalBuilder draft={draft} onChange={setDraft} />
                      </div>
                    )}
                  </div>
                  <div className="lg:sticky lg:top-24">
                    <ReadingPlanPreview draft={draft} valid={valid} />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="mx-auto max-w-2xl">
                  <h2 className="mb-4 font-serif text-xl font-bold text-ink">{rj.personalizeTitle}</h2>
                  <ReadingPreferencesForm draft={draft} onDraft={setDraft} prefs={prefs} onPrefs={setPrefs} />
                </div>
              )}

              {step === 3 && (
                <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                  <ReadingPlanReview draft={draft} prefs={prefs} onEdit={go} />
                  <div className="lg:sticky lg:top-24">
                    <ReadingPlanPreview draft={draft} valid={valid} />
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 hidden items-center justify-between gap-3 lg:flex">
              <button
                type="button"
                onClick={() => (step === 1 ? (existing ? setManaging(true) : undefined) : go((step - 1) as Step))}
                disabled={step === 1 && !existing}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-strong px-5 text-sm font-semibold text-ink-2 hover:border-[var(--accent)] disabled:invisible"
              >
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
                {rj.back}
              </button>
              <div className="flex items-center gap-3">
                {step === 3 && lastRead && !existing && (
                  <span className="text-xs text-ink-muted">{fmt(rj.resumeAt, { name: lastRead.surahName, n: lastRead.ayahNumber })}</span>
                )}
                <button type="button" onClick={next} disabled={!canNext} className={primary}>
                  {nextLabel}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
                </button>
              </div>
            </div>

            {/* Phones: back link in flow, forward action fixed above the bottom navigation. */}
            {step > 1 && (
              <button type="button" onClick={() => go((step - 1) as Step)} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--accent)] lg:hidden">
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
                {rj.back}
              </button>
            )}
            <MobileGoalActionBar summary={fmt(rj.mobileSummary, { name: planName(rj, draft.id) })} label={nextLabel} disabled={!canNext} onClick={next} />
          </>
        )}

        <QuranVersePanel rj={rj} arabic={verse.arabic} translation={verse.translation} />
      </main>
    </>
  );
}
