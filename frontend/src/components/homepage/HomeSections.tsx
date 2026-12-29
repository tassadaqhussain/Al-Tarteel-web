import Image from 'next/image';
import { ArrowRight, BookOpen, Calculator, CircleDot, Landmark, Layers, Leaf, Moon, Scale } from 'lucide-react';
import Link from '@/components/i18n/LocaleLink';
import { TOOLS, type ToolId } from '@/lib/tools/registry';
import type { UiDict } from '@/lib/i18n/ui/en';
import { SectionTitle } from './SectionTitle';

const card = 'qp-card-lift rounded-2xl border border-line bg-surface';

/** Qalqalah letters on parchment: a typographic picture for Tajweed, not Quranic text. */
function TajweedArt() {
  return (
    <div aria-hidden className="flex h-40 items-center justify-center bg-[linear-gradient(135deg,#F0E7D5,#FAF8F2)]" dir="rtl">
      <span className="font-arabic text-5xl tracking-wide text-[#123F3B]">ق ط ب ج د</span>
    </div>
  );
}

export function GuidedLearning({ ui }: { ui: UiDict }) {
  const h = ui.homeV3;
  const items = [
    { href: '/learning-plans', title: h.quranBasics, sub: h.basicsDesc, icon: BookOpen, image: '/images/article_1.png' },
    { href: '/tajweed', title: h.tajweed, sub: h.tajweedDesc, icon: BookOpen, image: null },
    { href: '/hifz', title: h.memorization, sub: h.memorizationDesc, icon: Layers, image: '/images/article_3.png' },
  ];
  return (
    <section aria-labelledby="learn-title" className="qp-shell pt-12">
      <SectionTitle id="learn-title" title={h.guidedTitle} sub={h.guidedSub} />
      <ul className="mx-auto grid max-w-5xl gap-4 md:grid-cols-3">
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className={`${card} flex h-full flex-col overflow-hidden`}>
              {item.image ? (
                <span className="relative block h-40">
                  <Image src={item.image} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover object-center" />
                </span>
              ) : (
                <TajweedArt />
              )}
              <span className="flex flex-1 flex-col p-4">
                <span className="qp-heading flex items-center gap-2 font-serif text-lg font-bold">
                  <item.icon className="h-5 w-5 text-[rgb(var(--qp-gold-text))]" aria-hidden />
                  {item.title}
                </span>
                <span className="mt-1 text-sm leading-6 text-ink-2">{item.sub}</span>
                <ArrowRight className="mt-auto h-4 w-4 self-end text-[var(--accent)] rtl:rotate-180" aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-2 text-center">
        {/* The reader opens its Tafsir panel for #tafsir. */}
        <Link href="/al-fatihah#tafsir" className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--accent)] hover:underline">
          {ui.reader.tabTafsir} · {h.tafsirSub}
        </Link>
      </div>
    </section>
  );
}

export function TopicLinks({ ui }: { ui: UiDict }) {
  const h = ui.homeV3;
  const items = [
    { href: '/4-quls', label: ui.topicLabels['4-quls'], icon: BookOpen },
    { href: '/surahs-to-read-on-friday', label: h.fridayReading, icon: Landmark },
    { href: '/surahs-before-sleeping', label: h.beforeSleep, icon: Moon },
    { href: '/short-surahs-for-prayer', label: h.shortSurahs, icon: Leaf },
    { href: '/manzil', label: ui.topicLabels.manzil, icon: CircleDot },
  ];
  return (
    <section aria-labelledby="topics-title" className="qp-shell pt-10">
      <SectionTitle id="topics-title" title={h.topicTitle} sub={h.topicSub} />
      <ul className="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((item, i) => (
          <li key={item.href} className={i === items.length - 1 ? 'col-span-2 sm:col-span-1' : undefined}>
            <Link href={item.href} className={`${card} flex min-h-14 h-full items-center justify-center gap-2.5 px-3 text-center text-sm font-semibold text-ink`}>
              <item.icon className="h-5 w-5 shrink-0 text-[rgb(var(--qp-gold-text))]" aria-hidden />
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const ICONS: Record<ToolId, typeof Calculator> = { zakat: Calculator, inheritance: Scale };

export function HomeTools({ ui }: { ui: UiDict }) {
  const t = ui.tools;
  return (
    <section aria-labelledby="tools-title" className="qp-shell pt-12">
      <SectionTitle id="tools-title" title={t.homeTitle} sub={ui.homeV3.toolsSub} />
      <ul className="mx-auto grid max-w-5xl gap-4 md:grid-cols-2">
        {TOOLS.map((tool) => {
          const Icon = ICONS[tool.id];
          return (
            <li key={tool.id}>
              <Link href={tool.path} className={`${card} flex h-full items-center gap-4 p-5`}>
                <Icon className="h-11 w-11 shrink-0 text-[rgb(var(--qp-gold-text))]" strokeWidth={1.4} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="qp-heading block font-serif text-lg font-bold">{t.items[tool.id].title}</span>
                  <span className="text-sm leading-6 text-ink-2">{t.items[tool.id].summary}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[var(--accent)] rtl:rotate-180" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
