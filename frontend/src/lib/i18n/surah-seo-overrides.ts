import type { ContentLocale } from '@/lib/i18n/content-locales';
import type { SurahCopy } from '@/lib/i18n/seo-strings';

/** High-intent surahs with search-optimized metadata beyond the default template. */
const OVERRIDES: Partial<
  Record<number, Partial<Record<ContentLocale, { title: string; description: string }>>>
> = {
  1: {
    ur: {
      title: 'سورہ الفاتحہ – اردو ترجمہ، تلاوت اور آڈیو',
      description:
        'سورہ الفاتحہ عربی متن، اردو ترجمہ، تلاوت اور آیت بہ آیت آڈیو کے ساتھ آن لائن پڑھیں۔',
    },
    ps: {
      title: 'سورت الفاتحه – پښتو ژباړه، تلاوت او غږ',
      description:
        'د سورت الفاتحه عربي متن، پښتو ژباړه، تلاوت او آیت په آیت غږ د QuranPilot کې ولولئ.',
    },
  },
  2: {
    en: {
      title: 'Surah Al-Baqarah (2, البقرة) – Read Full Surah, Translation & Audio',
      description:
        'Read Surah Al-Baqarah (البقرة, “The Cow”) in full – 286 verses including Ayatul Kursi (2:255) – with Uthmani Arabic text, English translation, transliteration and verse-by-verse audio.',
    },
    ur: {
      title: 'سورہ البقرہ اردو ترجمہ کے ساتھ – تلاوت اور آڈیو',
      description:
        'سورہ البقرہ (286 آیات اور آیت الکرسی) عربی عثمانی متن، اردو ترجمہ اور آیت بہ آیت آڈیو کے ساتھ آن لائن پڑھیں۔',
    },
    ps: {
      title: 'سورت البقره له پښتو ژباړې سره – تلاوت او غږ',
      description:
        'د سورت البقره (۲۸۶ آیتونه او آیت الکرسي) عربي متن، پښتو ژباړه او آیت په آیت تلاوت په QuranPilot کې ولولئ.',
    },
    fa: {
      title: 'سوره بقره با ترجمه فارسی – تلاوت و صوت',
      description:
        'سوره بقره (۲۸۶ آیه همراه با آیة‌الکرسی) را با متن عربی عثمانی، ترجمه فارسی و صوت آیه به آیه آنلاین بخوانید.',
    },
  },
  17: {
    en: {
      title: 'Surah Al-Isra (17, الإسراء) – Arabic, Translation & Audio',
      description:
        'Read Surah Al-Isra (الإسراء, “The Night Journey”, also known as Bani Isra’il) – 111 verses – with Uthmani Arabic text, English translation, transliteration and verse-by-verse audio.',
    },
    ur: {
      title: 'سورہ بنی اسرائیل (الاسراء) اردو ترجمہ کے ساتھ – تلاوت اور آڈیو',
      description:
        'سورہ الاسراء (بنی اسرائیل، 111 آیات) عربی عثمانی متن، اردو ترجمہ اور آیت بہ آیت تلاوت کے ساتھ آن لائن پڑھیں۔',
    },
    ps: {
      title: 'سورت الاسراء (بني اسرائیل) له پښتو ژباړې سره – تلاوت او غږ',
      description:
        'د سورت الاسراء (۱۱۱ آیتونه) عربي متن، پښتو ژباړه او آیت په آیت تلاوت په QuranPilot کې ولولئ.',
    },
    fa: {
      title: 'سوره اسراء با ترجمه فارسی – تلاوت و صوت',
      description:
        'سوره اسراء (بنی‌اسرائیل، ۱۱۱ آیه) را با متن عربی عثمانی، ترجمه فارسی و صوت آیه به آیه آنلاین بخوانید.',
    },
  },
  18: {
    en: {
      title: 'Surah Al-Kahf (18, الكهف) – Read Full Surah, Friday Audio & Translation',
      description:
        'Read Surah Al-Kahf (الكهف, “The Cave”) in full for Friday reading – 110 verses – with Uthmani Arabic text, English translation, transliteration and verse-by-verse audio. Also spelled Kahf, Kahaf.',
    },
    ur: {
      title: 'سورہ الکہف اردو ترجمہ کے ساتھ – تلاوت اور آڈیو',
      description:
        'سورہ الکہف (کہف) عربی متن، اردو ترجمہ، تلاوت اور آیت بہ آیت آڈیو کے ساتھ آن لائن پڑھیں۔',
    },
    ps: {
      title: 'سورت الکهف له پښتو ژباړې سره – تلاوت او غږ',
      description:
        'د سورت الکهف عربي متن، پښتو ژباړه، تلاوت او آیت په آیت غږ د QuranPilot کې ولولئ.',
    },
    fa: {
      title: 'سوره کهف با ترجمه فارسی – تلاوت و صوت',
      description:
        'سوره کهف (۱۱۰ آیه) را با متن عربی عثمانی، ترجمه فارسی و صوت آیه به آیه آنلاین در QuranPilot بخوانید.',
    },
  },
  36: {
    en: {
      title: 'Surah Yaseen (يس) – Read Online, Listen & Translation',
      description:
        'Read Surah Yaseen (Ya-Sin, يس) online in full – 83 verses – with the Arabic Uthmani text, English translation, transliteration, and verse-by-verse audio to listen to. Also spelled Yasin, Ya Sin.',
    },
    ur: {
      title: 'سورہ یٰسین اردو ترجمہ کے ساتھ – تلاوت اور آڈیو',
      description:
        'سورہ یٰسین عربی متن، اردو ترجمہ، تلاوت اور آیت بہ آیت آڈیو کے ساتھ آن لائن پڑھیں۔',
    },
    ps: {
      title: 'سورت یس له پښتو ژباړې سره – تلاوت او غږ',
      description:
        'د سورت یس عربي متن، پښتو ژباړه، تلاوت او آیت په آیت غږ د QuranPilot کې ولولئ.',
    },
    fa: {
      title: 'سوره یس با ترجمه فارسی – تلاوت و صوت',
      description:
        'سوره یس (۸۳ آیه) را با متن عربی عثمانی، ترجمه فارسی و صوت آیه به آیه آنلاین در QuranPilot بخوانید.',
    },
  },
  55: {
    en: {
      title: 'Surah Ar-Rahman (55, الرحمن) – Arabic, Audio & Translation',
      description:
        'Read Surah Ar-Rahman (سورة الرحمن, “The Beneficent”) – 78 verses – with Uthmani Arabic text, English translation, transliteration and verse-by-verse audio. Also spelled Rahman, Rehman.',
    },
    ur: {
      title: 'سورہ الرحمٰن اردو ترجمہ کے ساتھ – تلاوت اور آڈیو',
      description:
        'سورہ الرحمٰن عربی متن، اردو ترجمہ، تلاوت اور آیت بہ آیت آڈیو کے ساتھ آن لائن پڑھیں۔',
    },
    ps: {
      title: 'سورت الرحمن له پښتو ژباړې سره – تلاوت او غږ',
      description:
        'د سورت الرحمن عربي متن، پښتو ژباړه، تلاوت او آیت په آیت غږ د QuranPilot کې ولولئ.',
    },
    fa: {
      title: 'سوره الرحمن با ترجمه فارسی – تلاوت و صوت',
      description:
        'سوره الرحمن (۷۸ آیه) را با متن عربی عثمانی، ترجمه فارسی و صوت آیه به آیه آنلاین در QuranPilot بخوانید.',
    },
  },
  56: {
    ur: {
      title: 'سورہ الواقعہ اردو ترجمہ کے ساتھ – تلاوت اور آڈیو',
      description:
        'سورہ الواقعہ عربی متن، اردو ترجمہ، تلاوت اور آیت بہ آیت آڈیو کے ساتھ آن لائن پڑھیں۔',
    },
    ps: {
      title: 'سورت الواقعه له پښتو ژباړې سره – تلاوت او غږ',
      description:
        'د سورت الواقعه عربي متن، پښتو ژباړه، تلاوت او آیت په آیت غږ د QuranPilot کې ولولئ.',
    },
    fa: {
      title: 'سوره واقعه با ترجمه فارسی – تلاوت و صوت',
      description:
        'سوره واقعه (۹۶ آیه) را با متن عربی عثمانی، ترجمه فارسی و صوت آیه به آیه آنلاین در QuranPilot بخوانید.',
    },
  },
  67: {
    en: {
      title: 'Surah Al-Mulk (الملك) – Read Arabic, Listen & Translation',
      description:
        'Read Surah Al-Mulk (الملك, “The Sovereignty”) – 30 verses – with the Arabic Uthmani text, English translation, transliteration and verse-by-verse audio. Also spelled Mulk, Tabarak.',
    },
    ur: {
      title: 'سورہ الملک اردو ترجمہ کے ساتھ – تلاوت اور آڈیو',
      description:
        'سورہ الملک عربی متن، اردو ترجمہ، تلاوت اور آیت بہ آیت آڈیو کے ساتھ آن لائن پڑھیں۔',
    },
    ps: {
      title: 'سورت الملک له پښتو ژباړې سره – تلاوت او غږ',
      description:
        'د سورت الملک عربي متن، پښتو ژباړه، تلاوت او آیت په آیت غږ د QuranPilot کې ولولئ.',
    },
    fa: {
      title: 'سوره ملک با ترجمه فارسی – تلاوت و صوت',
      description:
        'سوره ملک (۳۰ آیه) را با متن عربی عثمانی، ترجمه فارسی و صوت آیه به آیه آنلاین در QuranPilot بخوانید.',
    },
  },
  78: {
    ur: {
      title: 'سورہ النبأ – اردو ترجمہ، تلاوت اور آڈیو',
      description:
        'سورہ النبأ عربی متن، اردو ترجمہ، تلاوت اور آیت بہ آیت آڈیو کے ساتھ آن لائن پڑھیں۔',
    },
    ps: {
      title: 'سورت النبأ – پښتو ژباړه، تلاوت او غږ',
      description:
        'د سورت النبأ عربي متن، پښتو ژباړه، تلاوت او آیت په آیت غږ د QuranPilot کې ولولئ.',
    },
  },
  87: {
    en: {
      title: "Surah Al-A'la (87, الأعلى) – Arabic, Translation & Audio",
      description:
        "Read Surah Al-A'la (الأعلى, “The Most High”) – 19 verses – with Uthmani Arabic text, English translation, transliteration and verse-by-verse audio. Also spelled Al-Ala, Al-A'laa.",
    },
    ur: {
      title: 'سورہ الاعلیٰ اردو ترجمہ کے ساتھ – تلاوت اور آڈیو',
      description:
        'سورہ الاعلیٰ (19 آیات) عربی عثمانی متن، اردو ترجمہ اور آیت بہ آیت تلاوت کے ساتھ آن لائن پڑھیں۔',
    },
    ps: {
      title: 'سورت الاعلی له پښتو ژباړې سره – تلاوت او غږ',
      description:
        'د سورت الاعلی (۱۹ آیتونه) عربي متن، پښتو ژباړه او آیت په آیت تلاوت په QuranPilot کې ولولئ.',
    },
    fa: {
      title: 'سوره اعلی با ترجمه فارسی – تلاوت و صوت',
      description:
        'سوره اعلی (۱۹ آیه) را با متن عربی عثمانی، ترجمه فارسی و صوت آیه به آیه آنلاین بخوانید.',
    },
  },
  91: {
    en: {
      title: 'Surah Ash-Shams / Al-Shams (91, الشمس) – Arabic, Translation & Audio',
      description:
        'Read Surah Ash-Shams (Al-Shams, الشمس, “The Sun”) – 15 verses – with Uthmani Arabic text, English translation, transliteration and verse-by-verse audio. Also spelled Al-Shams, Shams.',
    },
    ur: {
      title: 'سورہ الشمس اردو ترجمہ کے ساتھ – تلاوت اور آڈیو',
      description:
        'سورہ الشمس (15 آیات) عربی عثمانی متن، اردو ترجمہ اور آیت بہ آیت تلاوت کے ساتھ آن لائن پڑھیں۔',
    },
    ps: {
      title: 'سورت الشمس له پښتو ژباړې سره – تلاوت او غږ',
      description:
        'د سورت الشمس (۱۵ آیتونه) عربي متن، پښتو ژباړه او آیت په آیت تلاوت په QuranPilot کې ولولئ.',
    },
    fa: {
      title: 'سوره شمس با ترجمه فارسی – تلاوت و صوت',
      description:
        'سوره شمس (۱۵ آیه) را با متن عربی عثمانی، ترجمه فارسی و صوت آیه به آیه آنلاین بخوانید.',
    },
  },
  112: {
    ur: {
      title: 'سورہ الاخلاص – اردو ترجمہ، تلاوت اور آڈیو',
      description:
        'سورہ الاخلاص عربی متن، اردو ترجمہ، تلاوت اور آیت بہ آیت آڈیو کے ساتھ آن لائن پڑھیں۔',
    },
    ps: {
      title: 'سورت الاخلاص – پښتو ژباړه، تلاوت او غږ',
      description:
        'د سورت الاخلاص عربي متن، پښتو ژباړه، تلاوت او آیت په آیت غږ د QuranPilot کې ولولئ.',
    },
  },
};

/** Returns enhanced copy for popular surahs on page 1 only. */
export function popularSurahSeoOverride(
  surahNumber: number,
  locale: ContentLocale,
  range: { start: number; end: number } | null,
): SurahCopy | null {
  if (range) return null;
  return OVERRIDES[surahNumber]?.[locale] ?? null;
}
