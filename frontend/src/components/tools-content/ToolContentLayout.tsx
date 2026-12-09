import type { ReactNode } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { journeyFontVars } from '@/components/journey/fonts';
import { TOOL_PAGES, toolBreadcrumbs, toolJsonLd, type ToolPageKey } from '@/lib/seo/tools';

/** Shown on every tools page: the rules are not yet reviewed by a qualified scholar. */
export function UnreviewedNotice() {
  return (
    <aside
      role="note"
      className="rounded-xl border border-[var(--accent)]/30 bg-surface-card p-4 text-sm leading-7 text-ink-2"
    >
      <strong className="text-ink">Review status: not yet reviewed by a scholar.</strong> The rules on this
      page have not been checked by a qualified Islamic scholar. Results are estimates to help you
      organise your thinking, not a fatwa or legal advice. Scholars differ on several points, so for a
      ruling that applies to you, ask a qualified scholar. If you find a mistake, please{' '}
      <Link href="/contact" className="font-medium text-[var(--accent)] hover:underline">
        report it
      </Link>
      .
    </aside>
  );
}

/** Server-rendered shell for tools content pages (hub, guides, methodology). */
export async function ToolContentLayout({
  pageKey,
  children,
  showNotice = true,
}: {
  pageKey: ToolPageKey;
  children: ReactNode;
  showNotice?: boolean;
}) {
  const page = TOOL_PAGES[pageKey];
  const crumbs = toolBreadcrumbs(pageKey);
  return (
    <div className={`qp-journey qp-journey-page ${journeyFontVars} flex min-h-screen flex-col bg-surface-app`}>
      <Header />
      <JsonLd data={toolJsonLd(pageKey)} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16 pt-5 sm:px-6 lg:pt-8">
        <Breadcrumbs items={crumbs} withJsonLd={false} />
        <p className="qp-eyebrow mt-4">Islamic Tools</p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-ink sm:text-4xl">{page.name}</h1>
        <p className="mt-3 text-base leading-8 text-ink-2">{page.description}</p>
        {showNotice && (
          <div className="mt-5">
            <UnreviewedNotice />
          </div>
        )}
        <div className="mt-8 space-y-5 text-[15px] leading-8 text-ink-2 sm:text-base [&_h2]:mt-10 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-ink [&_li]:ms-5 [&_li]:list-disc [&_a]:font-medium [&_a]:text-[var(--accent)] [&_a:hover]:underline">
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
