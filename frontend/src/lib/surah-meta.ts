/** Lightweight surah metadata for landing-page UI. */

// Keep this module dependency-free because next.config.ts imports it for redirects.
const READER_PAGE_SIZE = 40;

export type SurahMeta = {
  nameSimple: string;
  nameArabic: string;
  meaning: string;
};

/** English meanings commonly used on Quran.com-style UIs. */
export const SURAH_MEANINGS: Record<number, string> = {
  1: 'The Opener',
  2: 'The Cow',
  3: 'Family of Imran',
  4: 'The Women',
  5: 'The Table Spread',
  6: 'The Cattle',
  7: 'The Heights',
  8: 'The Spoils of War',
  9: 'The Repentance',
  10: 'Jonah',
  11: 'Hud',
  12: 'Joseph',
  13: 'The Thunder',
  14: 'Abraham',
  15: 'The Rocky Tract',
  16: 'The Bee',
  17: 'The Night Journey',
  18: 'The Cave',
  19: 'Mary',
  20: 'Ta-Ha',
  21: 'The Prophets',
  22: 'The Pilgrimage',
  23: 'The Believers',
  24: 'The Light',
  25: 'The Criterion',
  26: 'The Poets',
  27: 'The Ant',
  28: 'The Stories',
  29: 'The Spider',
  30: 'The Romans',
  31: 'Luqman',
  32: 'The Prostration',
  33: 'The Combined Forces',
  34: 'Sheba',
  35: 'Originator',
  36: 'Ya-Sin',
  37: 'Those who set the Ranks',
  38: 'The Letter Sad',
  39: 'The Troops',
  40: 'The Forgiver',
  41: 'Explained in Detail',
  42: 'The Consultation',
  43: 'The Ornaments of Gold',
  44: 'The Smoke',
  45: 'The Crouching',
  46: 'The Wind-Curved Sandhills',
  47: 'Muhammad',
  48: 'The Victory',
  49: 'The Rooms',
  50: 'The Letter Qaf',
  51: 'The Winnowing Winds',
  52: 'The Mount',
  53: 'The Star',
  54: 'The Moon',
  55: 'The Beneficent',
  56: 'The Inevitable',
  57: 'The Iron',
  58: 'The Pleading Woman',
  59: 'The Exile',
  60: 'She that is to be examined',
  61: 'The Ranks',
  62: 'The Congregation',
  63: 'The Hypocrites',
  64: 'The Mutual Disillusion',
  65: 'The Divorce',
  66: 'The Prohibition',
  67: 'The Sovereignty',
  68: 'The Pen',
  69: 'The Reality',
  70: 'The Ascending Stairways',
  71: 'Noah',
  72: 'The Jinn',
  73: 'The Enshrouded One',
  74: 'The Cloaked One',
  75: 'The Resurrection',
  76: 'The Man',
  77: 'The Emissaries',
  78: 'The Tidings',
  79: 'Those who drag forth',
  80: 'He Frowned',
  81: 'The Overthrowing',
  82: 'The Cleaving',
  83: 'The Defrauding',
  84: 'The Sundering',
  85: 'The Mansions of the Stars',
  86: 'The Nightcommer',
  87: 'The Most High',
  88: 'The Overwhelming',
  89: 'The Dawn',
  90: 'The City',
  91: 'The Sun',
  92: 'The Night',
  93: 'The Morning Hours',
  94: 'The Relief',
  95: 'The Fig',
  96: 'The Clot',
  97: 'The Power',
  98: 'The Clear Proof',
  99: 'The Earthquake',
  100: 'The Courser',
  101: 'The Calamity',
  102: 'The Rivalry in world increase',
  103: 'The Declining Day',
  104: 'The Traducer',
  105: 'The Elephant',
  106: 'Quraysh',
  107: 'The Small Kindnesses',
  108: 'The Abundance',
  109: 'The Disbelievers',
  110: 'The Divine Support',
  111: 'The Palm Fiber',
  112: 'The Sincerity',
  113: 'The Daybreak',
  114: 'Mankind',
};

/** Common English transliterations (Quran.com-style). */
export const SURAH_SIMPLE_NAMES: Record<number, string> = {
  1: 'Al-Fatihah',
  2: 'Al-Baqarah',
  3: "Ali 'Imran",
  4: 'An-Nisa',
  5: "Al-Ma'idah",
  6: "Al-An'am",
  7: "Al-A'raf",
  8: 'Al-Anfal',
  9: 'At-Tawbah',
  10: 'Yunus',
  11: 'Hud',
  12: 'Yusuf',
  13: "Ar-Ra'd",
  14: 'Ibrahim',
  15: 'Al-Hijr',
  16: 'An-Nahl',
  17: 'Al-Isra',
  18: 'Al-Kahf',
  19: 'Maryam',
  20: 'Ta-Ha',
  21: 'Al-Anbya',
  22: 'Al-Hajj',
  23: "Al-Mu'minun",
  24: 'An-Nur',
  25: 'Al-Furqan',
  26: "Ash-Shu'ara",
  27: 'An-Naml',
  28: 'Al-Qasas',
  29: 'Al-Ankabut',
  30: 'Ar-Rum',
  31: 'Luqman',
  32: 'As-Sajdah',
  33: 'Al-Ahzab',
  34: 'Saba',
  35: 'Fatir',
  36: 'Ya-Sin',
  37: 'As-Saffat',
  38: 'Sad',
  39: 'Az-Zumar',
  40: 'Ghafir',
  41: 'Fussilat',
  42: 'Ash-Shuraa',
  43: 'Az-Zukhruf',
  44: 'Ad-Dukhan',
  45: 'Al-Jathiyah',
  46: 'Al-Ahqaf',
  47: 'Muhammad',
  48: 'Al-Fath',
  49: 'Al-Hujurat',
  50: 'Qaf',
  51: 'Adh-Dhariyat',
  52: 'At-Tur',
  53: 'An-Najm',
  54: 'Al-Qamar',
  55: 'Ar-Rahman',
  56: "Al-Waqi'ah",
  57: 'Al-Hadid',
  58: 'Al-Mujadila',
  59: 'Al-Hashr',
  60: 'Al-Mumtahanah',
  61: 'As-Saf',
  62: "Al-Jumu'ah",
  63: 'Al-Munafiqun',
  64: 'At-Taghabun',
  65: 'At-Talaq',
  66: 'At-Tahrim',
  67: 'Al-Mulk',
  68: 'Al-Qalam',
  69: 'Al-Haqqah',
  70: "Al-Ma'arij",
  71: 'Nuh',
  72: 'Al-Jinn',
  73: 'Al-Muzzammil',
  74: 'Al-Muddaththir',
  75: 'Al-Qiyamah',
  76: 'Al-Insan',
  77: 'Al-Mursalat',
  78: 'An-Naba',
  79: "An-Nazi'at",
  80: 'Abasa',
  81: 'At-Takwir',
  82: 'Al-Infitar',
  83: 'Al-Mutaffifin',
  84: 'Al-Inshiqaq',
  85: 'Al-Buruj',
  86: 'At-Tariq',
  87: "Al-A'la",
  88: 'Al-Ghashiyah',
  89: 'Al-Fajr',
  90: 'Al-Balad',
  91: 'Ash-Shams',
  92: 'Al-Layl',
  93: 'Ad-Duhaa',
  94: 'Ash-Sharh',
  95: 'At-Tin',
  96: 'Al-Alaq',
  97: 'Al-Qadr',
  98: 'Al-Bayyinah',
  99: 'Az-Zalzalah',
  100: 'Al-Adiyat',
  101: "Al-Qari'ah",
  102: 'At-Takathur',
  103: 'Al-Asr',
  104: 'Al-Humazah',
  105: 'Al-Fil',
  106: 'Quraysh',
  107: "Al-Ma'un",
  108: 'Al-Kawthar',
  109: 'Al-Kafirun',
  110: 'An-Nasr',
  111: 'Al-Masad',
  112: 'Al-Ikhlas',
  113: 'Al-Falaq',
  114: 'An-Nas',
};

export const SURAH_ARABIC: Record<number, string> = {
  1: 'الْفَاتِحَةُ',
  2: 'الْبَقَرَةُ',
  3: 'آلُ عِمْرَانَ',
  4: 'النِّسَاءُ',
  5: 'الْمَائِدَةُ',
  6: 'الْأَنْعَامُ',
  7: 'الْأَعْرَافُ',
  8: 'الْأَنْفَالُ',
  9: 'التَّوْبَةُ',
  10: 'يُونُسُ',
  11: 'هُودٌ',
  12: 'يُوسُفُ',
  13: 'الرَّعْدُ',
  14: 'إِبْرَاهِيمُ',
  15: 'الْحِجْرُ',
  16: 'النَّحْلُ',
  17: 'الْإِسْرَاءُ',
  18: 'الْكَهْفُ',
  19: 'مَرْيَمُ',
  20: 'طه',
  21: 'الْأَنْبِيَاءُ',
  22: 'الْحَجُّ',
  23: 'الْمُؤْمِنُونَ',
  24: 'النُّورُ',
  25: 'الْفُرْقَانُ',
  26: 'الشُّعَرَاءُ',
  27: 'النَّمْلُ',
  28: 'الْقَصَصُ',
  29: 'الْعَنْكَبُوتُ',
  30: 'الرُّومُ',
  31: 'لُقْمَانُ',
  32: 'السَّجْدَةُ',
  33: 'الْأَحْزَابُ',
  34: 'سَبَأٌ',
  35: 'فَاطِرٌ',
  36: 'يس',
  37: 'الصَّافَّاتُ',
  38: 'ص',
  39: 'الزُّمَرُ',
  40: 'غَافِرٌ',
  41: 'فُصِّلَتْ',
  42: 'الشُّورَىٰ',
  43: 'الزُّخْرُفُ',
  44: 'الدُّخَانُ',
  45: 'الْجَاثِيَةُ',
  46: 'الْأَحْقَافُ',
  47: 'مُحَمَّدٌ',
  48: 'الْفَتْحُ',
  49: 'الْحُجُرَاتُ',
  50: 'ق',
  51: 'الذَّارِيَاتُ',
  52: 'الطُّورُ',
  53: 'النَّجْمُ',
  54: 'الْقَمَرُ',
  55: 'الرَّحْمَٰنُ',
  56: 'الْوَاقِعَةُ',
  57: 'الْحَدِيدُ',
  58: 'الْمُجَادَلَةُ',
  59: 'الْحَشْرُ',
  60: 'الْمُمْتَحَنَةُ',
  61: 'الصَّفُّ',
  62: 'الْجُمُعَةُ',
  63: 'الْمُنَافِقُونَ',
  64: 'التَّغَابُنُ',
  65: 'الطَّلَاقُ',
  66: 'التَّحْرِيمُ',
  67: 'الْمُلْكُ',
  68: 'الْقَلَمُ',
  69: 'الْحَاقَّةُ',
  70: 'الْمَعَارِجُ',
  71: 'نُوحٌ',
  72: 'الْجِنُّ',
  73: 'الْمُزَّمِّلُ',
  74: 'الْمُدَّثِّرُ',
  75: 'الْقِيَامَةُ',
  76: 'الْإِنْسَانُ',
  77: 'الْمُرْسَلَاتُ',
  78: 'النَّبَأُ',
  79: 'النَّازِعَاتُ',
  80: 'عَبَسَ',
  81: 'التَّكْوِيرُ',
  82: 'الِانْفِطَارُ',
  83: 'الْمُطَفِّفِينَ',
  84: 'الِانْشِقَاقُ',
  85: 'الْبُرُوجُ',
  86: 'الطَّارِقُ',
  87: 'الْأَعْلَىٰ',
  88: 'الْغَاشِيَةُ',
  89: 'الْفَجْرُ',
  90: 'الْبَلَدُ',
  91: 'الشَّمْسُ',
  92: 'اللَّيْلُ',
  93: 'الضُّحَىٰ',
  94: 'الشَّرْحُ',
  95: 'التِّينُ',
  96: 'الْعَلَقُ',
  97: 'الْقَدْرُ',
  98: 'الْبَيِّنَةُ',
  99: 'الزَّلْزَلَةُ',
  100: 'الْعَادِيَاتُ',
  101: 'الْقَارِعَةُ',
  102: 'التَّكَاثُرُ',
  103: 'الْعَصْرُ',
  104: 'الْهُمَزَةُ',
  105: 'الْفِيلُ',
  106: 'قُرَيْشٌ',
  107: 'الْمَاعُونُ',
  108: 'الْكَوْثَرُ',
  109: 'الْكَافِرُونَ',
  110: 'النَّصْرُ',
  111: 'الْمَسَدُ',
  112: 'الْإِخْلَاصُ',
  113: 'الْفَلَقُ',
  114: 'النَّاسُ',
};

export const POPULAR_SURAHS = [67, 36, 18, 56, 55, 112, 113, 114, 1, 78];

/**
 * Common alternate Latin spellings that do not match strip-article fuzzy match.
 * Values are surah numbers; paths permanently redirect to the canonical slug.
 */
export const SURAH_SLUG_ALIASES: Record<string, number> = {
  // Al-Fatihah
  fatiha: 1,
  fateha: 1,
  fatehah: 1,
  alfatiha: 1,
  alfatihah: 1,
  // Al-Baqarah
  baqara: 2,
  baqarah: 2,
  // Al-Isra
  isra: 17,
  alisra: 17,
  baniisrail: 17,
  // Al-Kahf
  kahf: 18,
  // Ya-Sin
  yasin: 36,
  yaseen: 36,
  yaaseen: 36,
  // Ar-Rahman
  rahman: 55,
  rehman: 55,
  // Al-Waqiah
  waqiah: 56,
  waqia: 56,
  waqiya: 56,
  waqiiah: 56,
  // Al-Mulk
  mulk: 67,
  // Al-A'la
  ala: 87,
  alala: 87,
  // Ash-Shams / Al-Shams
  shams: 91,
  alshams: 91,
  ashshams: 91,
  // Al-Ikhlas
  ikhlas: 112,
  ikhlaas: 112,
  // Short popular
  nas: 114,
  falaq: 113,
  kafirun: 109,
  kawthar: 108,
};

export function getSurahSlug(number: number): string {
  return (SURAH_SIMPLE_NAMES[number] || `surah-${number}`)
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Strip Arabic definite-article prefixes from a Latin slug for fuzzy matching. */
function stripSlugArticle(slug: string): string {
  return slug.replace(/^(al|an|ar|as|ash|at|ad|adh|az|a)-/, '');
}

export function getSurahPath(number: number): string {
  return `/${getSurahSlug(number)}`;
}

/** Canonical ayah URL: `/al-baqarah/255`. */
export function getAyahPath(surahNumber: number, ayahNumber: number): string {
  return `${getSurahPath(surahNumber)}/${ayahNumber}`;
}

/** Canonical reader href (slug URL). Optional hash targets a mounted ayah block. */
export function getSurahHref(number: number, opts?: { ayahId?: number | string; ayahNumber?: number }): string {
  const base = getSurahPath(number);
  const ayahNumber = opts?.ayahNumber;
  const page = ayahNumber ? Math.floor((ayahNumber - 1) / READER_PAGE_SIZE) + 1 : 1;
  const path = page > 1 ? `${base}?page=${page}` : base;
  if (opts?.ayahId != null) return `${path}#ayah-${opts.ayahId}`;
  if (ayahNumber != null) return `${path}#ayah-number-${ayahNumber}`;
  return base;
}

/**
 * Resolve a URL slug to a surah number.
 * Accepts canonical slugs (`al-baqarah`), common short forms (`baqarah`),
 * and bare numbers (`2`).
 */

/**
 * Common alternative Latin spellings people type when searching for a surah.
 * These are transliteration variants only (no religious claims). They are used
 *   - in the English meta description and on-page "also spelled" line,
 *   - as permanent-redirect aliases (see `surahAliasSlugs`),
 *   - in docs/seo/surah-keyword-map.csv.
 * Do not add unrelated keywords here; a spelling must be a real variant of the name.
 */
export const SURAH_ALT_SPELLINGS: Record<number, string[]> = {
  1: ['Fatiha', 'Fateha', 'Al-Fatiha'],
  2: ['Baqara', 'Al-Baqara', 'Al Baqarah'],
  3: ['Al-Imran', 'Aal-e-Imran', 'Ale Imran'],
  4: ['Nisa', 'An-Nisaa', 'Al Nisa'],
  5: ['Maidah', 'Al-Maaidah', 'Al Maida'],
  6: ['Anam', 'Al-Anaam', 'Al Anam'],
  7: ['Araf', 'Al-Araaf', 'Al Araf'],
  8: ['Anfal', 'Al Anfal'],
  9: ['Tawbah', 'Tauba', 'At-Taubah', 'Bara\u2019at'],
  10: ['Yunus', 'Younus', 'Yoonus'],
  11: ['Hud', 'Hood'],
  12: ['Yusuf', 'Yousuf', 'Yousaf'],
  13: ['Rad', 'Ar-Raad', 'Ar Rad'],
  14: ['Ibrahim', 'Ebrahim'],
  15: ['Hijr', 'Al Hijr'],
  16: ['Nahl', 'An Nahl'],
  17: ['Isra', 'Bani Israil', 'Al Isra'],
  18: ['Kahf', 'Kahaf', 'Al Kahf'],
  19: ['Maryam', 'Mariam', 'Maryum'],
  20: ['Taha', 'Ta Ha'],
  21: ['Anbiya', 'Al-Anbiyaa', 'Al Anbiya'],
  22: ['Hajj', 'Al Hajj'],
  23: ['Muminun', 'Al-Mu\u2019minoon', 'Al Muminoon'],
  24: ['Nur', 'Noor', 'An Nur'],
  25: ['Furqan', 'Al Furqan'],
  26: ['Shuara', 'Ash-Shu\u2019araa', 'Ash Shuara'],
  27: ['Naml', 'An Naml'],
  28: ['Qasas', 'Al Qasas'],
  29: ['Ankabut', 'Al-Ankaboot', 'Al Ankabut'],
  30: ['Rum', 'Room', 'Ar Rum'],
  31: ['Luqman', 'Luqmaan'],
  32: ['Sajdah', 'Sajda', 'Al-Sajdah', 'Alif Lam Meem Sajdah'],
  33: ['Ahzab', 'Al Ahzab'],
  34: ['Saba', 'Sabaa', 'Saba\u2019'],
  35: ['Fatir', 'Faatir', 'Al-Malaikah'],
  36: ['Yaseen', 'Yasin', 'Ya Sin', 'Yaaseen'],
  37: ['Saffat', 'As-Saaffaat', 'As Saffat'],
  38: ['Sad', 'Saad'],
  39: ['Zumar', 'Az Zumar'],
  40: ['Ghafir', 'Mumin', 'Al-Mu\u2019min'],
  41: ['Fussilat', 'Ha Mim Sajdah', 'Fussilat'],
  42: ['Shura', 'Ash-Shoora', 'Ash Shura'],
  43: ['Zukhruf', 'Az Zukhruf'],
  44: ['Dukhan', 'Ad Dukhan', 'Dukhaan'],
  45: ['Jathiyah', 'Al-Jaathiyah', 'Al Jathiya'],
  46: ['Ahqaf', 'Al Ahqaf'],
  47: ['Muhammad', 'Qital'],
  48: ['Fath', 'Al Fath'],
  49: ['Hujurat', 'Al-Hujuraat', 'Al Hujurat'],
  50: ['Qaf', 'Qaaf'],
  51: ['Dhariyat', 'Adh-Dhaariyaat', 'Az Zariyat'],
  52: ['Tur', 'At Tur'],
  53: ['Najm', 'An Najm'],
  54: ['Qamar', 'Al Qamar'],
  55: ['Rahman', 'Rehman', 'Ar Rahman', 'Ar-Rehman'],
  56: ['Waqiah', 'Waqia', 'Al-Waqi\u2019ah', 'Al Waqia'],
  57: ['Hadid', 'Al Hadeed', 'Al Hadid'],
  58: ['Mujadila', 'Al-Mujadilah', 'Al Mujadala'],
  59: ['Hashr', 'Al Hashr'],
  60: ['Mumtahanah', 'Al-Mumtahina', 'Al Mumtahana'],
  61: ['Saff', 'As Saff', 'As-Saf'],
  62: ['Jumuah', 'Al-Jumu\u2019ah', 'Al Jumua', 'Juma'],
  63: ['Munafiqun', 'Al-Munaafiqoon', 'Al Munafiqoon'],
  64: ['Taghabun', 'At-Taghaabun', 'At Taghabun'],
  65: ['Talaq', 'At-Talaaq', 'At Talaq'],
  66: ['Tahrim', 'At-Tahreem', 'At Tahrim'],
  67: ['Mulk', 'Al Mulk', 'Tabarak', 'Tabarakallazi'],
  68: ['Qalam', 'Al Qalam', 'Nun'],
  69: ['Haqqah', 'Al-Haaqqah', 'Al Haqqa'],
  70: ['Maarij', 'Al-Ma\u2019aarij', 'Al Maarij'],
  71: ['Nuh', 'Noah', 'Nooh'],
  72: ['Jinn', 'Al Jinn'],
  73: ['Muzzammil', 'Al-Muzzammil', 'Al Muzammil'],
  74: ['Muddaththir', 'Al-Muddaththir', 'Al Muddassir'],
  75: ['Qiyamah', 'Al-Qiyaamah', 'Al Qiyama'],
  76: ['Insan', 'Dahr', 'Al Insan'],
  77: ['Mursalat', 'Al-Mursalaat', 'Al Mursalat'],
  78: ['Naba', 'An-Nabaa', 'An Naba'],
  79: ['Naziat', 'An-Naazi\u2019aat', 'An Naziat'],
  80: ['Abasa', 'Abasa Wa Tawalla'],
  81: ['Takwir', 'At-Takweer', 'At Takwir'],
  82: ['Infitar', 'Al-Infitaar', 'Al Infitar'],
  83: ['Mutaffifin', 'Al-Mutaffifeen', 'Al Mutaffifin'],
  84: ['Inshiqaq', 'Al-Inshiqaaq', 'Al Inshiqaq'],
  85: ['Buruj', 'Al-Burooj', 'Al Buruj'],
  86: ['Tariq', 'At-Taariq', 'At Tariq'],
  87: ['Ala', 'Al-A\u2019laa', 'Al Ala'],
  88: ['Ghashiyah', 'Al-Ghaashiyah', 'Al Ghashiya'],
  89: ['Fajr', 'Al Fajr'],
  90: ['Balad', 'Al Balad'],
  91: ['Al-Shams', 'Al Shams', 'Shams', 'Ash Shams'],
  92: ['Layl', 'Lail', 'Al Layl'],
  93: ['Duha', 'Dhuha', 'Ad-Dhuha', 'Ad Duha'],
  94: ['Sharh', 'Inshirah', 'Alam Nashrah', 'Ash Sharh'],
  95: ['Tin', 'Teen', 'At Tin'],
  96: ['Alaq', 'Iqra', 'Al Alaq'],
  97: ['Qadr', 'Al Qadr'],
  98: ['Bayyinah', 'Al-Bayyina', 'Al Bayyinah'],
  99: ['Zalzalah', 'Zilzal', 'Az-Zalzala', 'Az Zalzalah'],
  100: ['Adiyat', 'Al-\u2019Aadiyaat', 'Al Adiyat'],
  101: ['Qariah', 'Al-Qaari\u2019ah', 'Al Qaria'],
  102: ['Takathur', 'At-Takaathur', 'At Takathur'],
  103: ['Asr', 'Al-\u2019Asr', 'Al Asr'],
  104: ['Humazah', 'Al-Humazah', 'Al Humaza'],
  105: ['Fil', 'Al-Feel', 'Al Fil'],
  106: ['Quraish', 'Quraysh', 'Quraysh'],
  107: ['Maun', 'Al-Maa\u2019oon', 'Al Maun'],
  108: ['Kausar', 'Kawthar', 'Al-Kauthar', 'Al Kawsar'],
  109: ['Kafirun', 'Al-Kaafiroon', 'Al Kafiroon'],
  110: ['Nasr', 'An-Nasr', 'An Nasr'],
  111: ['Masad', 'Lahab', 'Al-Masad', 'Al Lahab'],
  112: ['Ikhlas', 'Ikhlaas', 'Al Ikhlas', 'Qul Huwa Allahu Ahad'],
  113: ['Falaq', 'Al-Falaq', 'Al Falak'],
  114: ['Nas', 'Naas', 'An Nas'],
};

/** compact alt-spelling key -> surah number; ambiguous keys (shared by two surahs) are dropped. */
const ALT_SPELLING_INDEX: Record<string, number> = (() => {
  const index: Record<string, number> = {};
  const dead = new Set<string>();
  const canonical = new Set<string>();
  for (let n = 1; n <= 114; n += 1) {
    const slug = getSurahSlug(n);
    canonical.add(slug.replace(/[^a-z0-9]/g, ''));
    canonical.add(stripSlugArticle(slug).replace(/[^a-z0-9]/g, ''));
  }
  for (const [num, names] of Object.entries(SURAH_ALT_SPELLINGS)) {
    for (const name of names) {
      const key = name.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (!key || canonical.has(key) || SURAH_SLUG_ALIASES[key]) continue;
      if (index[key] && index[key] !== Number(num)) dead.add(key);
      index[key] = Number(num);
    }
  }
  for (const key of dead) delete index[key];
  return index;
})();

export function getSurahNumberFromSlug(slug: string): number | null {
  const normalized = decodeURIComponent(slug).trim().toLowerCase();
  if (!normalized) return null;

  const asNumber = parseInt(normalized, 10);
  if (
    !Number.isNaN(asNumber) &&
    asNumber >= 1 &&
    asNumber <= 114 &&
    String(asNumber) === normalized
  ) {
    return asNumber;
  }

  for (let number = 1; number <= 114; number += 1) {
    if (getSurahSlug(number) === normalized) return number;
  }

  const aliasKey = normalized.replace(/[^a-z0-9]/g, '');
  if (aliasKey && SURAH_SLUG_ALIASES[aliasKey]) {
    return SURAH_SLUG_ALIASES[aliasKey];
  }
  if (aliasKey && ALT_SPELLING_INDEX[aliasKey]) {
    return ALT_SPELLING_INDEX[aliasKey];
  }

  const needle = stripSlugArticle(normalized);
  if (needle) {
    for (let number = 1; number <= 114; number += 1) {
      if (stripSlugArticle(getSurahSlug(number)) === needle) return number;
    }
    const compactNeedle = needle.replace(/[^a-z0-9]/g, '');
    if (compactNeedle && SURAH_SLUG_ALIASES[compactNeedle]) {
      return SURAH_SLUG_ALIASES[compactNeedle];
    }
  }

  return null;
}

export function getSurahMeta(number: number, fallbackName?: string): SurahMeta {
  return {
    nameSimple: fallbackName || SURAH_SIMPLE_NAMES[number] || `Surah ${number}`,
    nameArabic: SURAH_ARABIC[number] || '',
    meaning: SURAH_MEANINGS[number] || '',
  };
}

export function getSurahMeaning(number: number): string {
  return SURAH_MEANINGS[number] || '';
}

/** Vocalized Arabic surah name (with zair/zaber). Prefer this over API plain names. */
export function getSurahArabicName(number: number, fallback?: string | null): string {
  return SURAH_ARABIC[number] || fallback || '';
}

/** ISO-ish week of year (1–52/53). */
export function getWeekOfYear(date = new Date()): number {
  const start = new Date(date.getFullYear(), 0, 1);
  const day = Math.floor((date.getTime() - start.getTime()) / 86400000) + 1;
  return Math.min(52, Math.max(1, Math.ceil(day / 7)));
}

export type ReadingRef = { surah: number; ayah: number; nameSimple: string; nameArabic: string };

/** Approximate 52-week full-Quran schedule (≈2+ surahs/week). */
export function getWeekReading(
  week: number,
  ayahCounts?: Record<number, number>
): { week: number; start: ReadingRef; end: ReadingRef } {
  const w = Math.min(52, Math.max(1, week));
  const startSurah = Math.min(114, Math.floor(((w - 1) * 114) / 52) + 1);
  const endSurah = Math.min(114, Math.max(startSurah, Math.floor((w * 114) / 52)));
  const endAyah = ayahCounts?.[endSurah] || 1;
  const startMeta = getSurahMeta(startSurah);
  const endMeta = getSurahMeta(endSurah);
  return {
    week: w,
    start: {
      surah: startSurah,
      ayah: 1,
      nameSimple: startMeta.nameSimple,
      nameArabic: startMeta.nameArabic,
    },
    end: {
      surah: endSurah,
      ayah: endAyah,
      nameSimple: endMeta.nameSimple,
      nameArabic: endMeta.nameArabic,
    },
  };
}

/** Day of year (1–366). */
export function getDayOfYear(date = new Date()): number {
  const start = new Date(date.getFullYear(), 0, 1);
  return Math.floor((date.getTime() - start.getTime()) / 86400000) + 1;
}

/** Deterministic day-of-year surah/ayah pick, spread across the full Quran. */
export function getDayReading(day: number): ReadingRef {
  const d = Math.min(365, Math.max(1, day));
  const surah = Math.min(114, Math.floor(((d - 1) * 114) / 365) + 1);
  const ayah = ((d - 1) % 7) + 1;
  const meta = getSurahMeta(surah);
  return { surah, ayah, nameSimple: meta.nameSimple, nameArabic: meta.nameArabic };
}

export function formatHijriDate(date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-US-u-ca-islamic', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }
}
