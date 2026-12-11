'use client';

import { useEffect, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Minus, Plus } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { audioApi, quranApi, type Reciter, type Translator } from '@/lib/api';
import { catalogTranslationReciters } from '@/lib/audio/translation-reciters';
import { useSettingsStore, WORD_BY_WORD_LOCALES, type FontSize, type MushafType } from '@/stores/settingsStore';
import { cn } from '@/lib/utils';
import { useT } from '@/lib/i18n';
import { useReaderCopy } from '@/components/i18n/useReaderCopy';
import { toContentLocale } from '@/lib/i18n/reader-ui-strings';
import { LOCALE_TEXT_TRANSLATION_SLUG } from '@/lib/i18n/locale-translation-slugs';
import { TranslationSheet } from './TranslationSheet';
import { ReciterSheet } from './ReciterSheet';
import { rebuildActivePlayback } from '@/lib/audio/playback';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useTheme } from '@/components/ThemeProvider';
import { AgeModeSelector } from '@/components/AgeModeSelector';
import { useReadingMode, type ReadingModeId } from './workspace/reading-mode';

type SettingsTab = 'reading' | 'arabic' | 'translation' | 'word';
const FONT_SIZES: FontSize[] = ['sm', 'md', 'lg', 'xl'];

interface Props { open: boolean; onOpenChange: (open: boolean) => void }

export function ReaderSettingsSheet({ open, onOpenChange }: Props) {
  const { locale, isRtl } = useT();
  const copy = useReaderCopy().settings;
  const scripts: { value: MushafType; label: string }[] = [
    { value: 'uthmani', label: copy.scriptUthmani },
    { value: 'indopak', label: copy.scriptIndoPak },
    { value: 'simple', label: copy.scriptTajweed },
  ];
  const [tab, setTab] = useState<SettingsTab>('reading');
  const ui = useUi();
  const w = ui.readerWorkspace;
  const { setTheme, resolved } = useTheme();
  const readerSurface = useSettingsStore((s) => s.readerSurface);
  const setReaderSurface = useSettingsStore((s) => s.setReaderSurface);
  const autoScroll = useSettingsStore((s) => s.autoScroll);
  const setAutoScroll = useSettingsStore((s) => s.setAutoScroll);
  const highlightActiveAyah = useSettingsStore((s) => s.highlightActiveAyah);
  const setHighlightActiveAyah = useSettingsStore((s) => s.setHighlightActiveAyah);
  const [mode, setMode] = useReadingMode();
  const appearance = resolved === 'dark' ? 'dark' : readerSurface === 'sepia' ? 'sepia' : 'light';
  const [reciters, setReciters] = useState<Reciter[]>([]);
  const [recitersOpen, setRecitersOpen] = useState(false);
  const [translationPickerOpen, setTranslationPickerOpen] = useState(false);
  const [translators, setTranslators] = useState<Translator[]>([]);
  const {
    fontSize, setFontSize, mushafLines, setMushafLines, mushafType, setMushafType,
    showTranslation, setShowTranslation, showWordByWord, setShowWordByWord,
    translationSlugs, setTranslationSlugs, reciterSlug, setReciterSlug,
    translationReciterSlug, setTranslationReciterSlug,
    showTajweedRules, setShowTajweedRules, copyVerseAsGlyphs, setCopyVerseAsGlyphs,
    translationFontSize, setTranslationFontSize,
    wordByWordFontSize, setWordByWordFontSize, wordByWordDisplay, setWordByWordDisplay,
    wordByWordShowTranslation, setWordByWordShowTranslation,
    wordByWordShowTransliteration, setWordByWordShowTransliteration,
    wordByWordLocale, setWordByWordLocale, wordClickPlayAudio, setWordClickPlayAudio,
    wordClickSpeakMeaning, setWordClickSpeakMeaning,
  } = useSettingsStore();

  useEffect(() => {
    if (!open) return;
    audioApi.reciters().then((data) => {
      const list = Array.isArray(data) ? data : [];
      const hasTranslations = list.some((item) => item.kind === 'translation');
      setReciters(hasTranslations ? list : [...list, ...catalogTranslationReciters()]);
    }).catch(() => setReciters(catalogTranslationReciters()));
    quranApi.translators().then((data) => setTranslators(Array.isArray(data) ? data : [])).catch(() => setTranslators([]));
  }, [open]);

  const fontIndex = FONT_SIZES.indexOf(fontSize);
  const activeReciter = reciters.find((r) => r.slug === reciterSlug && r.kind !== 'translation') || reciters.find((r) => r.isDefault) || reciters.find((r) => r.kind !== 'translation') || reciters[0];
  const activeTranslationReciter = reciters.find((r) => r.slug === translationReciterSlug);

  const reset = () => {
    const contentLocale = toContentLocale(locale);
    const defaultWordLocale = contentLocale === 'fa' ? 'fa' : contentLocale === 'ur' ? 'ur' : 'en';
    setMushafType('uthmani'); setFontSize('md'); setMushafLines(15);
    setReaderSurface('default'); setAutoScroll(true); setHighlightActiveAyah(true); setMode('translation');
    setShowTajweedRules(false); setCopyVerseAsGlyphs(false);
    setTranslationFontSize('md'); setWordByWordFontSize('md'); setWordByWordDisplay('tooltip');
    setWordByWordShowTranslation(true); setWordByWordShowTransliteration(false); setWordByWordLocale(defaultWordLocale); setWordClickPlayAudio(true); setWordClickSpeakMeaning(true);
    setShowTranslation(true); setShowWordByWord(false);
    setTranslationSlugs([LOCALE_TEXT_TRANSLATION_SLUG[contentLocale]]);
  };

  const selectedTranslationNames = translationSlugs.map((slug) => translators.find((item) => item.slug === slug)?.name || slug.replaceAll('-', ' '));
  const selectedTranslationSummary = selectedTranslationNames.length > 1
    ? copy.selectedSummaryMultiple(selectedTranslationNames[0], selectedTranslationNames.length - 1)
    : selectedTranslationNames[0] || copy.chooseTranslation;

  const selectTab = (value: SettingsTab) => {
    setTab(value);
    // Opening Word By Word is an explicit request to use the feature. Quran
    // text and word metadata are already loaded, so apply it immediately.
    if (value === 'word') setShowWordByWord(true);
    if (value === 'translation') setShowTranslation(true);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side={isRtl ? 'left' : 'right'} dir={isRtl ? 'rtl' : 'ltr'} className="flex w-full max-w-none flex-col bg-surface p-0 text-ink [&>button]:hidden sm:w-[460px] sm:max-w-[460px]">
        <SheetTitle className="sr-only">{copy.sheetTitle}</SheetTitle>
        <div className="grid grid-cols-4 border-b border-line" role="tablist" aria-label={copy.tablistLabel}>
          {([
            ['reading', w.readingTab], ['arabic', copy.tabArabic], ['translation', copy.tabTranslation], ['word', copy.tabWordByWord],
          ] as const).map(([value, label]) => (
            <button key={value} type="button" role="tab" aria-selected={tab === value} data-state={tab === value ? 'active' : 'inactive'} onPointerUp={(event) => { event.preventDefault(); selectTab(value); }} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectTab(value); } }} className={cn('touch-manipulation select-none border-b-2 px-1 py-5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-[-2px]', tab === value ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent text-ink-muted hover:text-ink')}>
              {label}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
          {tab === 'reading' && (
            <div className="space-y-6">
              <div>
                <p className="mb-3 text-lg font-medium">{w.readingMode}</p>
                <Segmented
                  options={[['translation', w.modeTranslation], ['mushaf', w.modeMushaf], ['words', w.modeWords], ['tajweed', w.modeTajweed]]}
                  value={mode}
                  onChange={(v) => setMode(v as ReadingModeId)}
                />
              </div>
              <div>
                <p className="mb-3 text-lg font-medium">{ui.settings.theme}</p>
                <Segmented
                  options={[['light', ui.settings.light], ['sepia', w.sepia], ['dark', ui.settings.dark]]}
                  value={appearance}
                  onChange={(v) => {
                    setTheme(v === 'dark' ? 'dark' : 'light');
                    setReaderSurface(v === 'sepia' ? 'sepia' : 'default');
                  }}
                />
              </div>
              <CheckSetting label={w.autoScroll} checked={autoScroll} onChange={setAutoScroll} />
              <CheckSetting label={w.highlightAyah} checked={highlightActiveAyah} onChange={setHighlightActiveAyah} />
              <CheckSetting label={copy.wordByWordTitle} checked={showWordByWord} onChange={setShowWordByWord} />
              <div>
                <p className="mb-3 text-lg font-medium">{ui.chrome.displaySettings}</p>
                <AgeModeSelector variant="dropdown" />
              </div>
            </div>
          )}
          {tab === 'arabic' && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-surface-2 p-4">
                <p className="text-sm text-ink-muted">{copy.preview}</p>
                <div className="my-3 h-px bg-line" />
                <div className="py-4 text-center">
                  <span className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm text-brand-contrast">{copy.previewWordMeaning}</span>
                  <p className="mt-4 font-arabic text-4xl leading-loose" dir="rtl">
                    {mushafType === 'simple' && copyVerseAsGlyphs && <span className="ml-2 text-3xl text-brand">۝</span>}
                    بِسْمِ ٱللَّهِ <span className={cn(showTajweedRules || mushafType !== 'simple' ? 'text-[var(--accent)]' : 'text-ink')}>ٱلرَّحْمَـٰنِ</span> ٱلرَّحِيمِ
                  </p>
                  <p className="mt-3 text-start text-xl leading-8 text-ink">{copy.previewTranslation}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 rounded-md bg-surface-3 p-1.5">
                {scripts.map((script) => (
                  <button
                    key={script.value}
                    type="button"
                    onClick={() => {
                      setMushafType(script.value);
                      if (script.value === 'simple') setShowTajweedRules(true);
                    }}
                    className={cn('rounded-md px-2 py-2.5 text-base transition', mushafType === script.value ? 'bg-surface font-medium text-ink shadow' : 'text-ink-muted')}
                  >
                    {script.label}
                  </button>
                ))}
              </div>

              <CheckSetting
                label={copy.showTajweedColors}
                checked={showTajweedRules}
                onChange={setShowTajweedRules}
              />
              <p className="text-sm text-ink-muted">
                {copy.tajweedNote}
              </p>

              {mushafType === 'simple' ? (
                <div className="space-y-5">
                  <CheckSetting label={copy.copyVerseAsGlyphs} checked={copyVerseAsGlyphs} onChange={setCopyVerseAsGlyphs} />
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <span className="text-lg font-medium">{copy.lines}</span>
                  <label className="relative">
                    <select value={mushafLines} onChange={(e) => setMushafLines(Number(e.target.value))} className="appearance-none rounded-lg bg-surface-3 py-3 ps-5 pe-12 text-lg outline-none">
                      {[10, 12, 15, 16].map((n) => <option key={n} value={n}>{copy.nLines(n)}</option>)}
                    </select>
                    <ChevronDown className="pointer-events-none absolute end-4 top-1/2 h-5 w-5 -translate-y-1/2" />
                  </label>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-lg font-medium">{copy.fontSize}</span>
                <div className="flex items-center gap-8">
                  <button type="button" disabled={fontIndex === 0} onClick={() => setFontSize(FONT_SIZES[Math.max(0, fontIndex - 1)])} className="p-2 disabled:opacity-30"><Minus /></button>
                  <span className="w-5 text-center text-xl">{fontIndex + 2}</span>
                  <button type="button" disabled={fontIndex === FONT_SIZES.length - 1} onClick={() => setFontSize(FONT_SIZES[Math.min(FONT_SIZES.length - 1, fontIndex + 1)])} className="p-2 disabled:opacity-30"><Plus /></button>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setRecitersOpen(true)}
                  className="flex w-full items-center justify-between rounded-2xl bg-surface-2 px-5 py-5 text-start ring-1 ring-transparent transition hover:bg-surface-3 focus-visible:ring-[var(--accent)]"
                >
                  <span className="pe-4">
                    <span className="block text-sm text-ink-muted">{copy.selectedReciter}</span>
                    <span className="mt-1 block text-lg font-bold">
                      {activeReciter?.name || copy.chooseReciter}
                      {activeReciter?.style ? ` · ${activeReciter.style}` : ''}
                    </span>
                  </span>
                  <ChevronRight className="shrink-0 text-ink-muted rtl:rotate-180" />
                </button>
              </div>
            </div>
          )}

          {tab === 'translation' && (
            <div className="space-y-7">
              <div className="rounded-2xl bg-surface-2 p-4">
                <p className="text-sm text-ink-muted">{copy.preview}</p>
                <div className="my-3 h-px bg-line" />
                <div className="py-4 text-center">
                  <span className="inline-block rounded-lg bg-[var(--accent)] px-4 py-2 text-sm text-brand-contrast">{copy.previewWordMeaning}</span>
                  <p className="mt-4 font-arabic text-4xl leading-loose" dir="rtl">بِسْمِ ٱللَّهِ <span className="text-[var(--accent)]">ٱلرَّحْمَـٰنِ</span> ٱلرَّحِيمِ</p>
                  <p className={cn('mt-3 text-start leading-relaxed text-ink', { sm: 'text-lg', md: 'text-xl', lg: 'text-2xl', xl: 'text-3xl' }[translationFontSize])}>{copy.previewTranslation}</p>
                </div>
              </div>

              <button type="button" onClick={() => setTranslationPickerOpen(true)} className="flex w-full items-center justify-between rounded-2xl bg-surface-2 px-5 py-5 text-start transition hover:bg-surface-3">
                <span className="min-w-0 pe-4"><span className="block text-base text-ink-muted">{copy.selectedTranslations}</span><span className="mt-1 block truncate text-lg font-bold capitalize">{selectedTranslationSummary}</span></span>
                <ChevronRight className="h-7 w-7 shrink-0 text-ink-muted rtl:rotate-180" />
              </button>

              <button
                type="button"
                onClick={() => setRecitersOpen(true)}
                className="flex w-full items-center justify-between rounded-2xl bg-surface-2 px-5 py-5 text-start transition hover:bg-surface-3"
              >
                <span className="min-w-0 pe-4">
                  <span className="block text-base text-ink-muted">{copy.voiceTranslation}</span>
                  <span className="mt-1 block truncate text-lg font-bold">
                    {activeTranslationReciter
                      ? `${activeTranslationReciter.languageName || copy.translationFallback} · ${activeTranslationReciter.name}`
                      : copy.voiceTranslationOff}
                  </span>
                </span>
                <ChevronRight className="h-7 w-7 shrink-0 text-ink-muted rtl:rotate-180" />
              </button>

              <SizeSetting label={copy.fontSize} value={translationFontSize} onChange={setTranslationFontSize} />
              {!showTranslation && <button type="button" onClick={() => setShowTranslation(true)} className="w-full rounded-xl border border-line px-4 py-3 font-medium text-[var(--accent)]">{copy.showTranslationsWhileReading}</button>}
            </div>
          )}
          {tab === 'word' && (
            <div className="space-y-6">
              <TogglePanel title={copy.wordByWordTitle} description={copy.wordByWordDescription} checked={showWordByWord} onChange={setShowWordByWord} />
              <div><p className="mb-3 text-lg font-medium">{copy.display}</p><Segmented options={[['tooltip', copy.tooltip], ['inline', copy.inline]]} value={wordByWordDisplay} onChange={(v) => setWordByWordDisplay(v as 'tooltip' | 'inline')} /></div>
              <div className="space-y-4"><p className="text-lg font-medium">{copy.type}</p><CheckSetting label={copy.translation} checked={wordByWordShowTranslation} onChange={setWordByWordShowTranslation} /><CheckSetting label={copy.transliteration} checked={wordByWordShowTransliteration} onChange={setWordByWordShowTransliteration} /></div>
              <label className="flex items-center justify-between gap-4"><span className="text-lg font-medium">{copy.wordByWordLanguage}</span><select value={wordByWordLocale} onChange={(e) => setWordByWordLocale(e.target.value as typeof wordByWordLocale)} className="rounded-lg bg-surface-3 px-4 py-3">{WORD_BY_WORD_LOCALES.map((loc) => <option key={loc.code} value={loc.code}>{copy.wordByWordLocaleName(loc.code)}</option>)}</select></label>
              <SizeSetting label={copy.wordFontSize} value={wordByWordFontSize} onChange={setWordByWordFontSize} />
              <CheckSetting label={copy.playWordAudio} checked={wordClickPlayAudio} onChange={setWordClickPlayAudio} />
              <CheckSetting label={copy.speakWordMeaning} checked={wordClickSpeakMeaning} onChange={setWordClickSpeakMeaning} />
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line px-7 py-5">
          <button type="button" onClick={reset} className="text-lg font-semibold text-ink-muted">{copy.reset}</button>
          <button type="button" onClick={() => onOpenChange(false)} className="rounded-xl bg-ink px-6 py-3 text-lg font-bold text-surface">{copy.done}</button>
        </div>
        {/* Mounted outside the tab blocks: the Arabic tab and the Translation
            tab ("Voice translation") both open this picker. */}
        <ReciterSheet
          open={recitersOpen}
          onOpenChange={setRecitersOpen}
          selectedSlug={activeReciter?.slug}
          onSelect={(slug) => {
            setReciterSlug(slug);
            void rebuildActivePlayback({ arabicSlug: slug, keepPlaying: true });
          }}
          selectedTranslationSlug={translationReciterSlug}
          onSelectTranslation={(slug) => {
            setTranslationReciterSlug(slug);
            void rebuildActivePlayback({ translationSlug: slug, keepPlaying: true });
          }}
        />
        <TranslationSheet open={translationPickerOpen} onOpenChange={setTranslationPickerOpen} />
      </SheetContent>
    </Sheet>
  );
}

function TogglePanel({ title, description, checked, onChange }: { title: string; description: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <div className="rounded-2xl bg-surface-2 p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-ink-muted">{description}</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          aria-label={title}
          onClick={() => onChange(!checked)}
          className={cn(
            'relative mt-1 inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors',
            checked ? 'bg-[var(--accent)]' : 'bg-line-strong',
          )}
        >
          <span
            className={cn(
              'inline-block h-5 w-5 rounded-full bg-surface shadow-sm transition-transform',
              checked ? 'ltr:translate-x-6 rtl:-translate-x-6' : 'ltr:translate-x-1 rtl:-translate-x-1',
            )}
          />
        </button>
      </div>
    </div>
  );
}

function CheckSetting({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-lg font-medium">{label}</span>
      <button type="button" role="checkbox" aria-checked={checked} onClick={() => onChange(!checked)} className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-[var(--accent)] transition', checked ? 'bg-[var(--accent)] text-brand-contrast' : 'bg-surface-3 text-transparent')}>
        <Check className="h-5 w-5" />
      </button>
    </div>
  );
}

function SizeSetting({ label, value, onChange }: { label: string; value: FontSize; onChange: (value: FontSize) => void }) {
  const index = FONT_SIZES.indexOf(value);
  return <div className="flex items-center justify-between"><span className="text-lg font-medium">{label}</span><div className="flex items-center gap-8"><button type="button" disabled={index === 0} onClick={() => onChange(FONT_SIZES[Math.max(0, index - 1)])} className="p-2 disabled:opacity-30"><Minus /></button><span className="w-5 text-center text-xl">{index + 2}</span><button type="button" disabled={index === FONT_SIZES.length - 1} onClick={() => onChange(FONT_SIZES[Math.min(FONT_SIZES.length - 1, index + 1)])} className="p-2 disabled:opacity-30"><Plus /></button></div></div>;
}

function Segmented({ options, value, onChange }: { options: [string, string][]; value: string; onChange: (value: string) => void }) {
  return <div className={cn('grid gap-1 rounded-md bg-surface-3 p-1.5', options.length === 3 ? 'grid-cols-3' : 'grid-cols-2')}>{options.map(([key, label]) => <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)} className={cn('rounded-md px-3 py-2.5 transition', value === key ? 'bg-surface font-medium shadow' : 'text-ink-muted')}>{label}</button>)}</div>;
}
