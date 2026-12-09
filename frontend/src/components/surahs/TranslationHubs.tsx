import Link from '@/components/i18n/LocaleLink';
import { Languages } from 'lucide-react';
import type { UiDict } from '@/lib/i18n/ui/en';

const HUBS = [
  { href: '/quran-english-translation', native: 'English', hreflang: undefined, key: 'englishHub' },
  { href: '/quran-urdu-translation', native: 'اردو', hreflang: 'ur', key: 'urduHub' },
  { href: '/quran-pashto-translation', native: 'پښتو', hreflang: 'ps', key: 'pashtoHub' },
  { href: '/quran-persian-translation', native: 'فارسی', hreflang: 'fa', key: 'persianHub' },
] as const;

/** Sage band linking to the existing translation hub routes, labelled in each native script. */
export function TranslationHubs({ ui }: { ui: UiDict }) {
  const d = ui.surahDirectory as unknown as Record<string, string>;
  return (
    <section aria-labelledby="translation-hubs" className="mt-14 rounded-xl border border-line bg-surface-3 p-5 sm:p-7">
      <div className="flex items-center gap-2.5">
        <Languages className="h-5 w-5 text-[var(--accent)]" aria-hidden />
        <h2 id="translation-hubs" className="font-serif text-xl font-bold text-ink sm:text-2xl">
          {d.translationsTitle}
        </h2>
      </div>
      <p className="mt-2 max-w-3xl text-sm leading-7 text-ink-2">{d.translationsBody}</p>
      <p className="mt-1 text-sm text-ink-3">{ui.surahsPage.translationsLead}</p>
      <ul className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {HUBS.map((h) => (
          <li key={h.href}>
            <Link
              href={h.href}
              hrefLang={h.hreflang}
              className="flex min-h-[60px] flex-col justify-center rounded-lg border border-line bg-surface px-4 py-2.5 transition hover:border-[var(--accent)]"
            >
              <span lang={h.hreflang ?? 'en'} className="text-lg font-semibold leading-tight text-ink">
                {h.native}
              </span>
              <span className="text-xs text-ink-muted">{d[h.key]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
