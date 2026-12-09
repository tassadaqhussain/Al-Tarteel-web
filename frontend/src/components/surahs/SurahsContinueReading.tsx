'use client';

import Link from '@/components/i18n/LocaleLink';
import { ArrowRight } from 'lucide-react';
import { IslamicPattern } from '@/components/journey/IslamicPattern';
import { SurahMedallion } from '@/components/journey/SurahMedallion';
import { useMounted } from '@/components/journey/useJourney';
import { useUi } from '@/components/i18n/LocaleProvider';
import { fmt } from '@/lib/i18n/format';
import { getAyahPath, getSurahArabicName, getSurahMeta } from '@/lib/surah-meta';
import { getSurahAyahCount } from '@/lib/surah-pagination';
import { useSettingsStore } from '@/stores/settingsStore';

/** Compact emerald resume card. Renders nothing unless the device has a real last-read position. */
export function SurahsContinueReading() {
  const p = useUi().surahsPage;
  const mounted = useMounted();
  const last = useSettingsStore((s) => s.lastRead);
  if (!mounted || !last) return null;

  const meta = getSurahMeta(last.surahNumber);
  const total = getSurahAyahCount(last.surahNumber);
  const pct = Math.min(100, Math.round((last.ayahNumber / Math.max(1, total)) * 100));
  const arabic = getSurahArabicName(last.surahNumber, last.surahNameArabic);

  return (
    <section aria-label={p.continueEyebrow} className="mt-5">
      <div className="qp-emerald relative flex flex-wrap items-center gap-x-6 gap-y-4 overflow-hidden rounded-xl border border-[rgb(var(--c-gold))]/40 px-5 py-4">
        <IslamicPattern className="text-[#D8C49A] opacity-[0.07]" size={44} />
        <SurahMedallion number={last.surahNumber} size={48} tone="ivory" className="relative" />
        <div className="relative min-w-0 flex-1 basis-56">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D8C49A]">{p.continueEyebrow}</p>
          <p className="mt-0.5 flex flex-wrap items-baseline gap-x-3 text-[#F8F5EE]">
            <span className="font-serif text-lg font-bold">{meta.nameSimple}</span>
            <span lang="ar" dir="rtl" className="font-arabic text-xl leading-none">
              {arabic}
            </span>
          </p>
          <p className="mt-1 text-xs text-[#D9E3DC]">
            {fmt(p.lastReadAyah, { n: last.ayahNumber, total })} · {fmt(p.progressPct, { pct })}
          </p>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            aria-label={fmt(p.progressPct, { pct })}
            className="mt-2 h-1 max-w-sm overflow-hidden rounded-full bg-white/15"
          >
            <div className="h-full bg-[#D8C49A]" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <Link
          href={getAyahPath(last.surahNumber, last.ayahNumber)}
          className="relative inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#F8F5EE] px-5 text-sm font-semibold text-[#064536] transition hover:bg-white"
        >
          {p.resume}
          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
