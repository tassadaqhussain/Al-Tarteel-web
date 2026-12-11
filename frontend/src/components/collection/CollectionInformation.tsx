import { ArrowRight } from 'lucide-react';
import type { UiDict } from '@/lib/i18n/ui/en';

/** Short, existing description of the collection with a link to the full text. */
export function CollectionInformation({ c, name, text }: { c: UiDict['collection']; name: string; text: string }) {
  return (
    <section aria-label={c.aboutTitle.replace('{name}', name)} className="qc-card mt-4 p-3">
      <h2 className="font-serif text-base font-bold text-ink">{c.aboutTitle.replace('{name}', name)}</h2>
      <p className="mt-1.5 line-clamp-5 text-[13px] leading-6 text-ink-3">{text}</p>
      <a href="#about-collection" className="mt-1 inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline">
        {c.readMore}
        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
      </a>
    </section>
  );
}
