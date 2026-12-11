import { IslamicOrnamentalFrame, SurahNumberBadge } from '@/components/reader/workspace/ornaments';
import Link from '@/components/i18n/LocaleLink';
import type { UiDict } from '@/lib/i18n/ui/en';
import type { CollectionSectionLite } from './CollectionProvider';
import { SurahSectionActions } from './SurahSectionActions';

/** Surah introduction: number, names, facts and actions inside the shared gold frame. */
export function OrnamentalSurahHeader({
  c,
  section,
  caption,
  revelation,
}: {
  c: UiDict['collection'];
  section: CollectionSectionLite;
  caption?: string;
  revelation?: string;
}) {
  const count = section.partial
    ? c.verseRange.replace('{from}', String(section.from)).replace('{to}', String(section.to))
    : section.count === 1
      ? c.ayahCountOne
      : c.ayahCount.replace('{n}', String(section.count));
  const facts = [count, revelation === 'makkah' ? c.makki : revelation === 'madinah' ? c.madani : null, caption].filter(Boolean);

  return (
    <header>
      <IslamicOrnamentalFrame>
        <div className="px-6 py-5 sm:px-14 lg:px-24">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <div className="flex min-w-0 items-center gap-3">
              <SurahNumberBadge number={section.surah} className="h-12 w-12" />
              <div className="min-w-0">
                <h2 id={`${section.id}-title`} className="font-serif text-2xl font-bold leading-tight text-ink">
                  <Link href={section.href} className="hover:underline">
                    {section.name}
                  </Link>
                </h2>
                {section.meaning && section.meaning !== section.name && <p className="text-sm text-ink-3">{section.meaning}</p>}
                <p className="text-[13px] font-medium text-[rgb(var(--qr-gold-text))]">{facts.join(' · ')}</p>
              </div>
            </div>
            {/* The auto margin sits on a wrapper: on the rtl span "start" would be the wrong side. */}
            <div className="ms-auto">
              <span lang="ar" dir="rtl" translate="no" className="font-arabic block text-4xl leading-[1.8] text-[rgb(var(--qr-emerald))] sm:text-5xl">
                {section.arabicName}
              </span>
            </div>
          </div>
          <SurahSectionActions section={section} />
        </div>
      </IslamicOrnamentalFrame>
    </header>
  );
}
