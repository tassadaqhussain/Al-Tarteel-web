'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Bookmark, BookmarkCheck, Check, Copy, Loader2, PencilLine, Share2, Target, Volume2 } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { fmt } from '@/lib/i18n/format';
import { loadReaderWords, type ReaderWord } from '@/lib/word-data';
import { useAudioStore } from '@/stores/audioStore';
import { useDailyMotivationStore } from '@/stores/dailyMotivationStore';
import { useReaderLayoutStore, type CompanionTab } from '@/stores/readerLayoutStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useStudyStore, type StudyVerse } from '@/stores/studyStore';
import { useVerseBookmark } from '@/components/reader/useVerseBookmark';
import { TafsirStudyModal } from '@/components/reader/TafsirStudyModal';
import { ShareVerseModal } from '@/components/reader/ShareVerseModal';
import { cn } from '@/lib/utils';
import { useTafsir } from './useTafsir';

export interface CompanionProps {
  surahNumber: number;
  /** Shown until the reader selects a verse of this Surah. */
  defaultVerse: StudyVerse | null;
  nextSurah: { number: number; name: string; href: string } | null;
}

function TafsirTab({ verse }: { verse: StudyVerse }) {
  const ui = useUi();
  const t = useTafsir(verse.surahNumber, verse.ayahNumber);
  const [full, setFull] = useState(false);

  return (
    <>
      {t.resources.length > 0 && (
        <select
          value={t.resourceId}
          onChange={(e) => t.selectResource(Number(e.target.value))}
          aria-label={ui.reader.tafsirSource}
          className="mb-3 min-h-10 w-full rounded-lg border border-line bg-surface-2 px-2.5 text-xs font-semibold text-ink"
        >
          {t.resources.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} ({r.language_name})
            </option>
          ))}
        </select>
      )}
      {t.loading ? (
        <p className="flex items-center justify-center gap-2 py-8 text-xs text-ink-muted">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> {ui.common.loading}
        </p>
      ) : t.html ? (
        <>
          <div
            dir={t.rtl ? 'rtl' : 'ltr'}
            className="tafsir-content max-h-44 overflow-hidden text-sm leading-relaxed text-ink-2"
            dangerouslySetInnerHTML={{ __html: t.html }}
          />
          <button type="button" onClick={() => setFull(true)} className="qp-action">
            {ui.readerWorkspace.readFullTafsir} <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
          </button>
          {t.resource && (
            <p className="border-t border-line-subtle pt-2 text-xs text-ink-muted">
              {[t.resource.name, t.resource.author_name].filter(Boolean).join(' · ')}
            </p>
          )}
        </>
      ) : (
        <p className="py-6 text-center text-xs text-ink-muted">
          {t.failed ? ui.reader.tafsirLoadFailed : ui.reader.noTafsirForSource}
        </p>
      )}
      {full && (
        <TafsirStudyModal
          open={full}
          onOpenChange={setFull}
          surahNumber={verse.surahNumber}
          surahName={verse.surahName}
          ayahNumber={verse.ayahNumber}
        />
      )}
    </>
  );
}

function MeaningTab({ verse }: { verse: StudyVerse }) {
  const ui = useUi();
  const locale = useSettingsStore((s) => s.wordByWordLocale);
  const key = `${verse.surahNumber}:${verse.ayahNumber}:${locale}`;
  const [data, setData] = useState<{ key: string; words: ReaderWord[] } | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    let cancelled = false;
    loadReaderWords(verse.surahNumber, verse.ayahNumber, locale)
      .then((words) => !cancelled && setData({ key, words }))
      .catch(() => !cancelled && setData({ key, words: [] }));
    return () => {
      cancelled = true;
    };
  }, [key, verse.surahNumber, verse.ayahNumber, locale]);

  const play = (word: ReaderWord) => {
    const audio = audioRef.current;
    if (!audio) return;
    useAudioStore.setState({ isPlaying: false });
    const pad = (n: number) => String(n).padStart(3, '0');
    audio.src = word.audioUrl || `https://audio.qurancdn.com/wbw/${pad(verse.surahNumber)}_${pad(verse.ayahNumber)}_${pad(word.position)}.mp3`;
    void audio.play().catch(() => {});
  };

  if (data?.key !== key) {
    return (
      <p className="flex items-center justify-center gap-2 py-8 text-xs text-ink-muted">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> {ui.common.loading}
      </p>
    );
  }
  if (!data.words.length) {
    return <p className="py-6 text-center text-xs text-ink-muted">{ui.readerWorkspace.noWords}</p>;
  }
  const rtl = ['ur', 'fa'].includes(locale);

  return (
    <>
      <audio ref={audioRef} preload="none" aria-hidden />
      <ul className="divide-y divide-line-subtle">
        {data.words.map((word) => (
          <li key={word.id} className="flex items-center gap-2 py-2">
            <button
              type="button"
              onClick={() => play(word)}
              aria-label={`${ui.readerWorkspace.playWord} ${word.position}`}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--accent)] hover:bg-surface-2"
            >
              <Volume2 className="h-4 w-4" aria-hidden />
            </button>
            <span className="min-w-0 flex-1" dir={rtl ? 'rtl' : 'ltr'}>
              <span className="block text-sm text-ink">{word.translations?.[locale] || word.translation || word.translations?.en}</span>
              {word.transliteration && <span className="block text-xs text-ink-muted" dir="ltr">{word.transliteration}</span>}
            </span>
            <span className="font-arabic shrink-0 text-2xl text-ink" dir="rtl" lang="ar">
              {word.textUthmani || word.textArabic}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function NotesTab({ verse }: { verse: StudyVerse }) {
  const ui = useUi();
  const { note, saveNote } = useVerseBookmark(verse);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    setEditing(false);
    setStatus(null);
  }, [verse.ayahId]);

  const save = () =>
    saveNote(draft, (ok) => {
      setStatus(ok ? ui.reader.noteSaved : ui.reader.noteFailed);
      if (ok) setEditing(false);
    });

  return (
    <div className="space-y-3">
      {editing ? (
        <>
          <textarea
            autoFocus
            rows={5}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={ui.reader.notePlaceholder}
            aria-label={ui.reader.verseNote}
            className="w-full resize-none rounded-lg border border-line bg-surface-2 px-3 py-2 text-sm text-ink"
          />
          <button type="button" onClick={save} className="min-h-11 w-full rounded-lg bg-[rgb(var(--qr-primary))] text-sm font-semibold text-white dark:text-[#081e1f]">
            {ui.reader.saveNote}
          </button>
        </>
      ) : (
        <>
          {note ? (
            <p className="whitespace-pre-wrap rounded-lg bg-surface-2 p-3 text-sm leading-relaxed text-ink-2">{note}</p>
          ) : (
            <p className="py-3 text-center text-xs text-ink-muted">{ui.readerWorkspace.noNote}</p>
          )}
          <button
            type="button"
            onClick={() => {
              setDraft(note);
              setStatus(null);
              setEditing(true);
            }}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-line text-sm font-medium text-ink hover:border-[var(--accent)]"
          >
            <PencilLine className="h-4 w-4" aria-hidden />
            {note ? ui.bookmarks.editNote : ui.readerWorkspace.addNote}
          </button>
        </>
      )}
      <p role="status" className="min-h-4 text-center text-xs text-ink-muted">{status}</p>
    </div>
  );
}

function QuickActions({ verse }: { verse: StudyVerse }) {
  const ui = useUi();
  const { bookmarked, toggle } = useVerseBookmark(verse);
  const setTab = useReaderLayoutStore((s) => s.setCompanionTab);
  const [copied, setCopied] = useState(false);
  const [share, setShare] = useState(false);

  const copy = async () => {
    const parts = [verse.textUthmani, verse.translation, `— ${verse.surahName} ${verse.surahNumber}:${verse.ayahNumber}`];
    await navigator.clipboard.writeText(parts.filter(Boolean).join('\n\n')).catch(() => null);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const actions = [
    { label: ui.collection.bookmark, Icon: bookmarked ? BookmarkCheck : Bookmark, onClick: () => toggle(), pressed: bookmarked },
    { label: ui.collection.share, Icon: Share2, onClick: () => setShare(true) },
    { label: ui.collection.copy, Icon: copied ? Check : Copy, onClick: () => void copy() },
    { label: ui.readerWorkspace.addNote, Icon: PencilLine, onClick: () => setTab('notes') },
  ];

  return (
    <>
      <div className="grid grid-cols-4 gap-1">
        {actions.map(({ label, Icon, onClick, pressed }) => (
          <button key={label} type="button" onClick={onClick} aria-pressed={pressed} className="group flex min-w-0 flex-col items-center gap-1 text-center text-[11px] text-ink-2">
            <span
              className={cn(
                'flex h-11 w-11 items-center justify-center rounded-full border transition-colors group-hover:border-[var(--accent)]',
                pressed ? 'border-[rgb(var(--qr-gold))] text-[rgb(var(--qr-gold-text))]' : 'border-line bg-surface-2/60',
              )}
            >
              <Icon className="h-4 w-4" aria-hidden />
            </span>
            <span className="w-full truncate">{label}</span>
          </button>
        ))}
      </div>
      {share && (
        <ShareVerseModal
          open={share}
          onOpenChange={setShare}
          surahNumber={verse.surahNumber}
          surahName={verse.surahName}
          ayahNumber={verse.ayahNumber}
          textUthmani={verse.textUthmani}
          translation={verse.translation}
        />
      )}
    </>
  );
}

function ContinueReading({ surahNumber, nextSurah }: Pick<CompanionProps, 'surahNumber' | 'nextSurah'>) {
  const ui = useUi();
  const lastRead = useSettingsStore((s) => s.lastRead);
  const elsewhere = lastRead && lastRead.surahNumber !== surahNumber ? lastRead : null;
  if (!nextSurah && !elsewhere) return null;
  const rowClass = 'flex min-h-12 items-center justify-between gap-2 rounded-lg border border-line px-3 py-2 text-sm hover:border-[var(--accent)]';

  return (
    <section className="qr-card p-3" aria-label={ui.journey.continueReading}>
      <h2 className="qp-heading mb-2 font-serif text-sm font-bold">{ui.journey.continueReading}</h2>
      <div className="space-y-2">
        {elsewhere && (
          <Link href={`/surah/${elsewhere.surahNumber}#ayah-number-${elsewhere.ayahNumber}`} prefetch={false} className={rowClass}>
            <span className="min-w-0">
              <span className="block truncate font-semibold text-ink">{elsewhere.surahName}</span>
              <span className="block text-xs text-ink-muted">{fmt(ui.reader.ayahN, { n: elsewhere.ayahNumber })}</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden />
          </Link>
        )}
        {nextSurah && (
          <Link href={nextSurah.href} prefetch={false} className={rowClass}>
            <span className="min-w-0">
              <span className="block text-xs text-ink-muted">{ui.readerWorkspace.nextSurah}</span>
              <span className="block truncate font-semibold text-ink">
                {nextSurah.number}. {nextSurah.name}
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden />
          </Link>
        )}
      </div>
    </section>
  );
}

function ReadingGoalCard() {
  const ui = useUi();
  const copy = ui.readerWorkspace;
  const goal = useDailyMotivationStore((s) => s.goal);
  const progress = useDailyMotivationStore((s) => s.progress);
  const ensureToday = useDailyMotivationStore((s) => s.ensureToday);
  useEffect(() => ensureToday(), [ensureToday]);

  let current = 0;
  let target = 1;
  let unit = '';
  if (goal) {
    target = Math.max(1, goal.goalValue);
    if (goal.goalType === 'read_minutes') [current, unit] = [progress.minutesRead, copy.unitMinutes];
    // Same 15-ayahs-per-page approximation the goal store uses to mark completion.
    else if (goal.goalType === 'read_page') [current, unit] = [Math.floor(progress.ayahsRead / 15), copy.unitPages];
    else if (goal.goalType === 'read_ayahs') [current, unit] = [progress.ayahsRead, copy.unitAyahs];
    else [current, target] = [progress.goalCompleted ? 1 : 0, 1];
  }
  const pct = Math.min(100, Math.round((current / target) * 100));

  return (
    <section className="qr-card p-3" aria-label={ui.today.dailyGoal}>
      <h2 className="qp-heading mb-2 flex items-center gap-2 font-serif text-sm font-bold">
        <Target className="h-4 w-4 text-[rgb(var(--qr-gold-text))]" aria-hidden />
        {ui.today.dailyGoal}
      </h2>
      {goal ? (
        <>
          <p className="flex justify-between text-xs text-ink-2">
            <span>
              {current} / {target} {unit}
            </span>
            <span className="font-semibold tabular-nums">{pct}%</span>
          </p>
          <div
            role="progressbar"
            aria-label={ui.today.dailyGoal}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-3"
          >
            <div className="h-full bg-[rgb(var(--qr-primary))]" style={{ width: `${pct}%` }} />
          </div>
          <Link href="/reading-goal" prefetch={false} className="qp-action">{ui.homeV2.manageGoal}</Link>
        </>
      ) : (
        <Link href="/reading-goal" prefetch={false} className="qp-action">{ui.homeV2.setGoal}</Link>
      )}
    </section>
  );
}

/** Tafsir, meaning and notes for the selected verse, plus reading shortcuts. */
export function ReadingCompanionPanel({ surahNumber, defaultVerse, nextSurah }: CompanionProps) {
  const ui = useUi();
  const selected = useStudyStore((s) => s.activeVerse);
  const verse = selected?.surahNumber === surahNumber ? selected : defaultVerse;
  const tab = useReaderLayoutStore((s) => s.companionTab);
  const setTab = useReaderLayoutStore((s) => s.setCompanionTab);
  const tabs: { id: CompanionTab; label: string }[] = [
    { id: 'tafsir', label: ui.reader.tabTafsir },
    { id: 'meaning', label: ui.readerWorkspace.meaning },
    { id: 'notes', label: ui.readerWorkspace.notes },
  ];

  return (
    <div className="space-y-3">
      {verse && (
        <>
          <section className="qr-card p-3">
            <div role="tablist" className="grid grid-cols-3 gap-1 rounded-lg bg-surface-2 p-1">
              {tabs.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  onClick={() => setTab(item.id)}
                  className={cn(
                    'min-h-9 truncate rounded-md px-1 text-xs font-semibold',
                    tab === item.id ? 'bg-surface text-[rgb(var(--qr-emerald))] shadow-sm' : 'text-ink-muted hover:text-ink',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="my-2.5 text-xs font-semibold text-[rgb(var(--qr-gold-text))]">
              {verse.surahName} <bdi dir="ltr">{verse.surahNumber}:{verse.ayahNumber}</bdi>
            </p>
            <div role="tabpanel">
              {tab === 'tafsir' && <TafsirTab verse={verse} />}
              {tab === 'meaning' && <MeaningTab verse={verse} />}
              {tab === 'notes' && <NotesTab verse={verse} />}
            </div>
          </section>
          <section className="qr-card p-3">
            <QuickActions verse={verse} />
          </section>
        </>
      )}
      <ContinueReading surahNumber={surahNumber} nextSurah={nextSurah} />
      <ReadingGoalCard />
    </div>
  );
}
