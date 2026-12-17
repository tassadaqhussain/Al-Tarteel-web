import { notoNaskh, notoNastaliq } from '@/components/journey/fonts';

/**
 * Font and language for an Arabic-script translation, or null for LTR ones.
 * Amiri Quran (`font-arabic`) is for Quranic text only: it breaks letter
 * joining in Urdu and Pashto.
 */
export function rtlTranslationFont(slug: string): { lang: string; className: string } | null {
  if (slug.includes('bayan-ul-quran') || slug.includes('urdu') || slug.startsWith('ur-')) {
    return { lang: 'ur', className: `${notoNastaliq.variable} ${notoNaskh.variable} tr-urdu` };
  }
  const match = /^(fa|ar|ps|sd)-/.exec(slug);
  return match ? { lang: match[1], className: `${notoNaskh.variable} tr-naskh` } : null;
}
