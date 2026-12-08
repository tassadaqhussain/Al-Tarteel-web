'use client';
import { useUi } from '@/components/i18n/LocaleProvider';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { getFaqItems } from '@/lib/quranic-calendar';
import { cn } from '@/lib/utils';

export function FaqSection() {
  const qy = useUi().quranInYear;
  const items = getFaqItems().map((item, i) => {
    const n = (i + 1) as 1 | 2 | 3 | 4 | 5;
    return {
      question: qy.faq[`q${n}`] || item.question,
      answer: qy.faq[`a${n}`] || item.answer,
    };
  });
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h2 className="mb-5 text-2xl font-bold text-ink sm:text-3xl">
        {qy.faqTitle}
      </h2>
      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
        {items.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={item.question} className="border-b border-line last:border-b-0">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                className={cn(
                  'flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition',
                  isOpen ? 'bg-surface-2' : 'hover:bg-surface-2'
                )}
              >
                <span className="text-sm font-semibold text-ink sm:text-base">
                  {item.question}
                </span>
                <ChevronDown
                  className={cn(
                    'h-5 w-5 shrink-0 text-ink-faint transition-transform',
                    isOpen && 'rotate-180'
                  )}
                />
              </button>
              {isOpen && (
                <p className="px-5 pb-5 text-sm leading-relaxed text-ink-3">{item.answer}</p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
