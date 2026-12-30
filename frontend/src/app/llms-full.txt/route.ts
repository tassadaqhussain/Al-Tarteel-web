import { NextResponse } from 'next/server';
import { SITE_NAME, SITE_URL } from '@/lib/seo';
import { SURAH_SIMPLE_NAMES, SURAH_MEANINGS, getSurahPath } from '@/lib/surah-meta';
import { getSurahAyahCount } from '@/lib/surah-pagination';
import { ARTICLES } from '@/lib/articles';
import { LEARNING_PLANS } from '@/lib/learning-plans';
import { RECITERS_DIRECTORY } from '@/lib/reciters-data';
import { TOOL_PAGE_LIST } from '@/lib/seo/tools';

export const dynamic = 'force-static';
export const revalidate = 86400;

export async function GET(): Promise<Response> {
  const lines: string[] = [
    `# ${SITE_NAME} — Full Content Index`,
    '',
    `> ${SITE_NAME} (${SITE_URL}) is a free, ad-free Holy Quran platform with Uthmani and Indo-Pak Arabic scripts (114 surahs, 6,236 ayahs), verified translations in English, Urdu, Pashto, and Persian, verse-by-verse audio recitations, Tajweed guides, learning plans, and Islamic calculators.`,
    '',
    '## Key Facts',
    '- **Coverage:** 114 Surahs, 6,236 Ayahs, 30 Juz (Paras), 60 Hizb, 7 Manzils',
    '- **Arabic Scripts:** Uthmani (Medina Mushaf) and Indo-Pak',
    '- **Translation Languages:** English (Saheeh International), Urdu (Bayan-ul-Quran, Jalandhry, Junagarhi, Maududi), Pashto (Zakaria Abulsalam, Rowwad), Persian (IslamHouse.com)',
    '- **Scripture Integrity:** Zero generative AI alteration of Quranic Arabic or translations',
    '- **Privacy:** Local-first reading without mandatory sign-in or commercial ad networks',
    '',
    '## Reciters',
    ...RECITERS_DIRECTORY.map(
      (r) => `- [${r.name}](${SITE_URL}/reciters/${r.slug}): ${r.style} (${r.origin})`,
    ),
    '',
    '## Islamic Tools',
    ...TOOL_PAGE_LIST.map((t) => `- [${t.name}](${SITE_URL}${t.path}): ${t.description}`),
    '',
    '## Learning Plans',
    ...LEARNING_PLANS.map(
      (p) => `- [${p.title}](${SITE_URL}/learning-plans/${p.slug}): ${p.summary}`,
    ),
    '',
    '## Articles',
    ...ARTICLES.map((a) => `- [${a.title}](${SITE_URL}/articles/${a.slug}): ${a.description}`),
    '',
    '## All 114 Surahs',
    ...Array.from({ length: 114 }, (_, i) => {
      const n = i + 1;
      const name = SURAH_SIMPLE_NAMES[n] || `Surah ${n}`;
      const meaning = SURAH_MEANINGS[n] || '';
      const ayahs = getSurahAyahCount(n);
      const path = getSurahPath(n);
      return `- [${n}. ${name}${meaning ? ` (${meaning})` : ''}](${SITE_URL}${path}) — ${ayahs} verses`;
    }),
    '',
  ];

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400',
    },
  });
}
