'use client';

import { useState } from 'react';
import { BookMarked, Bookmark, BookmarkCheck, Check, Copy, ExternalLink, Pause, Play, Share2 } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useRequireAuth } from '@/components/auth/AuthProvider';
import { ShareVerseModal } from '@/components/reader/ShareVerseModal';
import { TafsirStudyModal } from '@/components/reader/TafsirStudyModal';
import { useMounted } from '@/components/journey/useJourney';
import { usersApi } from '@/lib/api';
import { cleanTranslationText } from '@/lib/clean-translation';
import { cn } from '@/lib/utils';
import { useBookmarksStore } from '@/stores/bookmarksStore';

export type ToolbarAyah = {
  id: number;
  surah: number;
  surahName: string;
  number: number;
  textUthmani: string;
  translation?: string;
  href: string;
};

const btn =
  'inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-muted transition hover:bg-surface-3 hover:text-ink ' +
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] sm:h-9 sm:w-9';

/** Per-ayah actions: play, bookmark, copy, share, tafsir, open. */
export function AyahActionToolbar({
  ayah,
  playing,
  onPlay,
}: {
  ayah: ToolbarAyah;
  playing: boolean;
  onPlay: () => void;
}) {
  const c = useUi().collection;
  const mounted = useMounted();
  const requireAuth = useRequireAuth();
  const isBookmarked = useBookmarksStore((s) => s.isBookmarked(ayah.id));
  const add = useBookmarksStore((s) => s.add);
  const remove = useBookmarksStore((s) => s.remove);
  const [copied, setCopied] = useState(false);
  const [share, setShare] = useState(false);
  const [tafsir, setTafsir] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bookmarked = mounted && isBookmarked;

  const toggleBookmark = () =>
    requireAuth(
      async () => {
        setError(null);
        if (bookmarked) {
          remove(ayah.id);
          try {
            await usersApi.removeBookmark(ayah.id);
          } catch {
            /* local removal kept */
          }
          return;
        }
        add({
          ayahId: ayah.id,
          surahNumber: ayah.surah,
          surahName: ayah.surahName,
          ayahNumber: ayah.number,
          textUthmani: ayah.textUthmani,
          translation: ayah.translation,
          note: '',
          color: 'gold',
        });
        try {
          await usersApi.addBookmark(ayah.id);
        } catch {
          remove(ayah.id);
          setError(c.bookmarkFailed);
        }
      },
      { key: `bookmark:${ayah.id}` },
    );

  const copy = async () => {
    const parts = [ayah.textUthmani];
    if (ayah.translation) parts.push(ayah.translation);
    parts.push(`— ${ayah.surahName} ${ayah.surah}:${ayah.number}`);
    await navigator.clipboard.writeText(parts.join('\n\n')).catch(() => null);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex flex-wrap items-center gap-0.5" role="group" aria-label={`${ayah.surahName} ${ayah.surah}:${ayah.number}`}>
      <button
        type="button"
        onClick={onPlay}
        aria-pressed={playing}
        aria-label={(playing ? c.pauseAyah : c.playAyah).replace('{n}', String(ayah.number))}
        className={cn(btn, playing && 'bg-surface-3 text-[var(--accent)]')}
      >
        {playing ? <Pause className="h-[18px] w-[18px]" aria-hidden /> : <Play className="h-[18px] w-[18px]" aria-hidden />}
      </button>
      <button
        type="button"
        onClick={toggleBookmark}
        aria-pressed={bookmarked}
        aria-label={bookmarked ? c.bookmarked : c.bookmark}
        className={cn(btn, bookmarked && 'text-[rgb(var(--qp-gold-text))]')}
      >
        {bookmarked ? <BookmarkCheck className="h-[18px] w-[18px]" aria-hidden /> : <Bookmark className="h-[18px] w-[18px]" aria-hidden />}
      </button>
      <button type="button" onClick={copy} aria-label={copied ? c.copied : c.copy} className={btn}>
        {copied ? <Check className="h-[18px] w-[18px]" aria-hidden /> : <Copy className="h-[18px] w-[18px]" aria-hidden />}
      </button>
      <button type="button" onClick={() => setShare(true)} aria-label={c.share} className={btn}>
        <Share2 className="h-[18px] w-[18px]" aria-hidden />
      </button>
      <button type="button" onClick={() => setTafsir(true)} aria-label={c.tafsir} className={btn}>
        <BookMarked className="h-[18px] w-[18px]" aria-hidden />
      </button>
      <Link href={ayah.href} prefetch={false} aria-label={`${c.openAyah} ${ayah.surah}:${ayah.number}`} className={btn}>
        <ExternalLink className="h-[18px] w-[18px]" aria-hidden />
      </Link>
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
        <TafsirStudyModal
          open={tafsir}
          onOpenChange={setTafsir}
          surahNumber={ayah.surah}
          surahName={ayah.surahName}
          ayahNumber={ayah.number}
        />
      )}
    </div>
  );
}

export { cleanTranslationText };
