import { Inter, Libre_Baskerville, Noto_Naskh_Arabic, Noto_Nastaliq_Urdu } from 'next/font/google';

/**
 * Fonts for "The Quran Journey" homepage. They live in their own module so only
 * routes that import it ship/preload them. Quranic text keeps the Amiri Quran
 * face from the root layout (`font-arabic`); these are for interface text.
 */
export const baskerville = Libre_Baskerville({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-baskerville',
  display: 'swap',
  preload: true,
});

export const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  preload: true,
});

/** Interface text in Arabic, Persian and Pashto (Naskh covers the Pashto letters). */
export const notoNaskh = Noto_Naskh_Arabic({
  weight: ['400', '700'],
  subsets: ['arabic'],
  variable: '--font-noto-naskh',
  display: 'swap',
  preload: false,
});

/** Interface text in Urdu. */
export const notoNastaliq = Noto_Nastaliq_Urdu({
  weight: ['400', '700'],
  subsets: ['arabic'],
  variable: '--font-noto-nastaliq',
  display: 'swap',
  preload: false,
});

export const journeyFontVars = `${baskerville.variable} ${inter.variable} ${notoNaskh.variable} ${notoNastaliq.variable}`;
