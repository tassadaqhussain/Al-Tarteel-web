import { fmt } from '@/lib/i18n/format';
import { RichText } from '@/components/i18n/RichText';
import { getUi } from '@/lib/i18n/ui/server';
import Link from '@/components/i18n/LocaleLink';
import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Browse Quran by Juz (30 Parts)',
  description: 'Read the Holy Quran divided into 30 Juz (parts) with Arabic text, translations, and audio.',
  path: '/juz',
});

export default async function JuzIndexPage() {
  const { ui } = await getUi();
  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        <Breadcrumbs
          items={[
            { name: ui.common.home, path: '/' },
            { name: ui.common.juz, path: '/juz' },
          ]}
        />
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {ui.juzIndex.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-ink-3 sm:text-base">
          <RichText text={ui.juzIndex.intro} linkClassName="font-semibold text-[var(--accent)] hover:underline" />
        </p>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={`/juz/${n}`}
              className="group flex flex-col items-center justify-center rounded-2xl border border-line bg-surface-2/60 px-4 py-5 text-center transition hover:border-[var(--accent)] hover:bg-surface"
            >
              <span className="font-arabic text-2xl font-bold text-ink" dir="rtl" lang="ar">
                الجزء {n}
              </span>
              <span className="mt-1.5 text-sm font-semibold text-ink-2 group-hover:text-[var(--accent)]">
                {fmt(ui.common.juzN, { n })}
              </span>
            </Link>
          ))}
        </div>

        <section className="mt-10 rounded-2xl border border-line bg-surface-2/40 p-6">
          <h2 className="text-lg font-bold text-ink">{ui.juzIndex.guideTitle}</h2>
          <p className="mt-2 text-sm leading-7 text-ink-2">
            <RichText text={ui.juzIndex.guideBody} linkClassName="font-medium text-[var(--accent)] hover:underline" />
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
