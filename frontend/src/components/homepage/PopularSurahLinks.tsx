import Link from '@/components/i18n/LocaleLink';
import { getSurahPath, SURAH_SIMPLE_NAMES } from '@/lib/surah-meta';

const POPULAR = [1, 18, 36, 55, 67];

export function PopularSurahLinks({ label }: { label: string }) {
  return (
    <nav aria-label={label} className="qp-no-scrollbar -mx-4 mt-3 overflow-x-auto px-4 sm:mx-0 sm:overflow-visible sm:px-0">
      <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
        {POPULAR.map((n) => (
          <li key={n}>
            <Link
              href={getSurahPath(n)}
              className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full border border-line-strong px-4 text-[13px] font-medium text-ink transition hover:border-[var(--accent)] hover:text-[var(--accent)] lg:min-h-9"
            >
              <span lang="en">{SURAH_SIMPLE_NAMES[n]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
