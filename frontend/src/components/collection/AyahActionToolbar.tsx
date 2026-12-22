'use client';

import { useState } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { BookMarked, Copy, ExternalLink, NotebookPen, Repeat2, Share2 } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { journeyFontVars } from '@/components/journey/fonts';
import { useMounted } from '@/components/journey/useJourney';
import { ShareVerseModal } from '@/components/reader/ShareVerseModal';
import { TafsirStudyModal } from '@/components/reader/TafsirStudyModal';
import { useVerseBookmark } from '@/components/reader/useVerseBookmark';
import { AyahIcon } from './AyahIcons';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

export type ToolbarAyah = {
  id: number;
  surah: number;
  surahName: string;
  number: number;
  textUthmani: string;
  translation?: string;
  href: string;
};

// Repeated on every verse, so the shared styles live in collection.css to keep the HTML small.
const btn = 'qc-ayah-btn';
const item =
  'flex min-h-11 cursor-pointer select-none items-center gap-2.5 rounded-md px-2.5 text-sm text-ink outline-none data-[highlighted]:bg-surface-2 md:min-h-9';

/** Play, bookmark and an overflow menu. Every entry performs a real action. */
export function AyahActionToolbar({
  ayah,
  playing,
  onPlay,
  onRepeat,
}: {
  ayah: ToolbarAyah;
  playing: boolean;
  onPlay: () => void;
  onRepeat: () => void;
}) {
  const c = useUi().collection;
  const mounted = useMounted();
  const verse = {
    ayahId: ayah.id,
    surahNumber: ayah.surah,
    ayahNumber: ayah.number,
    surahName: ayah.surahName,
    textUthmani: ayah.textUthmani,
    translation: ayah.translation,
  };
  const { bookmarked: stored, note, toggle, saveNote } = useVerseBookmark(verse);
  const bookmarked = mounted && stored;
  const [copied, setCopied] = useState(false);
  const [share, setShare] = useState(false);
  const [tafsir, setTafsir] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reference = `${ayah.surahName} ${ayah.surah}:${ayah.number}`;

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(`${text}\n\n— ${reference}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError(c.copyFailed);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-0.5" role="group" aria-label={reference}>
      <button
        type="button"
        onClick={onPlay}
        aria-label={(playing ? c.pauseAyah : c.playAyah).replace('{n}', String(ayah.number))}
        data-playing={playing || undefined}
        className={btn}
      >
        <AyahIcon name={playing ? 'pause' : 'play'} />
      </button>
      <button
        type="button"
        onClick={() => {
          setError(null);
          toggle(() => setError(c.bookmarkFailed));
        }}
        aria-pressed={bookmarked}
        aria-label={bookmarked ? c.bookmarked : c.bookmark}
        className={btn}
      >
        <AyahIcon name={bookmarked ? 'bookmarked' : 'bookmark'} />
      </button>
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger aria-label={c.moreActions} className={btn}>
          <AyahIcon name={copied ? 'check' : 'more'} />
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="start"
            sideOffset={4}
            collisionPadding={12}
            className={cn('qp-journey qp-collection z-[75] min-w-56 rounded-lg border border-line p-1', journeyFontVars)}
          >
            <DropdownMenu.Item className={item} onSelect={() => void copy(ayah.textUthmani)}>
              <Copy className="h-4 w-4 text-ink-muted" aria-hidden />
              {c.copyArabic}
            </DropdownMenu.Item>
            {ayah.translation && (
              <DropdownMenu.Item className={item} onSelect={() => void copy(ayah.translation!)}>
                <Copy className="h-4 w-4 text-ink-muted" aria-hidden />
                {c.copyTranslation}
              </DropdownMenu.Item>
            )}
            <DropdownMenu.Item className={item} onSelect={() => setShare(true)}>
              <Share2 className="h-4 w-4 text-ink-muted" aria-hidden />
              {c.share}
            </DropdownMenu.Item>
            <DropdownMenu.Item className={item} onSelect={onRepeat}>
              <Repeat2 className="h-4 w-4 text-ink-muted" aria-hidden />
              {c.repeatThisAyah}
            </DropdownMenu.Item>
            <DropdownMenu.Item className={item} onSelect={() => setTafsir(true)}>
              <BookMarked className="h-4 w-4 text-ink-muted" aria-hidden />
              {c.tafsir}
            </DropdownMenu.Item>
            <DropdownMenu.Item className={item} onSelect={() => setDraft(note)}>
              <NotebookPen className="h-4 w-4 text-ink-muted" aria-hidden />
              {c.note}
            </DropdownMenu.Item>
            <DropdownMenu.Item className={item} asChild>
              <Link href={ayah.href} prefetch={false}>
                <ExternalLink className="h-4 w-4 text-ink-muted" aria-hidden />
                {c.openAyah}
              </Link>
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      <span role="status" className="sr-only">
        {copied ? c.copied : ''}
      </span>
      {error && (
        <span role="alert" className="ms-2 text-xs text-red-700 dark:text-red-300">
          {error}
        </span>
      )}
      {share && (
        <ShareVerseModal
          open={share}
          onOpenChange={setShare}
          surahNumber={ayah.surah}
          surahName={ayah.surahName}
          ayahNumber={ayah.number}
          textUthmani={ayah.textUthmani}
          translation={ayah.translation}
        />
      )}
      {tafsir && (
        <TafsirStudyModal open={tafsir} onOpenChange={setTafsir} surahNumber={ayah.surah} surahName={ayah.surahName} ayahNumber={ayah.number} />
      )}
      {draft !== null && (
        <Dialog open onOpenChange={(o) => !o && setDraft(null)}>
          <DialogContent>
            <DialogTitle>
              {c.note} · {reference}
            </DialogTitle>
            <DialogDescription className="sr-only">{c.note}</DialogDescription>
            <textarea
              aria-label={c.note}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={5}
              className="mt-3 w-full rounded-lg border border-[var(--border)] bg-transparent p-3 text-sm"
            />
            <button
              type="button"
              onClick={() =>
                saveNote(draft, (ok) => {
                  setDraft(null);
                  setError(ok ? null : c.noteFailed);
                })
              }
              className="mt-3 min-h-11 rounded-lg bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-contrast)]"
            >
              {c.saveNote}
            </button>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
