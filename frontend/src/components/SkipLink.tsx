'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useAppLocale } from '@/components/i18n/LocaleProvider';
import type { AppLocale } from '@/lib/i18n/app-locales';

const LABELS: Record<AppLocale, string> = {
  en: 'Skip to main content',
  ar: 'الانتقال إلى المحتوى الرئيسي',
  bn: 'মূল বিষয়বস্তুতে যান',
  fa: 'رفتن به محتوای اصلی',
  fr: 'Aller au contenu principal',
  hi: 'मुख्य सामग्री पर जाएं',
  id: 'Langsung ke konten utama',
  it: 'Vai al contenuto principale',
  nl: 'Naar hoofdinhoud',
  ps: 'اصلي منځپانګې ته لاړ شئ',
  pt: 'Ir para o conteúdo principal',
  ru: 'Перейти к основному содержимому',
  sq: 'Kalo te përmbajtja kryesore',
  th: 'ข้ามไปยังเนื้อหาหลัก',
  tr: 'Ana içeriğe geç',
  ur: 'مرکزی مواد پر جائیں',
  zh: '跳至主要内容',
  ms: 'Langkau ke kandungan utama',
  es: 'Saltar al contenido principal',
  sw: 'Ruka hadi maudhui makuu',
  vi: 'Chuyển đến nội dung chính',
};

/** First Tab stop on every page; visible only while focused (WCAG 2.4.1). */
export function SkipLink() {
  const locale = useAppLocale();
  const pathname = usePathname();
  const [targetId, setTargetId] = useState('main-content');
  useEffect(() => {
    const main = document.querySelector('main');
    if (!main) return;
    if (!main.id) main.id = 'main-content';
    setTargetId(main.id);
  }, [pathname]);
  return (
    <a
      href={`#${targetId}`}
      onClick={(e) => {
        const main = document.querySelector('main');
        if (!main) return;
        e.preventDefault();
        main.setAttribute('tabindex', '-1');
        main.focus({ preventScroll: true });
        main.scrollIntoView();
      }}
      className="sr-only rounded-md bg-[var(--accent)] text-sm font-semibold text-[var(--accent-contrast)] focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[100] focus:px-4 focus:py-2.5"
    >
      {LABELS[locale]}
    </a>
  );
}
