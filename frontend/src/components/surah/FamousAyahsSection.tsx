import NextLink from 'next/link';
import { Sparkles } from 'lucide-react';
import { featuredAyahList } from '@/lib/seo/ayah-policy';
import { ayahLabel, ayahSeo } from '@/lib/seo';
import { getAyahPath } from '@/lib/surah-meta';
import { localeConfig, localePath, type ContentLocale } from '@/lib/i18n/content-locales';

const SECTION_HEADINGS: Record<ContentLocale, string> = {
  en: 'Famous ayahs in this surah',
  ur: 'اس سورت کی مشہور آیات',
  fa: 'آیات مشهور این سوره',
  ps: 'د دې سورت مشهور آیتونه',
};

/**
 * Server-rendered "Famous ayahs in this surah" links for surah pages.
 * Renders only when the surah contains curated featured ayahs from `ayah-policy.ts`.
 */
export function FamousAyahsSection({
  surahNumber,
  locale,
}: {
  surahNumber: number;
  locale: ContentLocale;
}) {
  const ayahs = featuredAyahList().filter((item) => item.surah === surahNumber);
  if (ayahs.length === 0) return null;

  const cfg = localeConfig(locale);
  const heading = SECTION_HEADINGS[locale];

  return (
    <nav
      aria-labelledby="famous-ayahs-heading"
      lang={locale === 'en' ? undefined : cfg.hreflang}
      dir={locale === 'en' ? undefined : cfg.dir}
      className="qr-card mt-6 p-5"
    >
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden />
        <h2 id="famous-ayahs-heading" className="qp-heading font-serif text-lg font-bold">
          {heading}
        </h2>
      </div>
      <ul className="mt-3 flex flex-wrap gap-2">
        {ayahs.map(({ ayah }) => {
          const href = localePath(locale, getAyahPath(surahNumber, ayah));
          const seoHeading = ayahSeo(surahNumber, ayah, { locale }).heading;
          const label = seoHeading.includes(' — ')
            ? seoHeading
            : `${ayahLabel(locale, surahNumber, ayah)} (${surahNumber}:${ayah})`;
          return (
            <li key={ayah}>
              <NextLink
                href={href}
                className="inline-flex min-h-9 items-center rounded-lg border border-line bg-surface-2/50 px-3 py-1.5 text-xs font-medium text-ink transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {label}
              </NextLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
