'use client';
import { fmt } from '@/lib/i18n/format';
import { useUi } from '@/components/i18n/LocaleProvider';

import { useEffect, useMemo, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Bookmark, BookMarked, BookOpen, ChevronDown, ChevronLeft, ChevronRight, Copy, GraduationCap, Loader2, MessageCircle, MoreHorizontal, Pencil, Play, Share2, Type, X } from 'lucide-react';
import { quranApi, type AyahFull, type OfficialTafsir, type OfficialTafsirResource } from '@/lib/api';
import { LOCALE_TEXT_TRANSLATION_SLUG } from '@/lib/i18n/locale-translation-slugs';
import { DEFAULT_TRANSLATION } from '@/lib/translation-preference';
import { useSettingsStore } from '@/stores/settingsStore';

interface Props { open: boolean; onOpenChange: (open: boolean) => void; surahNumber: number; surahName: string; ayahNumber: number; }
const DEFAULT_TAFSIR = 169;
const cleanHtml = (html: string) => html.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, '').replace(/\son\w+="[^"]*"/gi, '');
const LANGUAGE_NAMES: Record<string, string> = { english: 'English', arabic: 'العربية', urdu: 'اردو', persian: 'فارسی', bengali: 'বাংলা' };

export function TafsirStudyModal({ open, onOpenChange, surahNumber, surahName, ayahNumber }: Props) {
  const ui = useUi();
  const rd = ui.reader;
  const ref = `${surahName} ${surahNumber}:${ayahNumber}`;
  const selectedTranslations = useSettingsStore((state) => state.translationSlugs);
  const tafsirSlug = useSettingsStore((state) => state.tafsirSlug);
  const requestedTranslations = selectedTranslations.length
    ? selectedTranslations.join(',')
    : `${DEFAULT_TRANSLATION},${LOCALE_TEXT_TRANSLATION_SLUG.ur}`;
  const [verse, setVerse] = useState<AyahFull | null>(null);
  const [resources, setResources] = useState<OfficialTafsirResource[]>([]);
  const [resourceId, setResourceId] = useState(DEFAULT_TAFSIR);
  const [tafsir, setTafsir] = useState<OfficialTafsir | null>(null);
  const [language, setLanguage] = useState('english');
  const [loading, setLoading] = useState(false);
  const [contentLoading, setContentLoading] = useState(false);
  const [fontLarge, setFontLarge] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true; setLoading(true);
    Promise.all([
      quranApi.ayah(surahNumber, ayahNumber, { translations: requestedTranslations }),
      quranApi.officialTafsirResources(),
    ]).then(([verseData, resourceData]) => {
      if (!active) return;
      setVerse(verseData);
      const list = Array.isArray(resourceData) ? resourceData : [];
      setResources(list);
      // Prefer the user's Settings selection when it matches a resource slug.
      if (tafsirSlug) {
        const preferred = list.find((item) => item.slug === tafsirSlug || `qf-${item.id}` === tafsirSlug);
        if (preferred) {
          setResourceId(preferred.id);
          setLanguage((preferred.language_name || 'english').toLowerCase());
        }
      }
    })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [open, surahNumber, ayahNumber, requestedTranslations, tafsirSlug]);

  useEffect(() => {
    if (!open || !resourceId) return;
    let active = true; setContentLoading(true); setTafsir(null);
    quranApi.officialTafsir(surahNumber, ayahNumber, resourceId).then((data) => { if (active) setTafsir(data); })
      .finally(() => { if (active) setContentLoading(false); });
    return () => { active = false; };
  }, [open, resourceId, surahNumber, ayahNumber]);

  const languages = useMemo(() => Array.from(new Set(resources.map((item) => item.language_name.toLowerCase()))).sort(), [resources]);
  const visibleResources = resources.filter((item) => item.language_name.toLowerCase() === language);
  useEffect(() => { if (!visibleResources.some((item) => item.id === resourceId) && visibleResources[0]) setResourceId(visibleResources[0].id); }, [language, resources]);
  const verseKeys = Object.keys(tafsir?.verses || {});
  const groupedRange = verseKeys.length > 1 ? `${verseKeys[0]} to ${verseKeys[verseKeys.length - 1]}` : null;

  const share = async () => {
    const text = `${tafsir?.resource_name || 'Tafsir'} — ${surahName} ${surahNumber}:${ayahNumber}\n${tafsir?.text.replace(/<[^>]+>/g, '').trim() || ''}`;
    if (navigator.share) await navigator.share({ title: tafsir?.resource_name || 'Tafsir', text }).catch(() => undefined);
    else await navigator.clipboard.writeText(text).catch(() => undefined);
  };

  return <Dialog.Root open={open} onOpenChange={onOpenChange}><Dialog.Portal>
    <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/60" />
    <Dialog.Content className="fixed left-1/2 top-1/2 z-[71] flex h-[92vh] w-[calc(100%-1.5rem)] max-w-[1400px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl bg-surface text-ink shadow-2xl outline-none sm:h-[90vh]">
      <Dialog.Title className="sr-only">{rd.tafsirTitle}</Dialog.Title><Dialog.Description className="sr-only">{fmt(rd.tafsirDescription, { ref })}</Dialog.Description>
      <div className="flex shrink-0 items-center gap-3 border-b border-line px-5 py-5 sm:px-12 sm:py-7"><Selector>{surahName}<ChevronDown /></Selector><Selector>{ayahNumber}<ChevronDown /></Selector><button disabled className="control-button opacity-40"><ChevronLeft /></button><button disabled className="control-button opacity-40"><ChevronRight /></button><Dialog.Close className="ml-auto rounded-lg p-2 hover:bg-surface-3" aria-label={ui.common.close}><X className="h-6 w-6" /></Dialog.Close></div>
      <div className="flex-1 overflow-y-auto px-5 pb-10 sm:px-12">
        {loading ? <div className="flex min-h-80 items-center justify-center gap-3 text-ink-muted"><Loader2 className="animate-spin" />{rd.loadingTafsir}</div> : <>
          <section className="py-7 sm:py-9"><div className="flex items-center gap-4 text-ink-faint"><span className="text-xl sm:text-2xl">{surahNumber}:{ayahNumber}</span><Play /><Bookmark /><span className="ml-auto flex gap-5"><Copy /><Share2 /><Pencil /><MoreHorizontal /></span></div><p dir="rtl" translate="no" className="mt-8 text-right font-arabic text-4xl leading-[2] text-ink sm:text-5xl">{verse?.textUthmani}</p><div className="mt-8 grid gap-7 lg:grid-cols-2">{verse?.translations?.map((item) => { const rtl = /^(ur|fa|ar|ps|sd)-/.test(item.translatorSlug) || item.translatorSlug.includes('bayan-ul-quran'); return <div key={item.translatorId} dir={rtl ? 'rtl' : 'ltr'} className={rtl ? 'text-right' : ''}><p className="text-xl leading-9 sm:text-2xl">{item.text}</p><p className="mt-2 text-sm capitalize text-ink-muted">— {item.translatorSlug.replaceAll('-', ' ')}</p></div>; })}</div></section>
          <nav className="flex gap-7 overflow-x-auto border-b border-line text-ink-faint sm:gap-9"><StudyTab icon={<BookOpen />} label={rd.tafsirs} active /><StudyTab icon={<GraduationCap />} label={rd.lessons} /><StudyTab icon={<MessageCircle />} label={rd.reflections} /><StudyTab icon={<BookMarked />} label={rd.hadith} /><StudyTab icon={<Copy />} label={rd.relatedContent} /></nav>
          <div className="flex flex-wrap items-center gap-3 py-5"><button onClick={share} className="control-button" aria-label={rd.shareTafsir}><Share2 /></button><button onClick={() => setFontLarge((v) => !v)} className={`control-button ${fontLarge ? 'text-[var(--accent)]' : ''}`} aria-label={rd.changeFontSize}><Type /></button><select value={language} onChange={(e) => setLanguage(e.target.value)} className="h-10 rounded-lg bg-surface-3 px-4 text-sm outline-none">{languages.map((item) => <option key={item} value={item}>{LANGUAGE_NAMES[item] || item.replace(/\b\w/g, (letter) => letter.toUpperCase())}</option>)}</select>{visibleResources.map((item) => <button key={item.id} onClick={() => setResourceId(item.id)} className={`rounded-full px-4 py-2 text-sm ${resourceId === item.id ? 'bg-[var(--accent)] font-semibold text-white' : 'bg-surface-3 text-ink-3 hover:bg-line'}`}>{item.name}</button>)}</div>
          {groupedRange && <div className="rounded-md bg-[var(--accent)]/10 px-5 py-4 text-sm sm:text-base">You are reading a tafsir for the group of verses {groupedRange}.</div>}
          {contentLoading ? <div className="flex min-h-52 items-center justify-center gap-3 text-ink-muted"><Loader2 className="animate-spin" />{fmt(rd.loadingSource, { name: resources.find((item) => item.id === resourceId)?.name ?? '' })}</div> : tafsir ? <article className={`tafsir-study-content py-7 leading-8 text-ink-2 ${fontLarge ? 'text-xl' : 'text-base sm:text-lg'}`} dangerouslySetInnerHTML={{ __html: cleanHtml(tafsir.text) }} /> : <div className="py-16 text-center text-ink-muted">{rd.noTafsirSource}</div>}
        </>}
      </div>
    </Dialog.Content>
  </Dialog.Portal></Dialog.Root>;
}

function Selector({ children }: { children: React.ReactNode }) { return <button className="flex h-10 items-center gap-3 rounded-lg bg-surface-3 px-4 text-sm [&_svg]:h-4 [&_svg]:w-4">{children}</button>; }
function StudyTab({ icon, label, active = false }: { icon: React.ReactNode; label: string; active?: boolean }) { return <button className={`flex shrink-0 items-center gap-2 border-b-2 py-4 text-sm sm:text-base ${active ? 'border-[var(--accent)] font-semibold text-[var(--accent)]' : 'border-transparent'}`}><span className="[&_svg]:h-5 [&_svg]:w-5">{icon}</span>{label}</button>; }
