'use client';
import { fmt } from '@/lib/i18n/format';
import { useUi } from '@/components/i18n/LocaleProvider';

import Link from '@/components/i18n/LocaleLink';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getSurahPath } from '@/lib/surah-meta';
import {
  getLessonMotivation,
  getMotivation,
  getNextLessonSlug,
  lessonEstimateLabel,
  MASTERY_LABELS,
} from '@/lib/tajweed/motivation';
import { getTajweedLesson, getTajweedRule, type TajweedLessonSlug } from '@/lib/tajweed/rules';
import {
  getMasteryForSlug,
  useTajweedProgressStore,
} from '@/stores/tajweedProgressStore';
import { cn } from '@/lib/utils';
import { TajweedPracticeLoader } from './TajweedPracticeLoader';

type Props = { slug: TajweedLessonSlug };

/**
 * Calm lesson flow: start → guided sections with subtle checkpoints → completion.
 * No confetti, no competitive UI, and never interrupts the Quran reader.
 */
export function TajweedLessonExperience({ slug }: Props) {
  const lesson = getTajweedLesson(slug)!;
  const ui = useUi();
  const coach = ui.tajweedCoach;
  const tl = ui.tajweedLesson;
  const motivation = getLessonMotivation(slug, coach);
  const nextSlug = getNextLessonSlug(slug);
  const nextLesson = nextSlug ? getTajweedLesson(nextSlug) : null;

  const progress = useTajweedProgressStore((s) => s.progress[slug] ?? 0);
  const sessionStep = useTajweedProgressStore((s) => s.sessionStep[slug] ?? 0);
  const mastery = useTajweedProgressStore((s) => getMasteryForSlug(s, slug));
  const markOpened = useTajweedProgressStore((s) => s.markOpened);
  const markCheckpoint = useTajweedProgressStore((s) => s.markCheckpoint);
  const markPracticed = useTajweedProgressStore((s) => s.markPracticed);
  const markComplete = useTajweedProgressStore((s) => s.markComplete);
  const setSessionStep = useTajweedProgressStore((s) => s.setSessionStep);

  const [banner, setBanner] = useState<string | null>(null);
  const shownCheckpoints = useRef<Set<number>>(new Set());

  useEffect(() => {
    if (sessionStep >= 1) markOpened(slug);
  }, [slug, sessionStep, markOpened]);

  const stepPercent = useMemo(() => {
    if (sessionStep >= 4 || mastery === 'reviewed') return 100;
    if (sessionStep <= 0) return progress;
    return Math.max(progress, sessionStep * 25);
  }, [sessionStep, progress, mastery]);

  const raiseCheckpoint = (pct: 25 | 50 | 75) => {
    if (shownCheckpoints.current.has(pct)) return;
    shownCheckpoints.current.add(pct);
    markCheckpoint(slug, pct);
    const state =
      pct === 25 ? 'quarter_complete' : pct === 50 ? 'half_complete' : 'almost_complete';
    setBanner(getMotivation({ state, rule: slug }, coach));
  };

  const startLesson = () => {
    setSessionStep(slug, 1);
    markOpened(slug);
    setBanner(getMotivation({ state: 'lesson_started', rule: slug }, coach));
  };

  const goStep = (step: number) => {
    setSessionStep(slug, step);
    if (step === 2) raiseCheckpoint(25);
    if (step === 3) raiseCheckpoint(50);
    if (step === 4) {
      raiseCheckpoint(75);
      markComplete(slug);
      setBanner(getMotivation({ state: 'lesson_completed', rule: slug }, coach));
    }
  };

  const dots = [0, 1, 2, 3, 4].map((i) => (
    <span
      key={i}
      className={cn(
        'inline-block h-2.5 w-2.5 rounded-full',
        stepPercent >= i * 25 ? 'bg-[var(--accent)]' : 'bg-line',
      )}
      aria-hidden
    />
  ));

  if (sessionStep === 0 && mastery !== 'reviewed') {
    return (
      <div className="mt-8 space-y-4">
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
            {tl.todaysTajweed}
          </p>
          <h2 className="mt-2 text-2xl font-bold text-ink">{lesson.name}</h2>
          <p className="font-arabic text-xl text-ink-3" lang="ar" dir="rtl">
            {lesson.nameArabic}
          </p>
          {lessonEstimateLabel(slug, coach) && (
            <p className="mt-2 text-sm text-ink-muted">{lessonEstimateLabel(slug, coach)}</p>
          )}
          <div className="mt-5 space-y-3 text-sm text-ink-2">
            <p>
              <span className="font-semibold text-ink">{tl.goal}</span>
              {motivation.objective}
            </p>
            <p>
              <span className="font-semibold text-ink">{tl.whyItMatters}</span>
              {motivation.whyItMatters}
            </p>
            <p className="rounded-xl bg-surface-2 px-4 py-3 text-ink-3">
              {motivation.encourage}
            </p>
          </div>
          <button
            type="button"
            onClick={startLesson}
            className="mt-6 inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-brand-contrast hover:opacity-90"
          >
            {tl.startLesson}
          </button>
        </div>
      </div>
    );
  }

  if (sessionStep >= 4 || (mastery === 'reviewed' && sessionStep === 0)) {
    return (
      <div className="mt-8 space-y-5">
        <div className="rounded-2xl border border-brand/20 bg-brand/[0.06] p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand">
            {tl.lessonComplete}
          </p>
          <h2 className="mt-2 text-2xl font-bold text-ink">
            {lesson.name} ✓
          </h2>
          <ul className="mt-4 space-y-1.5 text-sm text-ink-2">
            <li>{tl.explanationItem}</li>
            <li>{tl.listeningItem}</li>
            <li>{tl.examplesItem}</li>
          </ul>
          <p className="mt-4 rounded-xl bg-surface/80 px-4 py-3 text-sm text-ink-2">
            {getMotivation({ state: 'lesson_completed', rule: slug }, coach)}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={getSurahPath(lesson.exampleRefs[0]?.surah ?? 1)}
              onClick={() => markPracticed(slug, lesson.exampleRefs.length || 1)}
              className="rounded-full border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:border-[var(--accent)]"
            >
              {tl.reviewExamples}
            </Link>
            {nextLesson && (
              <Link
                href={`/tajweed/${nextLesson.slug}`}
                className="rounded-full bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-brand-contrast hover:opacity-90"
              >
                {fmt(tl.nextLesson, { name: nextLesson.name })}
              </Link>
            )}
          </div>
        </div>
        <LessonBody
          slug={slug}
          banner={null}
          stepPercent={100}
          dots={dots}
          onPractice={() => markPracticed(slug)}
        />
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3">
        <div>
          <p className="text-xs font-semibold text-ink-faint">{tl.progress}</p>
          <div className="mt-1 flex items-center gap-1.5" aria-label={fmt(tl.percentComplete, { n: Math.round(stepPercent) })}>
            {dots}
            <span className="ms-2 text-sm font-semibold text-ink-2">{Math.round(stepPercent)}%</span>
          </div>
        </div>
        <span className="rounded-full bg-surface-3 px-3 py-1 text-xs font-semibold text-ink-3">
          {coach.mastery[mastery]}
        </span>
      </div>

      {banner && (
        <p
          role="status"
          className="rounded-xl border border-line bg-surface-2 px-4 py-3 text-sm text-ink-2"
        >
          {banner}
        </p>
      )}

      {sessionStep === 1 && (
        <Section
          title={tl.explanation}
          actionLabel={tl.continue}
          onAction={() => goStep(2)}
        >
          <p>{lesson.summary}</p>
          <p className="mt-3 text-sm text-ink-3">
            <span className="font-semibold text-ink">{tl.whyItMatters}</span>
            {motivation.whyItMatters}
          </p>
          <p className="mt-3 text-sm text-ink-3">
            <span className="font-semibold text-ink">{tl.goal}</span>
            {motivation.objective}
          </p>
        </Section>
      )}

      {sessionStep === 2 && (
        <Section title={tl.pronunciationTitle} actionLabel={tl.continue} onAction={() => goStep(3)}>
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-faint">
                {tl.pronunciation}
              </h3>
              <p className="mt-1">{lesson.pronunciation}</p>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-faint">
                {tl.whenItOccurs}
              </h3>
              <p className="mt-1">{lesson.when}</p>
            </div>
            <p className="rounded-xl bg-surface-2 px-4 py-3 text-sm text-ink-3">
              {motivation.encourage}
            </p>
          </div>
        </Section>
      )}

      {sessionStep === 3 && (
        <Section
          title={tl.practiceTitle}
          actionLabel={tl.completeLesson}
          onAction={() => goStep(4)}
        >
          <p className="text-sm text-ink-3">
            {tl.practiceBody}
          </p>
          <ul className="mt-4 space-y-2">
            {lesson.relatedRuleIds.map((id) => {
              const rule = getTajweedRule(id);
              if (!rule) return null;
              return (
                <li key={id} className="flex items-center gap-3 rounded-xl border border-line-subtle px-3 py-2">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: rule.color }} />
                  <span className="text-sm font-medium text-ink">{rule.name}</span>
                </li>
              );
            })}
          </ul>
          <ul className="mt-4 space-y-2">
            {lesson.exampleRefs.map((ex) => (
              <li key={`${ex.surah}:${ex.ayah}`}>
                <Link
                  href={getSurahPath(ex.surah)}
                  onClick={() => markPracticed(slug, 1)}
                  className="block rounded-xl border border-line px-4 py-3 text-sm hover:border-[var(--accent)]"
                >
                  <span className="font-semibold text-[var(--accent)]">
                    {fmt(tl.surahAyah, { surah: ex.surah, ayah: ex.ayah })}
                  </span>
                  <span className="mt-1 block text-ink-3">{ex.note}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t border-line pt-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-3">
              {tl.reciteFeedback}
            </p>
            <TajweedPracticeLoader
              exampleRefs={lesson.exampleRefs}
              lessonSlug={slug}
              relatedRuleIds={lesson.relatedRuleIds}
              onPracticed={() => markPracticed(slug, 1)}
            />
          </div>
        </Section>
      )}
    </div>
  );
}

function Section({
  title,
  children,
  actionLabel,
  onAction,
}: {
  title: string;
  children: React.ReactNode;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      <div className="mt-3 text-ink-2 leading-relaxed">{children}</div>
      <button
        type="button"
        onClick={onAction}
        className="mt-5 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-brand-contrast hover:opacity-90"
      >
        {actionLabel}
      </button>
    </section>
  );
}

function LessonBody({
  slug,
  banner,
  stepPercent,
  dots,
  onPractice,
}: {
  slug: TajweedLessonSlug;
  banner: string | null;
  stepPercent: number;
  dots: React.ReactNode;
  onPractice: () => void;
}) {
  const lesson = getTajweedLesson(slug)!;
  const ui = useUi();
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-ink-muted">
        {dots}
        <span>{stepPercent}%</span>
      </div>
      {banner}
      <p className="text-sm text-ink-3">{lesson.summary}</p>
      <button
        type="button"
        onClick={onPractice}
        className="text-sm font-semibold text-[var(--accent)] hover:underline"
      >
        {ui.tajweedLesson.countPractice}
      </button>
    </div>
  );
}
