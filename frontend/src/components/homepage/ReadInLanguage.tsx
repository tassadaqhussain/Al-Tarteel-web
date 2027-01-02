'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { BookOpen, Check, Globe, Loader2 } from 'lucide-react';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';
import { useApplyUiLocale } from '@/hooks/useApplyUiLocale';
import type { AppLocale } from '@/lib/i18n/app-locales';
import { CONTENT_LOCALES, localeConfig, localePath } from '@/lib/i18n/content-locales';
import { LANGUAGES } from '@/lib/i18n/languages';
import { getLandingCopy } from '@/lib/i18n/landing-copy';
import { cn } from '@/lib/utils';
import { OrnamentalSectionHeading } from './SectionHeading';

const LanguagePanel = dynamic(
  () => import('@/components/LanguagePanel').then((m) => m.LanguagePanel),
  { ssr: false },
);

/**
 * Interactive "Read in your language" cards for English, Urdu, Pashto, and Persian
 * plus a button to open the full 21-language selector drawer so every interface
 * locale is accessible and clearly indicated.
 */
export function ReadInLanguage({ locale }: { locale?: AppLocale }) {
  const ctxLocale = useAppLocale();
  const activeLocale = locale ?? ctxLocale;
  const ui = useUi();
  const c = getLandingCopy(activeLocale, ui);
  const { applyUiLocale, applying } = useApplyUiLocale();
  const [panelOpen, setPanelOpen] = useState(false);

  const isPrimaryCard = (CONTENT_LOCALES as readonly string[]).includes(activeLocale);
  const activeLangLabel = LANGUAGES.find((l) => l.code === activeLocale)?.label ?? 'English';

  return (
    <section
      aria-labelledby="read-language-heading"
      className="mx-auto w-full max-w-[1040px] px-4 pb-10 pt-5 sm:px-6 sm:pb-12 sm:pt-6"
    >
      <OrnamentalSectionHeading
        id="read-language-heading"
        title={c.languageTitle}
        subtitle={c.languageSubtitle}
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-3.5">
        {CONTENT_LOCALES.map((code) => {
          const cfg = localeConfig(code);
          const isActive = activeLocale === code;
          const isLoading = applying === code;

          const href = localePath(code, '/');

          return (
            <a
              key={code}
              href={href}
              hrefLang={cfg.hreflang}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                if (applying === null) void applyUiLocale(code);
              }}
              aria-current={isActive ? 'page' : undefined}
              aria-disabled={applying !== null ? true : undefined}
              className={cn(
                'relative flex min-h-[64px] items-center justify-center gap-2.5 rounded-xl border px-4 py-3 text-start transition',
                applying !== null && 'pointer-events-none opacity-70',
                isActive
                  ? 'border-[#123F3B] bg-[#123F3B] text-white shadow-[0_4px_14px_rgba(18,63,59,0.2)] dark:border-[#2B6E66] dark:bg-[#1A4D47]'
                  : 'border-[#E2D9C8] bg-white text-[#102F2C] shadow-[0_1px_4px_rgba(16,47,44,0.03)] hover:border-[#B89A5F] hover:bg-[#FFFDF8] dark:border-[#264640] dark:bg-[#132522] dark:text-[#F6F2E8]',
              )}
            >
              {isLoading ? (
                <Loader2
                  className={cn('h-4 w-4 shrink-0 animate-spin', isActive ? 'text-[#F0E7D5]' : 'text-[#B89A5F]')}
                  aria-hidden="true"
                />
              ) : (
                <BookOpen
                  className={cn('h-4 w-4 shrink-0', isActive ? 'text-[#D8BE84]' : 'text-[#B89A5F]')}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              )}

              <span className="flex flex-col items-center leading-tight">
                <span
                  lang={cfg.hreflang}
                  dir={cfg.dir}
                  className={cn(
                    code === 'en' ? 'text-[15px] font-bold' : 'text-base font-bold',
                    isActive ? 'text-white' : 'text-[#102F2C] dark:text-[#F6F2E8]',
                  )}
                >
                  {cfg.nativeName}
                </span>
                {code !== 'en' ? (
                  <span
                    className={cn(
                      'mt-0.5 text-[11px]',
                      isActive ? 'text-[#C8D8D3]' : 'text-[#52635F] dark:text-[#9CB0AA]',
                    )}
                  >
                    {cfg.englishName}
                  </span>
                ) : null}
              </span>

              {isActive ? (
                <span
                  aria-hidden="true"
                  className="absolute end-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#B89A5F] text-[#102F2C]"
                >
                  <Check className="h-2.5 w-2.5" strokeWidth={3} />
                </span>
              ) : null}
            </a>
          );
        })}
      </div>

      <div className="mt-4 flex justify-center">
        <button
          type="button"
          onClick={() => setPanelOpen(true)}
          className={cn(
            'inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-xs font-semibold transition sm:text-[13px]',
            !isPrimaryCard
              ? 'border-[#123F3B] bg-[#123F3B] text-white hover:bg-[#0C302D]'
              : 'border-[#E2D9C8] bg-white text-[#123F3B] hover:border-[#B89A5F] hover:bg-[#FFFDF8] dark:border-[#264640] dark:bg-[#132522] dark:text-[#D8BE84]',
          )}
        >
          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{!isPrimaryCard ? `${activeLangLabel} · ${c.moreLanguages}` : c.moreLanguages}</span>
        </button>
      </div>

      {panelOpen ? <LanguagePanel open={panelOpen} onOpenChange={setPanelOpen} /> : null}
    </section>
  );
}
