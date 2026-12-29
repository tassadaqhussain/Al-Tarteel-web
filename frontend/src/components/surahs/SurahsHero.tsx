import Image from 'next/image';
import Link from '@/components/i18n/LocaleLink';
import { ArrowRight, Headphones } from 'lucide-react';
import { RichText } from '@/components/i18n/RichText';
import { PageHeading } from '@/components/page/PageHeading';
import { fmt } from '@/lib/i18n/format';
import type { UiDict } from '@/lib/i18n/ui/en';

/** Compact split hero: editorial copy left, arched Quran-on-rehal photograph right. */
export function SurahsHero({
  ui,
  translationCount,
}: {
  ui: UiDict;
  translationCount: number | null;
}) {
  const p = ui.surahsPage;
  const s = ui.surahs;
  const stats = [
    { value: 114, label: p.statSurahs },
    { value: 30, label: p.statJuz },
    ...(translationCount ? [{ value: translationCount, label: p.statTranslations }] : []),
  ];
  return (
    <PageHeading
      titleId="surahs-hero-heading"
      eyebrow={p.eyebrow}
      title={s.title}
      intro={<RichText text={s.intro} linkClassName="font-semibold text-[var(--accent)] hover:underline" />}
      aside={
        <div className="hidden lg:block">
          <div className="qp-arch relative h-[250px] w-[200px] overflow-hidden border border-[rgb(var(--c-gold))]/70 bg-surface p-1.5">
            <div className="qp-arch relative h-full w-full overflow-hidden">
              <Image
                src="/images/quran-hero-v2.png"
                alt={ui.home.heroImageAlt}
                fill
                priority
                quality={75}
                sizes="450px"
                className="object-cover object-[78%_62%]"
              />
            </div>
          </div>
        </div>
      }
    >
          <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
            {stats.map((st) => (
              <div key={st.label} className="flex items-baseline gap-2">
                <dd className="font-serif text-xl font-bold text-ink">{fmt('{n}', { n: st.value })}</dd>
                <dt className="text-xs font-medium text-ink-muted">{st.label}</dt>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/al-fatihah"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-contrast)] transition hover:opacity-90"
            >
              {p.startReading}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
            </Link>
            <Link
              href="/reciters"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[rgb(var(--c-gold))] bg-surface px-5 text-sm font-semibold text-ink transition hover:bg-surface-2"
            >
              <Headphones className="h-4 w-4 text-[var(--accent)]" aria-hidden />
              {p.listenToQuran}
            </Link>
          </div>
    </PageHeading>
  );
}
