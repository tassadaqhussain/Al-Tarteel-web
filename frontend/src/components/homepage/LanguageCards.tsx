'use client';

import { BookOpen, Check } from 'lucide-react';
import { useUi } from '@/components/i18n/LocaleProvider';
import { useT } from '@/lib/i18n';
import { useApplyUiLocale } from '@/hooks/useApplyUiLocale';
import { CONTENT_LOCALES, localeConfig, localePath } from '@/lib/i18n/content-locales';
import { SectionTitle } from './SectionTitle';

/** The four Quran translation languages. Choosing one saves it and opens that language's home. */
export function LanguageCards() {
  const h = useUi().homeV3;
  const { locale } = useT();
  const { applyUiLocale, applying } = useApplyUiLocale();
  return (
    <section aria-labelledby="language-title" className="qp-shell py-12">
      <SectionTitle id="language-title" title={h.languageTitle} sub={h.languageSub} />
      <ul className="mx-auto grid max-w-5xl grid-cols-2 gap-3 md:grid-cols-4">
        {CONTENT_LOCALES.map((loc) => {
          const current = locale === loc;
          return (
            <li key={loc}>
              {/* A real link for crawlers and no-JS; the click also saves the preference. */}
              <a
                href={localePath(loc, '/')}
                hrefLang={loc}
                lang={loc}
                aria-current={current ? 'true' : undefined}
                aria-disabled={applying !== null}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                  e.preventDefault();
                  if (!current) void applyUiLocale(loc);
                }}
                className={`flex min-h-16 items-center justify-center gap-3 rounded-2xl border px-3 font-semibold transition ${current ? 'border-transparent bg-[var(--accent)] text-[var(--accent-contrast)]' : 'border-line bg-surface text-ink hover:border-[rgb(var(--c-gold))]'}`}
              >
                <BookOpen className="h-5 w-5 shrink-0 opacity-80" aria-hidden />
                <span className="text-lg">{localeConfig(loc).nativeName}</span>
                {current ? <Check className="h-4 w-4 shrink-0" aria-hidden /> : null}
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
