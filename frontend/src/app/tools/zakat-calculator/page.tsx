import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { journeyFontVars } from '@/components/journey/fonts';
import { MobileBottomNavigation } from '@/components/journey/MobileBottomNavigation';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { ToolHero } from '@/components/tools/ToolHero';
import { ToolNotice } from '@/components/tools/ToolNotice';
import { VerseProvider } from '@/components/tools/VerseRef';
import { ZakatCalculator } from '@/components/tools/ZakatCalculator';
import { getUi } from '@/lib/i18n/ui/server';
import { JsonLd } from '@/components/seo/JsonLd';
import { toolJsonLd, toolMetadata } from '@/lib/seo/tools';
import { TOOLS } from '@/lib/tools/registry';
import { loadToolVerses } from '@/lib/tools/verses';

export const revalidate = 3600;

export const metadata = toolMetadata('zakat-calculator');


export default async function ZakatCalculatorPage() {
  const { ui } = await getUi();
  const t = ui.tools;
  const tool = TOOLS.find((x) => x.id === 'zakat')!;
  const verses = await loadToolVerses(tool.verses);
  return (
    <div className={`qp-journey qp-journey-page ${journeyFontVars} flex min-h-screen flex-col bg-surface-app text-ink`}>
      <JsonLd data={toolJsonLd('zakat-calculator')} />
      <Header />
      <ToolHero
        eyebrow={t.zakat.eyebrow}
        title={t.zakat.title}
        arabic={t.zakat.arabicTitle}
        lead={t.zakat.lead}
        verse={verses['2:43']}
        verseEyebrow={t.zakat.verseEyebrow}
        readLabel={t.common.readInContext}
        translationBy={t.common.translationBy}
      />
      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-8 lg:px-12 lg:py-8">
        <div className="print:hidden">
          <Breadcrumbs
            withJsonLd={false}
            items={[
              { name: ui.common.home, path: '/' },
              { name: t.breadcrumb, path: '/tools' },
              { name: t.zakat.breadcrumb, path: tool.path },
            ]}
          />
        </div>
        <ToolNotice t={t.common} />
        <div className="mt-6">
          <VerseProvider verses={verses}>
            <ZakatCalculator />
          </VerseProvider>
        </div>
        <section aria-labelledby="rules-fallback" className="mt-10 max-w-3xl print:hidden">
          <h2 id="rules-fallback" className="font-serif text-xl font-bold text-ink">{t.zakat.rulesTitle}</h2>
          <p className="mt-1 text-sm text-ink-2">{t.zakat.lead}</p>
          <ul className="mt-3 list-disc space-y-1 ps-5 text-sm leading-6 text-ink-2">
            {t.zakat.rules.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-ink-muted">{t.common.reviewNote}</p>
        </section>
      </main>
      <SiteFooter />
      <MobileBottomNavigation />
    </div>
  );
}
