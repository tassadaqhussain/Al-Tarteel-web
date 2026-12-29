'use client';

import { useState } from 'react';
import { ArrowRight, Loader2, Pause, Play } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { useUi } from '@/components/i18n/LocaleProvider';
import { startSurahPlayback } from '@/lib/audio/playback';
import { trackSelectContent } from '@/lib/analytics';
import { fmt } from '@/lib/i18n/format';
import type { ReciterDirectoryEntry } from '@/lib/reciters-data';
import { useAudioStore } from '@/stores/audioStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { SceneArt, type Scene } from './SceneArt';
import { SectionTitle } from './SectionTitle';

export type ReciterPreview = Pick<ReciterDirectoryEntry, 'slug' | 'audioSlug' | 'name' | 'shortBio'>;

const SCENES: Scene[] = ['mosque', 'dome', 'kaaba'];
const BARS = [30, 55, 40, 75, 50, 90, 65, 45, 80, 35, 60, 95, 55, 70, 40, 85, 50, 65, 30, 75, 45, 90, 60, 35, 70, 50, 80, 40, 55, 30];
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function ReciterRow({ reciter, scene }: { reciter: ReciterPreview; scene: Scene }) {
  const ui = useUi();
  const j = ui.journey;
  const activeSlug = useAudioStore((s) => s.reciterSlug);
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const index = useAudioStore((s) => s.currentIndex);
  const total = useAudioStore((s) => s.playlist.length);
  const time = useAudioStore((s) => (s.reciterSlug === reciter.audioSlug ? s.currentTime : 0));
  const duration = useAudioStore((s) => (s.reciterSlug === reciter.audioSlug ? s.duration : 0));
  const setPlaying = useAudioStore((s) => s.setPlaying);
  const setReciter = useAudioStore((s) => s.setReciter);
  const setReciterSlug = useSettingsStore((s) => s.setReciterSlug);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const loaded = activeSlug === reciter.audioSlug && total > 0;
  const active = loaded && isPlaying;
  // Recitation is one file per verse, so the bar tracks verses plus the current file.
  const progress = loaded ? (index + (duration ? time / duration : 0)) / total : 0;

  const toggle = async () => {
    setFailed(false);
    if (loaded) return setPlaying(!isPlaying);
    trackSelectContent('reciter', reciter.audioSlug, reciter.name);
    setLoading(true);
    try {
      setReciter(reciter.audioSlug);
      setReciterSlug(reciter.audioSlug);
      if (!(await startSurahPlayback({ surahNumber: 1, startAyah: 1, playing: true }))) setFailed(true);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-line bg-surface p-3 sm:flex-nowrap sm:p-4">
      {/* No licensed portraits are held, so a mosque illustration stands in. */}
      <SceneArt scene={scene} className="h-16 w-16 shrink-0 rounded-xl border border-[rgb(var(--c-gold))]/60" />
      <div className="min-w-0 flex-1 sm:w-64 sm:flex-none" lang="en">
        <h3 className="qp-heading font-serif text-base font-bold leading-snug">
          <Link href={`/reciters/${reciter.slug}`} className="hover:underline">{reciter.name}</Link>
        </h3>
        <p className="line-clamp-2 text-xs leading-5 text-ink-2">{reciter.shortBio}</p>
      </div>
      <button
        type="button"
        onClick={() => void toggle()}
        aria-pressed={active}
        aria-label={`${active ? j.pauseSample : j.playSample}: ${reciter.name}`}
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] transition hover:bg-[rgb(var(--qp-brand))]"
      >
        {loading ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : active ? <Pause className="h-5 w-5" aria-hidden /> : <Play className="h-5 w-5 translate-x-px" aria-hidden />}
      </button>
      <div className="min-w-0 basis-full sm:basis-0 sm:flex-1" dir="ltr">
        <div
          role="progressbar"
          aria-label={reciter.name}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          className="flex h-8 items-center justify-between gap-px"
        >
          {BARS.map((height, i) => (
            <span key={i} style={{ height: `${height}%` }} className={`w-0.5 rounded-full ${i / BARS.length < progress ? 'bg-[rgb(var(--c-gold))]' : 'bg-[rgb(var(--c-line-strong))]'}`} />
          ))}
        </div>
      </div>
      <p className="basis-full text-xs tabular-nums text-ink-2 sm:w-36 sm:basis-auto sm:text-end" role="status">
        {failed
          ? ui.collection.audioError
          : loaded
            ? `${fmt(ui.homeV3.verseProgress, { n: index + 1, total })} · ${clock(time)} / ${clock(duration)}`
            : `Al-Fatihah · ${fmt(ui.common.verses, { n: 7 })}`}
      </p>
    </li>
  );
}

export function Recitations({ reciters }: { reciters: ReciterPreview[] }) {
  const h = useUi().homeV3;
  return (
    <section aria-labelledby="reciters-title" className="qp-shell pt-12">
      <SectionTitle id="reciters-title" title={h.listenTitle} sub={h.listenSub} />
      <ul className="mx-auto grid max-w-5xl gap-3">
        {reciters.map((r, i) => (
          <ReciterRow key={r.slug} reciter={r} scene={SCENES[i % SCENES.length]} />
        ))}
      </ul>
      <div className="mt-2 text-center">
        <Link href="/reciters" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline">
          {h.browseReciters}
          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
