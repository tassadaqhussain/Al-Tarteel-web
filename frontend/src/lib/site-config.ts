import { apiBase, type PublicSiteSettings } from '@/lib/api';

function envFallbacks() {
  const google = (
    process.env.GOOGLE_SITE_VERIFICATION ||
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
    ''
  ).trim();
  const bing = (
    process.env.BING_SITE_VERIFICATION ||
    process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ||
    ''
  ).trim();
  const rawProvider = (process.env.NEXT_PUBLIC_ANALYTICS_PROVIDER || '').trim();
  const provider: PublicSiteSettings['analyticsProvider'] =
    rawProvider === 'ga4' || rawProvider === 'plausible' || rawProvider === 'umami'
      ? rawProvider
      : '';
  const gaId = (
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ||
    process.env.NEXT_PUBLIC_GA_ID ||
    ''
  ).trim();
  return {
    googleSiteVerification: google,
    bingSiteVerification: bing,
    analyticsProvider: provider,
    gaMeasurementId: gaId,
  };
}

const empty: PublicSiteSettings = {
  source: null,
  analyticsProvider: '',
  gaMeasurementId: '',
  plausibleDomain: '',
  plausibleScriptSrc: '',
  umamiWebsiteId: '',
  umamiScriptSrc: '',
  googleSiteVerification: '',
  bingSiteVerification: '',
  analyticsEnabled: false,
};

/** Public site SEO/analytics config from the API (DB), with server env fallback. */
export async function fetchPublicSiteConfig(): Promise<PublicSiteSettings> {
  const env = envFallbacks();
  const fallback: PublicSiteSettings = {
    ...empty,
    googleSiteVerification: env.googleSiteVerification,
    bingSiteVerification: env.bingSiteVerification,
    analyticsProvider: env.analyticsProvider,
    gaMeasurementId: env.gaMeasurementId,
    analyticsEnabled: Boolean(env.analyticsProvider),
  };

  try {
    const res = await fetch(`${apiBase()}/site/config`, {
      headers: { Accept: 'application/json' },
      next: { revalidate: 60 },
    });
    if (!res.ok) return fallback;
    const remote = (await res.json()) as PublicSiteSettings;
    return {
      ...remote,
      googleSiteVerification: remote.googleSiteVerification || env.googleSiteVerification,
      bingSiteVerification: remote.bingSiteVerification || env.bingSiteVerification,
    };
  } catch {
    return fallback;
  }
}

export { empty as emptySiteSettings };
