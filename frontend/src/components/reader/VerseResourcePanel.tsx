'use client';
import { planText } from '@/lib/i18n/ui/plan-text';
import { fmt } from '@/lib/i18n/format';
import { useUi } from '@/components/i18n/LocaleProvider';

import { useEffect, useState } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { BookMarked, Check, GraduationCap, MessageCircle, ScrollText, X } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { quranApi, type TafsirItem } from '@/lib/api';
import { getSurahPath } from '@/lib/surah-meta';
import { getLearningPlansForSurah } from '@/lib/learning-plans';

export type VerseResource = 'tafsirs' | 'lessons' | 'reflections' | 'hadith' | 'related';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resource: VerseResource;
  ayahId: number;
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
}

export function VerseResourcePanel({ open, onOpenChange, resource, ayahId, surahNumber, surahName, ayahNumber }: Props) {
  const ui = useUi();
  const rd = ui.reader;
  const TITLES: Record<VerseResource, string> = {
    tafsirs: rd.tafsirs, lessons: rd.lessons, reflections: rd.reflections, hadith: rd.hadith, related: rd.relatedContent,
  };
  const storageKey = `quranpilot-reflection-${ayahId}`;
  const surahPlans = getLearningPlansForSurah(surahNumber);
  const [reflection, setReflection] = useState('');
  const [saved, setSaved] = useState(false);
  const [active, setActive] = useState<VerseResource>(resource);
  const [tafsirs, setTafsirs] = useState<TafsirItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => setActive(resource), [resource]);

  useEffect(() => {
    if (!open || active !== 'tafsirs') return;
    setLoading(true);
    quranApi.tafsir(ayahId).then((data) => setTafsirs(Array.isArray(data) ? data : [])).catch(() => setTafsirs([])).finally(() => setLoading(false));
  }, [active, ayahId, open]);

  useEffect(() => {
    if (!open || active !== 'reflections') return;
    setReflection(localStorage.getItem(storageKey) || '');
    setSaved(false);
  }, [active, open, storageKey]);

  const saveReflection = () => {
    localStorage.setItem(storageKey, reflection.trim());
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full max-w-none flex-col bg-surface p-0 text-ink [&>button]:hidden sm:w-[440px] sm:max-w-[440px]">
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <div><SheetTitle className="text-xl font-bold">{rd.studyVerse}</SheetTitle><p className="mt-1 text-sm text-ink-muted">{surahName} {surahNumber}:{ayahNumber}</p></div>
          <button type="button" onClick={() => onOpenChange(false)} className="rounded-full p-2 hover:bg-surface-3" aria-label={ui.common.close}><X className="h-5 w-5" /></button>
        </div>

        <div className="flex gap-1 overflow-x-auto border-b border-line px-3 py-2">
          {(Object.keys(TITLES) as VerseResource[]).map((item) => <button key={item} type="button" onClick={() => setActive(item)} className={`shrink-0 rounded-full px-3 py-2 text-sm ${active === item ? 'bg-[var(--accent)]/10 font-semibold text-[var(--accent)]' : 'text-ink-muted hover:bg-surface-2'}`}>{TITLES[item]}</button>)}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {active === 'tafsirs' && (loading ? <p className="text-sm text-ink-muted">{rd.loadingTafsir}</p> : tafsirs.length ? <div className="space-y-5">{tafsirs.map((item) => <article key={item.id} className="rounded-2xl border border-line p-5"><h2 className="font-bold">{item.source.name}</h2>{item.source.author && <p className="mt-1 text-xs text-ink-faint">{item.source.author}</p>}<p className="mt-4 whitespace-pre-line text-sm leading-7 text-ink-2">{item.text}</p></article>)}</div> : <EmptyState icon={<BookMarked />} title={rd.noTafsirTitle} description={rd.noTafsirText} />)}

          {active === 'lessons' && (
            <div className="space-y-3">
              {surahPlans.length > 0 ? (
                surahPlans.map((plan) => (
                  <ResourceLink
                    key={plan.slug}
                    href={`/learning-plans/${plan.slug}`}
                    icon={<GraduationCap />}
                    title={planText(ui, plan).title}
                    description={fmt(rd.planForSurah, { n: plan.days, name: surahName })}
                  />
                ))
              ) : (
                <ResourceLink
                  href="/learning-plans"
                  icon={<GraduationCap />}
                  title={rd.learningPlans}
                  description={rd.learningPlansHint}
                />
              )}
              <ResourceLink
                href="/quran-in-year"
                icon={<ScrollText />}
                title={rd.quranInYear}
                description={rd.quranInYearHint}
              />
            </div>
          )}

          {active === 'reflections' && <div><div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]"><MessageCircle /></div><h2 className="text-lg font-bold">{rd.yourReflection}</h2><p className="mt-1 text-sm leading-6 text-ink-muted">{rd.reflectionHint}</p><textarea value={reflection} onChange={(e) => setReflection(e.target.value)} rows={9} placeholder={rd.reflectionPlaceholder} className="mt-5 w-full resize-none rounded-xl border border-line p-4 text-sm outline-none focus:border-[var(--accent)]" /><button type="button" onClick={saveReflection} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 font-semibold text-brand-contrast">{saved && <Check className="h-4 w-4" />}{saved ? rd.saved : rd.saveReflection}</button></div>}

          {active === 'hadith' && <EmptyState icon={<ScrollText />} title={rd.noHadithTitle} description={rd.noHadithSource} />}

          {active === 'related' && <div className="space-y-3"><ResourceLink href={getSurahPath(surahNumber)} icon={<BookMarked />} title={fmt(rd.readSurah, { name: surahName })} description={rd.readSurahHint} /><ResourceLink href={`/search?q=${encodeURIComponent(`${surahName} ${ayahNumber}`)}`} icon={<ScrollText />} title={rd.searchRelated} description={rd.searchRelatedHint} /><ResourceLink href="/bookmarks" icon={<BookMarked />} title={rd.myBookmarks} description={rd.myBookmarksHint} /></div>}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function ResourceLink({ href, icon, title, description }: { href: string; icon: React.ReactNode; title: string; description: string }) {
  return <Link href={href} className="flex gap-4 rounded-2xl border border-line p-4 transition hover:border-[var(--accent)] hover:bg-surface-2"><span className="mt-0.5 text-[var(--accent)] [&>svg]:h-5 [&>svg]:w-5">{icon}</span><span><span className="block font-semibold text-ink">{title}</span><span className="mt-1 block text-sm leading-5 text-ink-muted">{description}</span></span></Link>;
}

function EmptyState({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return <div className="rounded-2xl bg-surface-2 p-6 text-center"><span className="mx-auto flex h-10 w-10 items-center justify-center text-ink-faint [&>svg]:h-9 [&>svg]:w-9">{icon}</span><h2 className="mt-4 font-bold">{title}</h2><p className="mt-2 text-sm leading-6 text-ink-muted">{description}</p></div>;
}
