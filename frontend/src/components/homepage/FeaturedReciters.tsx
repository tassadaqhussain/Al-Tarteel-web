'use client';

import { useState } from 'react';
import { Loader2, Pause, Play } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import type { ReciterDirectoryEntry } from '@/lib/reciters-data';
import { useAudioStore } from '@/stores/audioStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { startSurahPlayback } from '@/lib/audio/playback';
import { trackSelectContent } from '@/lib/analytics';
import { fmt } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';
import { SectionHeading } from './SectionHeading';
import { SceneArt, type Scene } from './SceneArt';

const SCENES: Scene[] = ['mosque', 'dome', 'kaaba'];

/** No licensed portraits are held, so reciters show their initials. */
export type ReciterPreview = Pick<ReciterDirectoryEntry, 'slug' | 'audioSlug' | 'name' | 'initials' | 'origin' | 'style'>;

function ReciterListItem({ reciter, scene }: { reciter: ReciterPreview; scene: Scene }) {
  const j = useUi().journey;
  const activeSlug = useAudioStore((s) => s.reciterSlug);
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const setPlaying = useAudioStore((s) => s.setPlaying);
  const setReciter = useAudioStore((s) => s.setReciter);
  const setReciterSlug = useSettingsStore((s) => s.setReciterSlug);
  const [loading, setLoading] = useState(false);
  const active = Boolean(activeSlug === reciter.audioSlug && isPlaying);

  const toggle = async () => {
    trackSelectContent('reciter', reciter.audioSlug, reciter.name);
    if (activeSlug === reciter.audioSlug) return setPlaying(!isPlaying);
    setLoading(true);
    try {
      setReciter(reciter.audioSlug);
      setReciterSlug(reciter.audioSlug);
      await startSurahPlayback({ surahNumber: 1, startAyah: 1, playing: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <li className="relative flex items-center gap-3 rounded-lg border border-line bg-surface px-2 py-1">
      {/* No licensed portraits are held, so a mosque illustration stands in. */}
      <SceneArt scene={scene} className="h-11 w-11 shrink-0 rounded-full border border-[rgb(var(--c-gold))]" />
      <div className="min-w-0 flex-1" lang="en">
        <h3 className="qp-heading font-serif text-[15px] font-bold leading-snug">
          <Link href={`/reciters/${reciter.slug}`} className="after:absolute after:inset-0 after:rounded-lg">
            {reciter.name}
          </Link>
        </h3>
        <p className="text-xs text-ink-2">{fmt(j.reciterStyle, { style: reciter.style, origin: reciter.origin })}</p>
      </div>
      <button
        type="button"
        onClick={() => void toggle()}
        aria-label={`${active ? j.pauseSample : j.playSample}: ${reciter.name}`}
        className={cn(
          'relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--accent)] transition',
          active ? 'bg-[var(--accent)] text-[var(--accent-contrast)]' : 'bg-surface text-[var(--accent)] hover:bg-surface-3',
        )}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        ) : active ? (
          <Pause className="h-4 w-4" aria-hidden />
        ) : (
          <Play className="h-4 w-4 translate-x-px" aria-hidden />
        )}
      </button>
    </li>
  );
}

export function FeaturedReciters({ reciters }: { reciters: ReciterPreview[] }) {
  const ui = useUi();
  return (
    <section aria-labelledby="reciters-title" className="flex min-w-0 flex-col">
      <SectionHeading id="reciters-title" title={ui.homeV3.reciters} href="/reciters" action={ui.homeV3.viewAll} />
      <ul className="grid gap-2">
        {reciters.map((r, i) => (
          <ReciterListItem key={r.slug} reciter={r} scene={SCENES[i % SCENES.length]} />
        ))}
      </ul>
    </section>
  );
}
