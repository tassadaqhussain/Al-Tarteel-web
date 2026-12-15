/**
 * SEO layer for the Islamic Tools section (/tools/**).
 *
 * Kept separate from the calculator modules (`lib/tools/*`, `components/tools/*`)
 * so SEO can evolve without touching calculation code. Calculator pages only
 * need `toolMetadata(key)` and `toolJsonLd(key)`.
 *
 * Integrity rules (docs/SEO_ISLAMIC_TOOLS_AUDIT_2026-12-09.md):
 * - English only; no hreflang until a locale is fully, naturally translated.
 * - No reviewer, author-person, rating or review data is ever emitted: none is verified.
 * - Dates are real publication dates of these pages, never invented review dates.
 */
import type { Metadata } from 'next';
import {
  SITE_NAME,
  absoluteUrl,
  breadcrumbJsonLd,
  buildPageMetadata,
} from '@/lib/seo';

/** Date these pages were first published; update `TOOLS_MODIFIED` only on a material content change. */
export const TOOLS_PUBLISHED = '2026-12-09';
export const TOOLS_MODIFIED = '2026-12-09';

export type ToolKind = 'hub' | 'calculator' | 'guide' | 'methodology';

export type ToolPageKey =
  | 'tools'
  | 'zakat-calculator'
  | 'inheritance-calculator'
  | 'zakat-guide'
  | 'zakat-methodology'
  | 'inheritance-guide'
  | 'inheritance-methodology';

export interface ToolPage {
  key: ToolPageKey;
  kind: ToolKind;
  path: string;
  /** Parent page key for breadcrumbs. */
  parent?: ToolPageKey;
  name: string;
  title: string;
  description: string;
  keywords: string[];
}

export const TOOL_PAGES: Record<ToolPageKey, ToolPage> = {
  tools: {
    key: 'tools',
    kind: 'hub',
    path: '/tools',
    name: 'Islamic Tools',
    title: `Islamic Tools: Zakat and Inheritance Calculators | ${SITE_NAME}`,
    description:
      'Free Islamic calculators for zakat and inheritance shares. Estimates run in your browser, explain their assumptions, and are not a substitute for a qualified scholar.',
    keywords: ['Islamic tools', 'zakat calculator', 'Islamic inheritance calculator'],
  },
  'zakat-calculator': {
    key: 'zakat-calculator',
    kind: 'calculator',
    path: '/tools/zakat-calculator',
    parent: 'tools',
    name: 'Zakat Calculator',
    title: `Zakat Calculator: Estimate Zakat on Your Wealth | ${SITE_NAME}`,
    description:
      'Estimate zakat on cash, gold, silver, business assets and investments using nisab and the 2.5% rate. Private by design: amounts stay in your browser. Rules not yet scholar-reviewed.',
    keywords: ['zakat calculator', 'nisab', 'zakat on gold and silver', 'how to calculate zakat'],
  },
  'inheritance-calculator': {
    key: 'inheritance-calculator',
    kind: 'calculator',
    path: '/tools/inheritance-calculator',
    parent: 'tools',
    name: 'Inheritance Calculator',
    title: `Islamic Inheritance Calculator (Faraid Shares Estimate) | ${SITE_NAME}`,
    description:
      'Estimate fixed inheritance shares under Islamic law from the heirs you enter. Runs in your browser, explains each step, and is not legal or scholarly advice. Rules not yet scholar-reviewed.',
    keywords: ['Islamic inheritance calculator', 'faraid calculator', 'inheritance shares in Islam'],
  },
  'zakat-guide': {
    key: 'zakat-guide',
    kind: 'guide',
    path: '/tools/zakat-calculator/guide',
    parent: 'zakat-calculator',
    name: 'How to Use the Zakat Calculator',
    title: `How to Use the Zakat Calculator: Inputs and Examples | ${SITE_NAME}`,
    description:
      'A step-by-step guide to the QuranPilot zakat calculator: what to enter for cash, metals, business assets and debts, how nisab and the lunar year are handled, and what is not covered.',
    keywords: ['how to calculate zakat', 'zakat on savings', 'zakat on gold', 'zakat nisab silver or gold'],
  },
  'zakat-methodology': {
    key: 'zakat-methodology',
    kind: 'methodology',
    path: '/tools/zakat-calculator/methodology',
    parent: 'zakat-calculator',
    name: 'Zakat Calculator Methodology',
    title: `Zakat Calculator Methodology and Assumptions | ${SITE_NAME}`,
    description:
      'The exact rules the QuranPilot zakat calculator applies: 2.5% rate, nisab by gold or silver, the lunar-year condition, what is counted, what is excluded, and its review status.',
    keywords: ['zakat calculation method', 'nisab gold 87.48 grams', 'nisab silver 612.36 grams'],
  },
  'inheritance-guide': {
    key: 'inheritance-guide',
    kind: 'guide',
    path: '/tools/inheritance-calculator/guide',
    parent: 'inheritance-calculator',
    name: 'How to Use the Inheritance Calculator',
    title: `How to Use the Inheritance Calculator: Heirs and Estate | ${SITE_NAME}`,
    description:
      'A guide to the QuranPilot inheritance calculator: which heirs and estate details to enter, how to read the shares and steps, and which cases it refuses and sends to a scholar.',
    keywords: ['how to calculate inheritance in Islam', 'faraid heirs', 'Islamic inheritance shares'],
  },
  'inheritance-methodology': {
    key: 'inheritance-methodology',
    kind: 'methodology',
    path: '/tools/inheritance-calculator/methodology',
    parent: 'inheritance-calculator',
    name: 'Inheritance Calculator Methodology',
    title: `Inheritance Calculator Methodology and Limits | ${SITE_NAME}`,
    description:
      'The fixed-share, residuary, exclusion, awl and radd rules the QuranPilot inheritance calculator applies, the cases it refuses, and its review status.',
    keywords: ['faraid rules', 'awl and radd', 'ashab al-furud', 'inheritance calculator methodology'],
  },
};

/** Indexable tool URLs, used by the sitemap and tests. */
export const TOOL_PAGE_LIST: ToolPage[] = Object.values(TOOL_PAGES);

export function toolBreadcrumbs(key: ToolPageKey): { name: string; path: string }[] {
  const chain: ToolPage[] = [];
  let cur: ToolPage | undefined = TOOL_PAGES[key];
  while (cur) {
    chain.unshift(cur);
    cur = cur.parent ? TOOL_PAGES[cur.parent] : undefined;
  }
  return [{ name: 'Home', path: '/' }, ...chain.map((p) => ({ name: p.name, path: p.path }))];
}

/** Metadata for a tools page. Single-locale: no hreflang alternates are emitted. */
export function toolMetadata(key: ToolPageKey): Metadata {
  const page = TOOL_PAGES[key];
  return buildPageMetadata({
    title: page.title,
    description: page.description,
    path: page.path,
    keywords: page.keywords,
    type: page.kind === 'guide' || page.kind === 'methodology' ? 'article' : 'website',
    ...(page.kind === 'guide' || page.kind === 'methodology'
      ? { publishedTime: TOOLS_PUBLISHED, modifiedTime: TOOLS_MODIFIED }
      : {}),
  });
}

/** Metadata for private/personal tool states (saved results, shared inputs). Never indexed. */
export function toolPrivateMetadata(title: string, path: string): Metadata {
  return buildPageMetadata({ title, description: 'Private result.', path, noIndex: true });
}

const IN_LANGUAGE = 'en';

function webPageJsonLd(page: ToolPage, type: string = 'WebPage') {
  const url = absoluteUrl(page.path);
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${url}#webpage`,
    name: page.name,
    description: page.description,
    url,
    inLanguage: IN_LANGUAGE,
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: absoluteUrl('/') },
  };
}

/**
 * WebApplication for a calculator. Offers is price 0 because the tool is free.
 * No aggregateRating, review, author person or reviewedBy: none is verified.
 */
export function webApplicationJsonLd(page: ToolPage) {
  const url = absoluteUrl(page.path);
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': `${url}#app`,
    name: page.name,
    url,
    description: page.description,
    applicationCategory: 'UtilityApplication',
    operatingSystem: 'Any (web browser)',
    browserRequirements: 'Requires JavaScript',
    inLanguage: IN_LANGUAGE,
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: { '@type': 'Organization', name: SITE_NAME, url: absoluteUrl('/') },
  };
}

function toolArticleJsonLd(page: ToolPage) {
  const url = absoluteUrl(page.path);
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: page.name,
    description: page.description,
    url,
    mainEntityOfPage: url,
    datePublished: TOOLS_PUBLISHED,
    dateModified: TOOLS_MODIFIED,
    inLanguage: IN_LANGUAGE,
    isAccessibleForFree: true,
    author: { '@type': 'Organization', name: SITE_NAME, url: absoluteUrl('/') },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: absoluteUrl('/'),
      logo: absoluteUrl('/images/logo.png'),
    },
  };
}

function hubJsonLd(page: ToolPage) {
  const url = absoluteUrl(page.path);
  const items = [TOOL_PAGES['zakat-calculator'], TOOL_PAGES['inheritance-calculator']];
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#webpage`,
    name: page.name,
    description: page.description,
    url,
    inLanguage: IN_LANGUAGE,
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: absoluteUrl('/') },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: items.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: p.name,
        url: absoluteUrl(p.path),
      })),
    },
  };
}

/** All JSON-LD for a tools page: page type, breadcrumbs, (Organization/WebSite come from the root layout). */
export function toolJsonLd(key: ToolPageKey): Record<string, unknown>[] {
  const page = TOOL_PAGES[key];
  const out: Record<string, unknown>[] = [];
  if (page.kind === 'hub') out.push(hubJsonLd(page)); // Organization/WebSite are emitted site-wide by the root layout
  else if (page.kind === 'calculator') out.push(webPageJsonLd(page), webApplicationJsonLd(page));
  else out.push(toolArticleJsonLd(page));
  out.push(breadcrumbJsonLd(toolBreadcrumbs(key)));
  return out;
}
