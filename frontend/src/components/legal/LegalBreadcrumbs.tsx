import { Breadcrumbs, type BreadcrumbItem } from '@/components/seo/Breadcrumbs';

interface LegalBreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

/**
 * Semantic breadcrumb navigation placed above the Trust & Transparency hero banner.
 * Emits BreadcrumbList JSON-LD via the shared Breadcrumbs component.
 */
export function LegalBreadcrumbs({ items, className }: LegalBreadcrumbsProps) {
  return (
    <div data-legal-no-print>
      <Breadcrumbs items={items} className={className} />
    </div>
  );
}
