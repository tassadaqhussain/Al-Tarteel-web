import { ArrowRight } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { StarBadge } from './Ornaments';

export function SectionHeading({ id, title, subtitle, href, action }: { id: string; title: string; subtitle: string; href?: string; action?: string }) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4">
      <div className="flex min-w-0 items-start gap-3">
        <StarBadge className="mt-0.5 h-9 w-9" />
        <div className="min-w-0">
          <h2 id={id} className="qp-heading font-serif text-2xl font-bold leading-tight sm:text-[1.75rem]">{title}</h2>
          <p className="text-sm text-ink-2">{subtitle}</p>
        </div>
      </div>
      {href && action ? (
        <Link href={href} className="qp-action">
          {action}
          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}
