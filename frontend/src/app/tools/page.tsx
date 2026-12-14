import Link from '@/components/i18n/LocaleLink';
import { ArrowRight, ChevronDown } from 'lucide-react';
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


const SECTION = 'mx-auto w-full max-w-[1400px] px-4 pt-12 sm:px-8 lg:px-12 lg:pt-16';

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
          <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2 lg:gap-6" role="list" aria-label={t.cardsAria}>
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
          <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 md:grid-cols-2 lg:gap-6">
            {TOOLS.map((tool) => (
              <div key={tool.id}>
                <h3 className="mb-3 flex items-center gap-2 border-b border-line pb-2 font-serif text-lg font-bold text-ink">
                  <span className="h-2 w-2 rotate-45 bg-[rgb(var(--qp-gold-text))]" aria-hidden />
                  {t.items[tool.id].title}
                </h3>
                <ul className="space-y-4">
                  {tool.verses.map((ref) => {
                    const v = verses[ref];
                    const [s, a] = ref.split(':').map(Number);
                    return (
                      <li key={ref} className="qp-parchment p-5 sm:p-6">
                        {v ? (
                          <>
                            <p className="mb-3 inline-flex rounded-full bg-[rgb(var(--qp-gold-text))]/10 px-2.5 py-1 text-xs font-bold text-[rgb(var(--qp-gold-text))]">
                              {v.surahName} {ref}
                            </p>
                            <p lang="ar" dir="rtl" className="font-arabic text-[24px] leading-[2.1] text-ink sm:text-[26px]">{v.arabic}</p>
                            {v.translation ? <p className="mt-3 text-sm leading-6 text-ink-2">{v.translation}</p> : null}
                            <p className="mt-2 text-xs text-ink-muted">{t.common.translationBy}</p>
                          </>
                        ) : (
                          <p className="text-sm text-ink-2">{t.common.verseUnavailable}</p>
                        )}
                        <Link href={getAyahPath(s, a)} className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline">
                          {t.common.readInContext}
                          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {articles.length > 0 && (
          <section aria-labelledby="tools-articles" className={SECTION}>
            <QuranSectionHeading id="tools-articles" eyebrow={l.articlesEyebrow} title={l.articlesTitle} href="/articles" hrefLabel={j.viewAllArticles} />
            <FeaturedArticleLayout articles={articles} labels={{ featured: j.featured, minRead: j.minRead, readArticle: j.readArticle }} />
          </section>
        )}

        <section aria-labelledby="tools-faq" className={SECTION}>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12">
            <QuranSectionHeading id="tools-faq" title={l.faqTitle} className="lg:sticky lg:top-24 lg:self-start" />
            <div className="space-y-3">
              {l.faqs.map((f) => (
                <details key={f.q} className="qp-card group px-5 py-1 open:shadow-sm">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-ink marker:hidden [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <ChevronDown className="h-5 w-5 shrink-0 text-[var(--accent)] transition-transform [details[open]_&]:rotate-180" aria-hidden />
                  </summary>
                  <p className="pb-4 text-sm leading-6 text-ink-2">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <MobileBottomNavigation />
    </div>
  );
}
