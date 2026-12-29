import { ArrowRight } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';

interface Props {
  id: string;
  title: string;
  href?: string;
  action?: string;
}

export function SectionHeading({ id, title, href, action }: Props) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3">
      <h2 id={id} className="qp-heading font-serif text-xl font-bold sm:text-2xl">
        {title}
      </h2>
      {href ? (
        <Link href={href} className="inline-flex min-h-11 items-center gap-1.5 text-[13px] font-semibold text-[var(--accent)] hover:underline">
          {action}
          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}
