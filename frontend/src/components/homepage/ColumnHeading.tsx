import Link from '@/components/i18n/LocaleLink';

export function ColumnHeading({
  id,
  title,
  icon,
  href,
  action,
}: {
  id: string;
  title: string;
  icon: React.ReactNode;
  href: string;
  action: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 border-b border-line px-4 py-2.5">
      <div className="flex min-h-11 items-center gap-2.5">
        <span className="qp-icon-coral">{icon}</span>
        <h2 id={id} className="qp-heading font-serif text-xl font-bold">
          {title}
        </h2>
      </div>
      <Link href={href} className="qp-action text-[13px]">
        {action}
      </Link>
    </div>
  );
}
