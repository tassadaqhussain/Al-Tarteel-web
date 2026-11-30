import { fetchPublicSiteConfig } from '@/lib/site-config';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Bing Webmaster Tools XML file verification endpoint (`/BingSiteAuth.xml`).
 * Reads the Bing verification token from Admin → Site Settings or BING_SITE_VERIFICATION env.
 */
export async function GET(): Promise<Response> {
  const siteConfig = await fetchPublicSiteConfig();
  const token = siteConfig.bingSiteVerification?.trim();
  if (!token) {
    return new Response('Not found', { status: 404 });
  }

  const xml = `<?xml version="1.0"?>\n<users>\n\t<user>${escapeXml(token)}</user>\n</users>\n`;
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
