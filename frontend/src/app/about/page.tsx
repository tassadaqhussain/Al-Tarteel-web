import type { Metadata } from 'next';
import { AboutPageView, ABOUT_COPY, aboutPageMetadata } from '@/components/about/AboutPageView';
import { overlayCopy } from '@/lib/i18n/ui/overlay';
import { getUi } from '@/lib/i18n/ui/server';

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const { locale, ui } = await getUi();
  const base = aboutPageMetadata('en');
  if (locale === 'en') return base;
  // Interface-language prefixes (/zh/about, …) are rewritten here: localize the tab title.
  const copy = overlayCopy(ABOUT_COPY.en, ui.pageCopy.about);
  return {
    ...base,
    title: copy.metaTitle,
    description: copy.metaDescription,
    openGraph: { ...base.openGraph, title: copy.metaTitle, description: copy.metaDescription },
    twitter: { ...base.twitter, title: copy.metaTitle, description: copy.metaDescription },
  };
}

export default function AboutPage() {
  return <AboutPageView locale="en" />;
}
