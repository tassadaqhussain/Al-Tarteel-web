import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { normalizeTranslationSlug, normalizeTranslationSlugs, setTranslationCookie } from '@/lib/translation-preference';

export type FontSize = 'sm' | 'md' | 'lg' | 'xl';
export type ReadingMode = 'paged' | 'continuous';
export type MushafType = 'uthmani' | 'indopak' | 'simple';
export type ExperienceMode = 'default' | 'kids' | 'elderly';
/** Quran.com-style reading layout for the surah reader. */
export type ReaderViewMode = 'verse' | 'arabic' | 'translation';

/** Reader page surface; light/dark come from the site theme. */
export type ReaderSurface = 'default' | 'sepia';

export type ReadingGoalId = 'minutes-10' | 'days-30' | 'year' | 'custom';

export type UiLocale =
  | 'en'
  | 'ar'
  | 'bn'
  | 'fa'
  | 'fr'
  | 'hi'
  | 'id'
  | 'it'
  | 'nl'
  | 'pt'
  | 'ps'
  | 'ru'
  | 'sq'
  | 'th'
  | 'tr'
  | 'ur'
  | 'zh'
  | 'ms'
  | 'es'
  | 'sw'
  | 'vi';

/** Locales Quran.com exposes for word-by-word meaning (not full UI). */
export const WORD_BY_WORD_LOCALES = [
  { code: 'en' as const, label: 'English' },
  { code: 'ur' as const, label: 'Urdu' },
  { code: 'bn' as const, label: 'Bengali' },
  { code: 'id' as const, label: 'Indonesian' },
  { code: 'tr' as const, label: 'Turkish' },
  { code: 'fa' as const, label: 'Persian' },
  { code: 'hi' as const, label: 'Hindi' },
];

export type PlanUnit = 'minutes' | 'ayahs' | 'pages';
export type PlanTime = 'fajr' | 'day' | 'maghrib' | 'sleep' | 'custom' | 'anytime';

/** Optional details of a reading plan; older stored goals simply lack this. */
export interface ReadingPlanDetails {
  unit?: PlanUnit;
  amount?: number;
  /** Reading days, 0 = Sunday … 6 = Saturday. */
  days: number[];
  time: PlanTime;
  /** HH:MM, only when time === 'custom'. */
  customTime?: string;
  /** Optional completion date (YYYY-MM-DD) for custom goals. */
  targetDate?: string;
  paused?: boolean;
}

export interface ReadingGoal {
  id: ReadingGoalId;
  title: string;
  startedAt: number;
  plan?: ReadingPlanDetails;
}

export interface LastRead {
  surahNumber: number;
  surahName: string;
  surahNameArabic?: string;
  ayahNumber: number;
  page?: number;
  timestamp: number;
}

export interface SettingsState {
  // Reader display
  fontSize: FontSize;
  mushafLines: number;
  mushafType: MushafType;
  readingMode: ReadingMode;
  readerViewMode: ReaderViewMode;
  showTranslation: boolean;
  showTransliteration: boolean;
  showWordByWord: boolean;
  showTajweedRules: boolean;
  copyVerseAsGlyphs: boolean;
  translationFontSize: FontSize;
  wordByWordFontSize: FontSize;
  wordByWordDisplay: 'tooltip' | 'inline';
  wordByWordShowTranslation: boolean;
  wordByWordShowTransliteration: boolean;
  wordByWordLocale: UiLocale;
  wordClickPlayAudio: boolean;
  /** Speak the word meaning in the selected WBW language (browser TTS). */
  wordClickSpeakMeaning: boolean;

  autoScroll: boolean;
  highlightActiveAyah: boolean;
  readerSurface: ReaderSurface;

  // Translations / Tafsir
  translationSlugs: string[]; // e.g. ['en-sahih-international', 'ur-maududi']
  tafsirSlug: string | null;

  // Audio
  reciterSlug: string | null;
  /** Spoken translation reciter; plays after each Arabic verse when set. */
  translationReciterSlug: string | null;

  // Reading history
  lastRead: LastRead | null;
  recentSurahs: number[]; // surah numbers, most recent first (max 10)

  // Goals
  readingGoal: ReadingGoal | null;

  // UI language (display preference)
  uiLocale: UiLocale;

  // Experience Mode profile (Default, Kids, Elderly)
  experienceMode: ExperienceMode;

  // Learning plans progress: planSlug -> completed day numbers
  learningProgress: Record<string, number[]>;
  /** planSlug -> the lesson the learner last opened (position only; never completes a day). */
  learningLast: Record<string, number>;
  /** Plans the learner saved for later. */
  learningSaved: string[];
  /** `${planSlug}:${day}` -> private lesson note, kept on this device. */
  learningNotes: Record<string, string>;

  // Quran in a Year progress tracking
  quranYearTracking: boolean;
  quranYearCompletedWeeks: number[];

  // Actions
  setFontSize: (size: FontSize) => void;
  setMushafLines: (lines: number) => void;
  setMushafType: (type: MushafType) => void;
  setReadingMode: (mode: ReadingMode) => void;
  setReaderViewMode: (mode: ReaderViewMode) => void;
  setShowTranslation: (v: boolean) => void;
  setShowTransliteration: (v: boolean) => void;
  setShowWordByWord: (v: boolean) => void;
  setShowTajweedRules: (v: boolean) => void;
  setCopyVerseAsGlyphs: (v: boolean) => void;
  setTranslationFontSize: (v: FontSize) => void;
  setWordByWordFontSize: (v: FontSize) => void;
  setWordByWordDisplay: (v: 'tooltip' | 'inline') => void;
  setWordByWordShowTranslation: (v: boolean) => void;
  setWordByWordShowTransliteration: (v: boolean) => void;
  setWordByWordLocale: (v: UiLocale) => void;
  setWordClickPlayAudio: (v: boolean) => void;
  setWordClickSpeakMeaning: (v: boolean) => void;
  setAutoScroll: (v: boolean) => void;
  setHighlightActiveAyah: (v: boolean) => void;
  setReaderSurface: (v: ReaderSurface) => void;
  setTranslationSlugs: (slugs: string[]) => void;
  toggleTranslationSlug: (slug: string) => void;
  setTafsirSlug: (slug: string | null) => void;
  setReciterSlug: (slug: string | null) => void;
  setTranslationReciterSlug: (slug: string | null) => void;
  setLastRead: (ref: LastRead) => void;
  addRecentSurah: (number: number) => void;
  setReadingGoal: (goal: ReadingGoal | null) => void;
  setUiLocale: (locale: UiLocale) => void;
  setExperienceMode: (mode: ExperienceMode) => void;
  toggleLearningDay: (planSlug: string, day: number) => void;
  setLearningLast: (planSlug: string, day: number) => void;
  toggleLearningSaved: (planSlug: string) => void;
  setLearningNote: (planSlug: string, day: number, text: string) => void;
  setQuranYearTracking: (v: boolean) => void;
  toggleQuranYearWeek: (week: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      fontSize: 'md',
      mushafLines: 15,
      mushafType: 'uthmani',
      readingMode: 'paged',
      readerViewMode: 'verse',
      showTranslation: true,
      showTransliteration: false,
      showWordByWord: true,
      showTajweedRules: false,
      copyVerseAsGlyphs: false,
      translationFontSize: 'md',
      wordByWordFontSize: 'md',
      wordByWordDisplay: 'tooltip',
      wordByWordShowTranslation: true,
      wordByWordShowTransliteration: true,
      wordByWordLocale: 'ur',
      wordClickPlayAudio: true,
      wordClickSpeakMeaning: true,
      autoScroll: true,
      highlightActiveAyah: true,
      readerSurface: 'default',
      translationSlugs: [],
      tafsirSlug: null,
      reciterSlug: null,
      translationReciterSlug: null,
      lastRead: null,
      recentSurahs: [],
      readingGoal: null,
      uiLocale: 'en',
      experienceMode: 'default',
      learningProgress: {},
      learningLast: {},
      learningSaved: [],
      learningNotes: {},
      quranYearTracking: false,
      quranYearCompletedWeeks: [],

      setFontSize: (fontSize) => set({ fontSize }),
      setMushafLines: (mushafLines) => set({ mushafLines }),
      setMushafType: (mushafType) => set({ mushafType }),
      setReadingMode: (readingMode) => set({ readingMode }),
      setReaderViewMode: (readerViewMode) => set({ readerViewMode }),
      setShowTranslation: (showTranslation) => set({ showTranslation }),
      setShowTransliteration: (showTransliteration) => set({ showTransliteration }),
      setShowWordByWord: (showWordByWord) => set({ showWordByWord }),
      setShowTajweedRules: (showTajweedRules) => set({ showTajweedRules }),
      setCopyVerseAsGlyphs: (copyVerseAsGlyphs) => set({ copyVerseAsGlyphs }),
      setTranslationFontSize: (translationFontSize) => set({ translationFontSize }),
      setWordByWordFontSize: (wordByWordFontSize) => set({ wordByWordFontSize }),
      setWordByWordDisplay: (wordByWordDisplay) => set({ wordByWordDisplay }),
      setWordByWordShowTranslation: (wordByWordShowTranslation) => set({ wordByWordShowTranslation }),
      setWordByWordShowTransliteration: (wordByWordShowTransliteration) => set({ wordByWordShowTransliteration }),
      setWordByWordLocale: (wordByWordLocale) => set({ wordByWordLocale }),
      setWordClickPlayAudio: (wordClickPlayAudio) => set({ wordClickPlayAudio }),
      setWordClickSpeakMeaning: (wordClickSpeakMeaning) => set({ wordClickSpeakMeaning }),

      setAutoScroll: (autoScroll) => set({ autoScroll }),
      setHighlightActiveAyah: (highlightActiveAyah) => set({ highlightActiveAyah }),
      setReaderSurface: (readerSurface) => set({ readerSurface }),

      setTranslationSlugs: (translationSlugs) => {
        const next = normalizeTranslationSlugs(translationSlugs);
        set({ translationSlugs: next });
        setTranslationCookie(next);
      },
      toggleTranslationSlug: (slug) => {
        const { translationSlugs } = get();
        const normalized = normalizeTranslationSlug(slug);
        const has = translationSlugs.includes(normalized);
        const next = normalizeTranslationSlugs(
          has ? translationSlugs.filter((s) => s !== normalized) : [...translationSlugs, normalized],
        );
        set({ translationSlugs: next });
        setTranslationCookie(next);
      },

      setTafsirSlug: (tafsirSlug) => set({ tafsirSlug }),
      setReciterSlug: (reciterSlug) => set({ reciterSlug }),
      setTranslationReciterSlug: (translationReciterSlug) => set({ translationReciterSlug }),

      setLastRead: (ref) => set({ lastRead: ref }),
      addRecentSurah: (number) => {
        const { recentSurahs } = get();
        const filtered = recentSurahs.filter((n) => n !== number);
        set({ recentSurahs: [number, ...filtered].slice(0, 10) });
      },
      setReadingGoal: (readingGoal) => set({ readingGoal }),
      setUiLocale: (uiLocale) => set({ uiLocale }),
      setExperienceMode: (experienceMode) => set({ experienceMode }),
      toggleLearningDay: (planSlug, day) => {
        const current = get().learningProgress[planSlug] ?? [];
        const has = current.includes(day);
        const next = has ? current.filter((d) => d !== day) : [...current, day].sort((a, b) => a - b);
        set({
          learningProgress: {
            ...get().learningProgress,
            [planSlug]: next,
          },
        });
      },
      setLearningLast: (planSlug, day) => {
        if (get().learningLast[planSlug] === day) return;
        set({ learningLast: { ...get().learningLast, [planSlug]: day } });
      },
      toggleLearningSaved: (planSlug) => {
        const saved = get().learningSaved;
        set({
          learningSaved: saved.includes(planSlug) ? saved.filter((s) => s !== planSlug) : [...saved, planSlug],
        });
      },
      setLearningNote: (planSlug, day, text) => {
        const key = `${planSlug}:${day}`;
        const next = { ...get().learningNotes };
        if (text) next[key] = text;
        else delete next[key];
        set({ learningNotes: next });
      },
      setQuranYearTracking: (quranYearTracking) => set({ quranYearTracking }),
      toggleQuranYearWeek: (week) => {
        const current = get().quranYearCompletedWeeks;
        const has = current.includes(week);
        set({
          quranYearCompletedWeeks: has
            ? current.filter((w) => w !== week)
            : [...current, week].sort((a, b) => a - b),
          quranYearTracking: true,
        });
      },
    }),
    {
      name: 'al-tarteel-settings',
      // Persist everything except actions (Zustand handles this automatically)
      onRehydrateStorage: () => (state) => {
        if (!state?.translationSlugs?.length) return;
        const next = normalizeTranslationSlugs(state.translationSlugs);
        if (next.join(',') === state.translationSlugs.join(',')) return;
        state.translationSlugs = next;
        setTranslationCookie(next);
      },
    }
  )
);
