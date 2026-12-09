import Link from '@/components/i18n/LocaleLink';
import { ArrowRight } from 'lucide-react';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { FeaturedArticleLayout } from '@/components/journey/FeaturedArticleLayout';
import { journeyFontVars } from '@/components/journey/fonts';
import { MobileBottomNavigation } from '@/components/journey/MobileBottomNavigation';
import { QuranSectionHeading } from '@/components/journey/QuranSectionHeading';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { ToolCard } from '@/components/tools/ToolCard';
import { ToolHero } from '@/components/tools/ToolHero';
import { ToolNotice } from '@/components/tools/ToolNotice';
import { getArticleBySlug } from '@/lib/articles';
import { getUi } from '@/lib/i18n/ui/server';
import { JsonLd } from '@/components/seo/JsonLd';
import { toolJsonLd, toolMetadata } from '@/lib/seo/tools';
import { getAyahPath } from '@/lib/surah-meta';
import { ALL_TOOL_VERSES, TOOLS } from '@/lib/tools/registry';
import { loadToolVerses } from '@/lib/tools/verses';

export const revalidate = 3600;

export const metadata = toolMetadata('tools');


const SECTION = 'mx-auto w-full max-w-[1400px] px-4 pt-10 sm:px-8 lg:px-12 lg:pt-14';

export default async function ToolsPage() {
  const { ui } = await getUi();
  const t = ui.tools;
  const l = t.landing;
  const verses = await loadToolVerses(ALL_TOOL_VERSES);
  const articles = ['benefits-of-charity-and-zakat', 'five-pillars-of-islam-explained']
    .map((s) => getArticleBySlug(s))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));
  const j = ui.journey;
  return (
    <div className={`qp-journey qp-journey-page ${journeyFontVars} flex min-h-screen flex-col bg-surface-app text-ink`}>
      <JsonLd data={toolJsonLd('tools')} />
      <Header />
      <ToolHero eyebrow={l.eyebrow} title={l.title} lead={l.intro} />
      <main className="w-full flex-1 pb-12">
        <div className={SECTION}>
          <Breadcrumbs
            withJsonLd={false}
            items={[
              { name: ui.common.home, path: '/' },
              { name: t.breadcrumb, path: '/tools' },
            ]}
          />
          <ToolNotice t={t.common} />
        </div>

        <section aria-labelledby="tools-title" className={SECTION}>
          <QuranSectionHeading id="tools-title" eyebrow={t.homeEyebrow} title={l.toolsTitle} />
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 xl:grid-cols-3" role="list" aria-label={t.cardsAria}>
            {TOOLS.map((tool) => (
              <div key={tool.id} role="listitem" className="contents">
                <ToolCard tool={tool} t={t} />
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="guidance-title" className={SECTION}>
          <QuranSectionHeading id="guidance-title" eyebrow={l.guidanceEyebrow} title={l.guidanceTitle} />
          <p className="-mt-3 mb-5 max-w-2xl text-sm text-ink-2">{l.guidanceIntro}</p>
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
            {ALL_TOOL_VERSES.map((ref) => {
              const v = verses[ref];
              const [s, a] = ref.split(':').map(Number);
              return (
                <li key={ref} className="qp-parchment p-5">
                  {v ? (
                    <>
                      <p lang="ar" dir="rtl" className="font-arabic text-[24px] leading-[2.1] text-ink">{v.arabic}</p>
                      {v.translation ? <p className="mt-1 text-sm italic leading-6 text-ink-2">{v.translation}</p> : null}
                      <p className="mt-2 text-xs font-medium text-[rgb(var(--qp-gold-text))]">
                        {v.surahName} {ref} · {t.common.translationBy}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-ink-2">{t.common.verseUnavailable}</p>
                  )}
                  <Link href={getAyahPath(s, a)} className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline">
                    {ref} · {t.common.readInContext}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {articles.length > 0 && (
          <section aria-labelledby="tools-articles" className={SECTION}>
            <QuranSectionHeading id="tools-articles" eyebrow={l.articlesEyebrow} title={l.articlesTitle} href="/articles" hrefLabel={j.viewAllArticles} />
            <FeaturedArticleLayout articles={articles} labels={{ featured: j.featured, minRead: j.minRead, readArticle: j.readArticle }} />
          </section>
        )}

        <section aria-labelledby="tools-faq" className={SECTION}>
          <QuranSectionHeading id="tools-faq" title={l.faqTitle} />
          <div className="max-w-3xl space-y-3">
            {l.faqs.map((f) => (
              <details key={f.q} className="qp-card group p-4">
                <summary className="min-h-11 cursor-pointer list-none text-sm font-bold text-ink marker:hidden">{f.q}</summary>
                <p className="mt-2 text-sm leading-6 text-ink-2">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
      <MobileBottomNavigation />
    </div>
  );
}
