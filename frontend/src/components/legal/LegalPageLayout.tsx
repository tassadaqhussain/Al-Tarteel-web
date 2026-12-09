import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { JsonLd } from '@/components/seo/JsonLd';
import { journeyFontVars } from '@/components/journey/fonts';
import { absoluteUrl } from '@/lib/seo';
import { LegalBreadcrumbs } from './LegalBreadcrumbs';
import { LegalPageHero } from './LegalPageHero';
import { PrivacyHighlight } from './PrivacyHighlight';
import { MobileLegalNavigation } from './MobileLegalNavigation';
import { LegalTableOfContents } from './LegalTableOfContents';
import { LegalDocument } from './LegalDocument';
import { LegalContactPanel } from './LegalContactPanel';
import type { LegalDocumentConfig } from './types';

interface LegalPageLayoutProps {
  config: LegalDocumentConfig;
  jsonLd?: Record<string, unknown>[];
  showAccountLink?: boolean;
}

/**
 * Reusable Trust & Transparency page layout for Privacy Policy, Terms of Service,
 * Sources & Editorial Policy, Cookie Policy, and related legal documents.
 */
export function LegalPageLayout({
  config,
  jsonLd,
  showAccountLink = true,
}: LegalPageLayoutProps) {
  const canonicalUrl = absoluteUrl(config.canonicalPath);
  const tocItems = config.sections.map((s) => ({
    id: s.id,
    number: s.number,
    title: s.title,
  }));

  return (
    <div
      className={`qp-legal ${journeyFontVars} flex min-h-screen flex-col bg-surface-app text-ink`}
    >
      <Header />
      {jsonLd && jsonLd.length > 0 && <JsonLd data={jsonLd} />}

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <LegalBreadcrumbs items={config.breadcrumbs} />

        <LegalPageHero
          eyebrow={config.eyebrow}
          title={config.heroTitle}
          subtitle={config.heroSubtitle}
          documentLabel={config.documentLabel}
          lastUpdated={config.lastUpdated}
          effectiveDate={config.effectiveDate}
        />

        {config.highlights && config.highlights.length > 0 && (
          <div className="mt-6">
            <PrivacyHighlight items={config.highlights} />
          </div>
        )}

        <div className="mt-6 lg:hidden">
          <MobileLegalNavigation sections={tocItems} />
        </div>

        <div className="mt-6 flex flex-col gap-8 lg:mt-8 lg:flex-row lg:items-start lg:gap-9">
          {/* Desktop sticky sidebar (240-280px) */}
          <aside
            data-legal-no-print
            className="hidden w-[264px] shrink-0 space-y-5 lg:sticky lg:top-20 lg:block"
          >
            <LegalTableOfContents sections={tocItems} />
            <LegalContactPanel
              variant="sidebar"
              title={config.contactTitle}
              description={config.contactDescription}
              showAccountLink={showAccountLink}
            />
          </aside>

          {/* Main editorial document (760-850px readable width) */}
          <div className="min-w-0 max-w-[820px] flex-1">
            <LegalDocument
              title={config.documentTitle}
              lastUpdated={config.lastUpdated}
              effectiveDate={config.effectiveDate}
              canonicalPath={config.canonicalPath}
              canonicalUrl={canonicalUrl}
              englishOnlyNotice={config.englishOnlyNotice}
              sections={config.sections}
            />

            <LegalContactPanel
              variant="footer"
              title={config.contactTitle}
              description={config.contactDescription}
              showAccountLink={showAccountLink}
            />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
