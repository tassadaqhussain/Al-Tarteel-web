'use client';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';

import Link from '@/components/i18n/LocaleLink';
import { useEffect, useMemo, useState } from 'react';
import { motivationApi, quranApi } from '@/lib/api';
import { cleanTranslationText } from '@/lib/clean-translation';
import { getSurahPath, getSurahMeta } from '@/lib/surah-meta';
import { useSettingsStore } from '@/stores/settingsStore';
import { useAuthStore } from '@/stores/authStore';
import { useDailyMotivationStore } from '@/stores/dailyMotivationStore';
import {
  suggestContinueSlug,
} from '@/lib/tajweed/motivation';
import { TAJWEED_LESSONS } from '@/lib/tajweed/rules';
import {
  getMasteryForSlug,
  useTajweedProgressStore,
} from '@/stores/tajweedProgressStore';
import {
  ayahOfTheDayRef,
  DAILY_GOAL_OPTIONS,
  localDateKey,
  tajweedOfTheDaySlug,
  type MotivationLocale,
} from '@/lib/daily-motivation/messages';
import { buildDailyPool } from '@/lib/daily-motivation/pool';
import {
  AUTOMATIC_MOTIVATION,
  pickDailyEntry,
  type MotivationConfig,
} from '@/lib/daily-motivation/rotation';
import { SOFT_DAILY_GOAL } from '@/stores/dailyMotivationStore';
import { cn } from '@/lib/utils';
import { useT } from '@/lib/i18n';

type Variant = 'full' | 'compact' | 'reader';

type Props = {
  variant?: Variant;
  className?: string;
  /** Show Ayah of the Day (fetched from canonical API). */
  showAyahOfDay?: boolean;
  showTajweedOfDay?: boolean;
  showGoalPicker?: boolean;
};

/**
 * Peaceful Daily Motivation card.
 * The message changes by itself each day (admins can pin or hide it).
 * The call to action below it follows: unfinished reading → tajweed in progress → daily goal.
 */
export function DailyMotivation({
  variant = 'full',
  className,
  showAyahOfDay = true,
  showTajweedOfDay = true,
  showGoalPicker = false,
}: Props) {
  const { t } = useT();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const lastRead = useSettingsStore((s) => s.lastRead);
  const appLocale = useAppLocale();
  const daily = useUi().daily;
  const locale: MotivationLocale =
    appLocale === 'ur' || appLocale === 'ar' ? appLocale : 'en';
  const goalLabel = (opt: (typeof DAILY_GOAL_OPTIONS)[number]) =>
    locale !== 'en'
      ? opt.label[locale]
      : daily.goals[`${opt.type}_${opt.value}` as keyof typeof daily.goals] || opt.label.en;

  const timezone = useDailyMotivationStore((s) => s.timezone);
  const goal = useDailyMotivationStore((s) => s.goal);
  const progress = useDailyMotivationStore((s) => s.progress);
  const ensureToday = useDailyMotivationStore((s) => s.ensureToday);
  const setGoal = useDailyMotivationStore((s) => s.setGoal);
  const syncFromServer = useDailyMotivationStore((s) => s.syncFromServer);

  const tajweedStore = useTajweedProgressStore();
  const dateKey = localDateKey(timezone);

  const [ayahCard, setAyahCard] = useState<{
    surah: number;
    ayah: number;
    textUthmani: string;
    translation?: string;
    surahName: string;
  } | null>(null);

  // undefined while loading, so a hidden or pinned message never flashes the wrong text.
  const [config, setConfig] = useState<MotivationConfig | undefined>(undefined);

  useEffect(() => {
    if (variant === 'reader') return;
    let cancelled = false;
    motivationApi
      .daily(appLocale)
      // API unreachable: keep rotating the built-in messages.
      .catch(() => AUTOMATIC_MOTIVATION)
      .then((next) => {
        if (!cancelled) setConfig(next);
      });
    return () => {
      cancelled = true;
    };
  }, [appLocale, variant]);

  useEffect(() => {
    ensureToday();
    if (isAuthenticated) void syncFromServer();
  }, [ensureToday, isAuthenticated, syncFromServer]);

  useEffect(() => {
    if (!showAyahOfDay || variant === 'reader') return;
    const ref = ayahOfTheDayRef(dateKey);
    let cancelled = false;
    (async () => {
      try {
        const [ayah, surah] = await Promise.all([
          quranApi.ayah(ref.surah, ref.ayah, { translations: 'en-sahih-international' }),
          quranApi.surah(ref.surah),
        ]);
        if (cancelled) return;
        setAyahCard({
          surah: ref.surah,
          ayah: ref.ayah,
          textUthmani: ayah.textUthmani,
          translation: ayah.translations?.[0]?.text
            ? cleanTranslationText(ayah.translations[0].text)
            : undefined,
          surahName: surah.nameSimple,
        });
      } catch {
        // try Al-Fatihah 1 as safe verified fallback
        try {
          const ayah = await quranApi.ayah(1, 1, { translations: 'en-sahih-international' });
          if (cancelled) return;
          setAyahCard({
            surah: 1,
            ayah: 1,
            textUthmani: ayah.textUthmani,
            translation: ayah.translations?.[0]?.text
            ? cleanTranslationText(ayah.translations[0].text)
            : undefined,
            surahName: 'Al-Fatihah',
          });
        } catch {
          /* no ayah card */
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [dateKey, showAyahOfDay, variant]);

  const masteryMap = useMemo(
    () =>
      Object.fromEntries(
        TAJWEED_LESSONS.map((l) => [l.slug, getMasteryForSlug(tajweedStore, l.slug)]),
      ),
    [tajweedStore],
  );

  const continueTajweed = suggestContinueSlug(masteryMap as Parameters<typeof suggestContinueSlug>[0]);
  const tajweedInProgress = TAJWEED_LESSONS.some((l) => {
    const m = masteryMap[l.slug as keyof typeof masteryMap];
    return m === 'learning' || m === 'practicing';
  });

  const priority: 'continue_reading' | 'tajweed' | 'goal' = lastRead
    ? 'continue_reading'
    : !(goal && !progress.goalCompleted) && isAuthenticated && tajweedInProgress
      ? 'tajweed'
      : 'goal';

  const motivation = config
    ? pickDailyEntry(buildDailyPool(locale, daily.messages, config.messages), dateKey, config)
    : null;

  const tjSlug = tajweedOfTheDaySlug(dateKey);
  const tjLesson = TAJWEED_LESSONS.find((l) => l.slug === (tajweedInProgress ? continueTajweed : tjSlug));

  const displayGoal = goal ?? SOFT_DAILY_GOAL;
  const goalIsSoft = !goal;
  const goalTarget = displayGoal.goalValue;
  const goalCurrent =
    displayGoal.goalType === 'read_minutes'
      ? progress.minutesRead
      : displayGoal.goalType === 'tajweed_rule'
        ? progress.tajweedPracticed
          ? 1
          : 0
        : progress.ayahsRead;
  const goalPct = Math.min(100, Math.round((Number(goalCurrent) / Math.max(1, goalTarget)) * 100));
  const goalComplete = goal
    ? progress.goalCompleted
    : goalCurrent >= goalTarget;

  const continueHref = lastRead
    ? (lastRead.ayahNumber
        ? `${getSurahPath(lastRead.surahNumber)}#ayah-number-${lastRead.ayahNumber}`
        : getSurahPath(lastRead.surahNumber))
    : getSurahPath(2);
  const continueLabel = lastRead
    ? `${getSurahMeta(lastRead.surahNumber, lastRead.surahName).nameSimple} — ${lastRead.surahNumber}:${lastRead.ayahNumber}`
    : t('startWithAlBaqarah');

  if (variant === 'reader') {
    if (goalComplete || (!goal && goalCurrent === 0)) return null;
    return (
      <div
        className={cn(
          'mx-auto mb-3 flex max-w-4xl items-center justify-between gap-3 rounded-xl border border-line bg-surface/90 px-3 py-2 text-sm',
          className,
        )}
      >
        <p className="min-w-0 truncate text-ink-3">
          {goalIsSoft ? t('suggestedToday') : t('todaysGoal')} · {goalCurrent}/{goalTarget}
        </p>
        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-surface-3">
          <div className="h-full bg-[var(--accent)]" style={{ width: `${goalPct}%` }} />
        </div>
      </div>
    );
  }

  return (
    <section
      className={cn(
        'w-full',
        variant === 'full' && showAyahOfDay && ayahCard
          ? 'grid items-stretch gap-5 lg:grid-cols-2'
          : '',
        className
      )}
    >
      <div
        className={cn(
          'flex flex-col justify-between rounded-2xl border border-line bg-surface shadow-sm',
          variant === 'compact' ? 'px-4 py-4' : 'px-5 py-6 sm:px-7 sm:py-7',
        )}
      >
        {config?.enabled !== false && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
              {t('todaysMotivation')}
            </p>
            <p className="mt-2 min-h-7 text-base leading-relaxed text-ink-2 sm:text-lg" dir="auto">
              {motivation ? `“${motivation.entry.text}”` : null}
            </p>
            <p className="mt-1 text-[11px] text-ink-faint">{t('motivationDisclaimer')}</p>
          </div>
        )}

        {/* Primary CTA */}
        <div className="mt-5 rounded-xl bg-surface-2 px-4 py-4">
          {priority === 'continue_reading' ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">
                {t('continueReading')}
              </p>
              <p className="mt-1 font-semibold text-ink">{continueLabel}</p>
              <Link
                href={continueHref}
                className="mt-3 inline-flex rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-bold text-brand-contrast hover:opacity-90"
              >
                {t('continueReading')}
              </Link>
            </>
          ) : priority === 'tajweed' && tjLesson ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">
                {t('continueTajweed')}
              </p>
              <p className="mt-1 font-semibold text-ink">{tjLesson.name}</p>
              <Link
                href={`/tajweed/${tjLesson.slug}`}
                className="mt-3 inline-flex rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-bold text-brand-contrast hover:opacity-90"
              >
                {t('continueTajweed')}
              </Link>
            </>
          ) : (
            <>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">
                {t('todaysGoal')}
              </p>
              <p className="mt-1 font-semibold text-ink">
                {(() => {
                  const opt = DAILY_GOAL_OPTIONS.find(
                    (o) => o.type === displayGoal.goalType && o.value === displayGoal.goalValue,
                  );
                  return opt ? goalLabel(opt) : '';
                })() || t('readNAyahs').replace('{n}', String(displayGoal.goalValue))}
              </p>
              <Link
                href={continueHref}
                className="mt-3 inline-flex rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-bold text-brand-contrast hover:opacity-90"
              >
                {t('startReading')}
              </Link>
            </>
          )}
        </div>

        {/* Goal progress — soft local suggestion until a goal is confirmed */}
        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-medium text-ink-2">
              {goalComplete && goalCurrent > goalTarget ? (
                <bdi>{daily.goalMet}</bdi>
              ) : goalComplete ? (
                t('todaysGoalDone')
              ) : goalIsSoft ? (
                t('suggestedToday')
              ) : (
                t('todaysGoal')
              )}
            </span>
            <span className="text-ink-muted">
              {goalComplete && goalCurrent > goalTarget ? (
                <bdi dir="ltr">
                  {goalCurrent}{' '}
                  {displayGoal.goalType === 'read_minutes' ? 'min' : 'ayahs'} read today (goal{' '}
                  {goalTarget})
                </bdi>
              ) : (
                <>
                  {goalCurrent} / {goalTarget}
                  {displayGoal.goalType === 'read_minutes'
                    ? t('unitMin')
                    : displayGoal.goalType.includes('ayah') ||
                        displayGoal.goalType === 'read_ayahs' ||
                        displayGoal.goalType === 'read_page'
                      ? t('unitAyahs')
                      : ''}
                </>
              )}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-3">
            <div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${goalPct}%` }} />
          </div>
          {goalComplete && (
            <p className="mt-2 text-sm text-ink-3">{t('goalCompleteBody')}</p>
          )}
          {goalIsSoft && isAuthenticated && (
            <p className="mt-2 text-xs text-ink-faint">{t('optionalDailyGoalHint')}</p>
          )}
        </div>

        {showGoalPicker && isAuthenticated && (
          <div className="mt-4 border-t border-line-subtle pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">
              {t('chooseDailyGoal')}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {DAILY_GOAL_OPTIONS.map((opt) => {
                const active = goal?.goalType === opt.type && goal.goalValue === opt.value;
                return (
                  <button
                    key={`${opt.type}-${opt.value}`}
                    type="button"
                    onClick={() => setGoal({ goalType: opt.type, goalValue: opt.value })}
                    className={cn(
                      'rounded-md border px-3 py-1.5 text-xs font-semibold transition',
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]'
                        : 'border-line text-ink-3 hover:border-[var(--accent)]',
                    )}
                  >
                    {goalLabel(opt)}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {variant === 'full' && showAyahOfDay && ayahCard && (
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface px-5 py-6 shadow-sm sm:px-7 sm:py-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
              {t('ayahOfTheDay')}
            </p>
            <p
              className="mt-5 text-center font-arabic text-2xl leading-loose text-ink sm:text-3xl"
              dir="rtl"
              lang="ar"
              translate="no"
            >
              {ayahCard.textUthmani}
            </p>
            {ayahCard.translation && (
              <p
                className="mx-auto mt-3 max-w-2xl text-center text-sm leading-relaxed text-ink-3 sm:text-base"
                dir={/[\u0600-\u06FF]/.test(ayahCard.translation) ? 'rtl' : 'ltr'}
                lang={/[\u0600-\u06FF]/.test(ayahCard.translation) ? undefined : 'en'}
              >
                {ayahCard.translation}
              </p>
            )}
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-line-subtle pt-4">
            <p className="text-sm font-semibold text-ink-muted">
              <bdi dir="ltr">
                {ayahCard.surahName} · {ayahCard.surah}:{ayahCard.ayah}
              </bdi>
            </p>
            <Link
              href={getSurahPath(ayahCard.surah)}
              className="rounded-md border border-line bg-surface-2 px-4 py-2 text-xs font-bold text-ink transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {t('readInQuran')}
            </Link>
          </div>
        </div>
      )}

      {variant === 'full' && showTajweedOfDay && tjLesson && (
        <div className="mt-4 rounded-2xl border border-line bg-surface px-5 py-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
            {t('todaysTajweed')}
          </p>
          <p className="mt-2 text-lg font-bold text-ink" lang="en" dir="ltr">
            {tjLesson.name}
          </p>
          <p className="mt-1 text-sm text-ink-3">{t('listenTajweedHint')}</p>
          <Link
            href={`/tajweed/${tjLesson.slug}`}
            className="mt-3 inline-flex rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-bold text-brand-contrast hover:opacity-90"
          >
            {t('learnNamed').replace('{name}', tjLesson.name)}
          </Link>
        </div>
      )}
    </section>
  );
}
