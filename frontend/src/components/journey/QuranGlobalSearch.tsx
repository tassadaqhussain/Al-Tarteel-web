'use client';

import Link from '@/components/i18n/LocaleLink';
import { SmartSearchBox } from '@/components/search/SmartSearchBox';
import { useUi } from '@/components/i18n/LocaleProvider';

const QUICK_CHIPS = [
  { key: 'fatihah', label: 'Al-Fatihah', href: '/al-fatihah' },
  { key: 'kahf', label: 'Al-Kahf', href: '/al-kahf' },
  { key: 'yasin', label: 'Ya-Sin', href: '/ya-sin' },
  { key: 'mulk', label: 'Al-Mulk', href: '/al-mulk' },
  { key: 'kursi', label: null, href: '/al-baqarah/255' },
] as const;

/**
 * Hero search. Wraps the existing SmartSearchBox (surah names, ayah references,
 * Arabic, topics, voice, recent searches, categorised suggestions) and adds the
 * quick-jump chips. Search behaviour itself is unchanged.
 */
export function QuranGlobalSearch({ className }: { className?: string }) {
  const j = useUi().journey;
  return (
    <div className={className} role="search" aria-label={j.searchAria}>
      <SmartSearchBox
        variant="hero"
        placeholder={j.searchPlaceholder}
        searchButtonLabel={j.searchButton}
      />
      <p className="mt-2 text-xs text-ink-muted">{j.searchHint}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-ink-muted">{j.quickJump}</span>
        {QUICK_CHIPS.map((c) => (
          <Link
            key={c.key}
            href={c.href}
            className="inline-flex min-h-9 items-center rounded-full border border-line-strong bg-surface px-3.5 text-xs font-semibold text-ink-2 transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            {c.label ?? j.ayatulKursi}
          </Link>
        ))}
      </div>
    </div>
  );
}
