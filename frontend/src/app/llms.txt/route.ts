import { NextResponse } from 'next/server';
import { SITE_NAME, SITE_URL } from '@/lib/seo';

export const dynamic = 'force-static';
export const revalidate = 86400;

export async function GET(): Promise<Response> {
  const body = `# ${SITE_NAME}

> ${SITE_NAME} (${SITE_URL}) is an ad-free, verified, multilingual Holy Quran platform providing Uthmani and Indo-Pak Arabic scripts across all 114 surahs (6,236 ayahs), authentic translations (English, Urdu, Pashto, Persian), word-by-word meanings and transliteration, verse-by-verse audio recitations, Tajweed learning, and study tools.

## Core Content & Navigation

- [All 114 Surahs](${SITE_URL}/surahs): Browse all 114 chapters of the Quran with Arabic text, meanings, and verse counts.
- [All 30 Juz](${SITE_URL}/juz): Read the Quran organized by its 30 traditional parts (Paras).
- [Quran Reciters](${SITE_URL}/reciters): Profiles and complete 114-Surah audio recitations by Mishary Rashid Alafasy, Abdul Rahman Al-Sudais, Abdul Basit Abdul Samad, Mahmoud Khalil Al-Husary, Mohamed Siddiq El-Minshawi, Yasser Al-Dosari, Maher Al-Muaiqly, and Saad Al-Ghamdi.
- [English Quran Edition](${SITE_URL}/quran-english-translation): Complete Quran with Saheeh International English translation.
- [Urdu Quran Edition](${SITE_URL}/ur): Complete Quran with Bayan-ul-Quran Urdu translation and Para navigation.
- [Pashto Quran Edition](${SITE_URL}/ps): Complete Quran with Pashto translation by Zakaria Abulsalam.
- [Persian Quran Edition](${SITE_URL}/fa): Complete Quran with IslamHouse.com Persian translation.

## Thematic Collections & Guides

- [The 4 Quls](${SITE_URL}/4-quls): Surah Al-Kafirun, Al-Ikhlas, Al-Falaq, and An-Nas with translations and audio.
- [5 Most Recited Surahs](${SITE_URL}/5-surahs): Yaseen, Al-Mulk, Ar-Rahman, Al-Waqi'ah, and Al-Kahf.
- [Surah Al-Kahf on Friday](${SITE_URL}/surahs-to-read-on-friday): Friday reading companion for Surah 18.
- [Surahs Before Sleeping](${SITE_URL}/surahs-before-sleeping): Surah Al-Mulk (67) and As-Sajdah (32) night reading.
- [The Seven Manzils](${SITE_URL}/manzil): Traditional 7-stage weekly Quran reading partition.
- [Short Surahs for Prayer](${SITE_URL}/short-surahs-for-prayer): 11 short surahs commonly recited in Salah.
- [Surahs of Virtue](${SITE_URL}/surahs-of-virtue): Curated index of surahs highlighted in prophetic traditions.
- [Articles](${SITE_URL}/articles): Curated guides on Quran, prayer, Islamic history, and character.

## Islamic Tools

- [Islamic Tools](${SITE_URL}/tools): Hub for the calculators below. Estimates run in the browser; no amounts are sent to ${SITE_NAME}.
- [Zakat Calculator](${SITE_URL}/tools/zakat-calculator): Estimate zakat using nisab and the 2.5% rate.
- [Inheritance Calculator](${SITE_URL}/tools/inheritance-calculator): Estimate fixed inheritance shares from the heirs entered.
- [Zakat Calculator Guide](${SITE_URL}/tools/zakat-calculator/guide): What to enter and how answers are read.
- [Zakat Calculator Methodology](${SITE_URL}/tools/zakat-calculator/methodology): The exact rules applied.
- [Inheritance Calculator Guide](${SITE_URL}/tools/inheritance-calculator/guide): Which heirs and estate details to enter and how to read the result.
- [Inheritance Calculator Methodology](${SITE_URL}/tools/inheritance-calculator/methodology): The rules applied and the cases it refuses.
- Note: the tool rules have not been reviewed by a qualified scholar. Results are estimates, not fatwas or legal advice.

## Learning & Practice

- [Tajweed Rules](${SITE_URL}/tajweed): Interactive lessons for Ghunnah, Ikhfa, Idgham, Iqlab, Qalqalah, and Madd.
- [Learning Plans](${SITE_URL}/learning-plans): Structured multi-day reading and reflection plans.
- [Quran in a Year](${SITE_URL}/quran-in-year): 46-week structured Quran completion schedule from Shawwal to Sha'ban.

## Provenance, Trust & Policies

- [About ${SITE_NAME}](${SITE_URL}/about): Mission, maintainers, and platform overview.
- [Quran Data Sources & Editorial Policy](${SITE_URL}/sources): Script provenance, translation attributions, strict non-AI scripture policy, and error correction process.
- [Contact & Error Reporting](${SITE_URL}/contact): Direct channel to report any textual, translation, or audio issue.
- [Privacy Policy](${SITE_URL}/privacy): Local-first reading privacy and data protection commitments.
- [Terms of Service](${SITE_URL}/terms): Acceptable educational use and scripture integrity guidelines.

## Sitemaps & Technical Feeds

- [Full LLM Index](${SITE_URL}/llms-full.txt): Extended plain-text Markdown index of all 114 surahs, tools, learning plans, and articles.
- [Sitemap Index](${SITE_URL}/sitemap.xml)
- [Core Sitemap](${SITE_URL}/sitemaps/core.xml)
- [Surahs Sitemap](${SITE_URL}/sitemaps/surahs.xml)
- [Content Sitemap](${SITE_URL}/sitemaps/content.xml)
- [Locales Sitemap](${SITE_URL}/sitemaps/locales.xml)
`;

  return new NextResponse(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400',
    },
  });
}
