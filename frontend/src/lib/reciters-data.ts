export interface ReciterDirectoryEntry {
  slug: string;
  audioSlug: string;
  alternateAudioSlugs?: { slug: string; label: string }[];
  name: string;
  nameArabic: string;
  initials: string;
  origin: string;
  style: string;
  riwayah: string;
  shortBio: string;
  overview: string[];
  featuredSurahs: { number: number; name: string; reason: string }[];
}

export const RECITERS_DIRECTORY: readonly ReciterDirectoryEntry[] = [
  {
    slug: 'mishary-rashid-alafasy',
    audioSlug: 'alafasy',
    name: 'Mishary Rashid Alafasy',
    nameArabic: 'مشاري راشد العفاسي',
    initials: 'MA',
    origin: 'Kuwait',
    style: 'Murattal',
    riwayah: "Hafs 'an 'Asim",
    shortBio:
      'Imam of the Grand Mosque of Kuwait, celebrated worldwide for clear Tajweed articulation and balanced Murattal pacing.',
    overview: [
      'Sheikh Mishary bin Rashid Alafasy was born in Kuwait in 1976 and studied Quranic recitation and the ten Qira’at at the College of the Holy Quran and Islamic Studies at the Islamic University of Madinah.',
      'As Imam of Masjid Al-Kabir (the Grand Mosque) in Kuwait City, his complete Murattal recording in the riwayah of Hafs ‘an ‘Asim is among the most widely listened-to recitations in the Muslim world, valued equally by beginners following the Uthmani script and students memorizing (Hifz) verse by verse.',
    ],
    featuredSurahs: [
      { number: 1, name: 'Al-Fatihah', reason: 'Clear verse-by-verse opening recitation for daily prayer practice.' },
      { number: 18, name: 'Al-Kahf', reason: 'Steady Friday reading pace across all 110 verses.' },
      { number: 36, name: 'Ya-Sin', reason: 'Balanced rhythm highlighting madd and ghunnah rules.' },
      { number: 55, name: 'Ar-Rahman', reason: 'Measured cadence through the recurring refrain.' },
      { number: 67, name: 'Al-Mulk', reason: 'Calm evening recitation of the 30-verse chapter.' },
    ],
  },
  {
    slug: 'abdul-rahman-al-sudais',
    audioSlug: 'sudais',
    name: 'Abdul Rahman Al-Sudais',
    nameArabic: 'عبد الرحمن السديس',
    initials: 'AS',
    origin: 'Saudi Arabia',
    style: 'Murattal',
    riwayah: "Hafs 'an 'Asim",
    shortBio:
      'Imam and Khatib of Masjid al-Haram in Makkah since 1404 AH (1984 CE), known for resonant Haramain Taraweeh recitations.',
    overview: [
      'Sheikh Abdul Rahman ibn Abdul Aziz Al-Sudais was born in Riyadh in 1960, memorized the Holy Quran at the age of twelve, and earned a doctorate in Islamic Sharia from Umm al-Qura University.',
      'Appointed Imam and Khatib of Masjid al-Haram in Makkah in 1984, his brisk, emotionally resonant Murattal delivery in Hafs ‘an ‘Asim is closely associated with Ramadan Taraweeh prayers at the Sacred Mosque and helps readers maintain brisk, attentive momentum through longer chapters.',
    ],
    featuredSurahs: [
      { number: 1, name: 'Al-Fatihah', reason: 'Signature Haramain opening recitation.' },
      { number: 2, name: 'Al-Baqarah', reason: 'Flowing Murattal pace well suited to long Madinan passages.' },
      { number: 18, name: 'Al-Kahf', reason: 'Crisp articulation for weekly Friday listening.' },
      { number: 55, name: 'Ar-Rahman', reason: 'Distinctive cadence familiar from Makkah prayers.' },
      { number: 56, name: 'Al-Waqiah', reason: 'Clear phrasing across short, rhythmic Makki verses.' },
    ],
  },
  {
    slug: 'abdul-basit-abdul-samad',
    audioSlug: 'abdul-basit-murattal',
    alternateAudioSlugs: [
      { slug: 'abdul-basit-mujawwad', label: 'Mujawwad (Melodic)' },
      { slug: 'warsh-abdul-basit', label: "Warsh 'an Nafi'" },
    ],
    name: 'Abdul Basit Abdul Samad',
    nameArabic: 'عبد الباسط عبد الصمد',
    initials: 'AB',
    origin: 'Egypt',
    style: 'Murattal & Mujawwad',
    riwayah: "Hafs 'an 'Asim",
    shortBio:
      'Revered 20th-century Egyptian Qari (1927–1988), admired globally for breath control, tonal clarity, and classical Tajweed mastery.',
    overview: [
      'Sheikh Abdul Basit Muhammad Abdul Samad (1927–1988), born in Armant in Upper Egypt, completed memorization of the Quran at age ten and mastered the seven styles of recitation before becoming an official reciter for Egyptian Radio in 1951 and Imam-reciter at Imam Ash-Shafi’i and Al-Hussein mosques in Cairo.',
      'Both his calm, instructional Murattal Mushaf and his celebrated Mujawwad recordings remain foundational benchmarks of classical Egyptian Quranic recitation.',
    ],
    featuredSurahs: [
      { number: 1, name: 'Al-Fatihah', reason: 'Iconic classical articulation of every letter and vowel.' },
      { number: 12, name: 'Yusuf', reason: 'Expressive narrative pacing across the story of Prophet Yusuf.' },
      { number: 19, name: 'Maryam', reason: 'Renowned breath control and serene delivery.' },
      { number: 78, name: 'An-Naba', reason: 'Measured Juz Amma recitation ideal for study.' },
      { number: 112, name: 'Al-Ikhlas', reason: 'Precise qalqalah pronunciation on closing consonants.' },
    ],
  },
  {
    slug: 'mahmoud-khalil-al-husary',
    audioSlug: 'husary',
    alternateAudioSlugs: [
      { slug: 'husary-mujawwad', label: 'Mujawwad' },
      { slug: 'husary-muallim', label: 'Al-Muallim (Teaching)' },
    ],
    name: 'Mahmoud Khalil Al-Husary',
    nameArabic: 'محمود خليل الحصري',
    initials: 'MH',
    origin: 'Egypt',
    style: 'Murattal & Al-Muallim',
    riwayah: "Hafs 'an 'Asim",
    shortBio:
      'Shaykh al-Maqari of Egypt (1917–1980) and the first Qari to record the complete audio Mushaf; gold standard for learning Tajweed.',
    overview: [
      'Sheikh Mahmoud Khalil Al-Husary (1917–1980), trained at Al-Azhar, served as Shaykh al-Maqari (head of Egypt’s recitation institutes) and in 1961 recorded the first complete Murattal audio Mushaf in Hafs ‘an ‘Asim, followed by recordings in Warsh, Qalun, and Ad-Duri.',
      'Because he prioritized exact letter exits (makharij), vowel durations (madd), and stopping rules (waqf) over vocal ornamentation, Tajweed teachers worldwide recommend Al-Husary first for students perfecting pronunciation.',
    ],
    featuredSurahs: [
      { number: 1, name: 'Al-Fatihah', reason: 'Benchmark makharij and madd timing for daily salah.' },
      { number: 2, name: 'Al-Baqarah', reason: 'Unhurried instructional cadence for careful reading.' },
      { number: 67, name: 'Al-Mulk', reason: 'Ideal pacing for Hifz repetition and Tajweed review.' },
      { number: 113, name: 'Al-Falaq', reason: 'Crystal-clear articulation of qalqalah and throat letters.' },
      { number: 114, name: 'An-Nas', reason: 'Clear demonstration of ghunnah on mushaddad nun.' },
    ],
  },
  {
    slug: 'mohamed-siddiq-el-minshawi',
    audioSlug: 'minshawi-murattal',
    alternateAudioSlugs: [{ slug: 'minshawi-mujawwad', label: 'Mujawwad' }],
    name: 'Mohamed Siddiq El-Minshawi',
    nameArabic: 'محمد صديق المنشاوي',
    initials: 'MM',
    origin: 'Egypt',
    style: 'Murattal & Mujawwad',
    riwayah: "Hafs 'an 'Asim",
    shortBio:
      'Beloved Egyptian Qari (1920–1969) known as "The Weeping Voice" for his deeply reflective, humble recitation.',
    overview: [
      'Sheikh Mohamed Siddiq El-Minshawi (1920–1969) grew up in Sohag, Upper Egypt, in a family of Quran scholars and memorized the entire Quran by age eight. Alongside Al-Husary, Abdul Basit, and Mustafa Ismail, he shaped the golden era of recorded Quran recitation.',
      'Listeners value El-Minshawi’s Murattal and Mujawwad recordings for combining strict Tajweed discipline with quiet spiritual humility (khushu‘) that invites contemplation of the meanings.',
    ],
    featuredSurahs: [
      { number: 1, name: 'Al-Fatihah', reason: 'Reverent, unhurried opening prayer.' },
      { number: 18, name: 'Al-Kahf', reason: 'Contemplative delivery across parables and counsel.' },
      { number: 36, name: 'Ya-Sin', reason: 'Heartfelt recitation suited to quiet reflection.' },
      { number: 50, name: 'Qaf', reason: 'Moving pauses on verses of creation and resurrection.' },
      { number: 59, name: 'Al-Hashr', reason: 'Memorable closing passage on the Names of Allah.' },
    ],
  },
  {
    slug: 'yasser-al-dosari',
    audioSlug: 'dussary',
    name: 'Yasser Al-Dosari',
    nameArabic: 'ياسر الدوسري',
    initials: 'YD',
    origin: 'Saudi Arabia',
    style: 'Murattal',
    riwayah: "Hafs 'an 'Asim",
    shortBio:
      'Imam of Masjid al-Haram in Makkah and scholar of comparative jurisprudence, admired for expressive contemporary Murattal recitation.',
    overview: [
      'Sheikh Dr. Yasser ibn Rashid Al-Dosari was born in Al-Kharj, Saudi Arabia, in 1980, completed his doctorate in comparative fiqh at Imam Mohammad Ibn Saud Islamic University, and studied Quranic recitation under senior scholars before his appointment as Imam at Masjid al-Haram.',
      'His balanced, expressive Murattal recordings help listeners follow shifting themes of mercy, warning, and supplication across both Makki and Madani surahs.',
    ],
    featuredSurahs: [
      { number: 18, name: 'Al-Kahf', reason: 'Fluid, engaging rhythm for weekly reading.' },
      { number: 24, name: 'An-Nur', reason: 'Serene delivery of the Light Verse (24:35) and surrounding guidance.' },
      { number: 50, name: 'Qaf', reason: 'Distinctive cadence on concise Makki verses.' },
      { number: 67, name: 'Al-Mulk', reason: 'Reflective nighttime listening.' },
      { number: 76, name: 'Al-Insan', reason: 'Gentle pacing often recited in Fajr prayer.' },
    ],
  },
  {
    slug: 'maher-al-muaiqly',
    audioSlug: 'muaiqly',
    name: 'Maher Al-Muaiqly',
    nameArabic: 'ماهر المعيقلي',
    initials: 'MM',
    origin: 'Saudi Arabia',
    style: 'Murattal',
    riwayah: "Hafs 'an 'Asim",
    shortBio:
      'Imam of Masjid al-Haram in Makkah, valued for calm, steady, and effortlessly clear Murattal recitation.',
    overview: [
      'Sheikh Dr. Maher ibn Hamad Al-Muaiqly was born in Madinah in 1969, served as Imam at Masjid an-Nabawi before being appointed Imam of Masjid al-Haram in Makkah in 2007, and holds a doctorate in Islamic jurisprudence from Umm al-Qura University.',
      'His gentle, even-keeled tempo makes his complete Mushaf recording particularly comfortable for extended daily reading sessions and Quran-in-a-Year schedules.',
    ],
    featuredSurahs: [
      { number: 1, name: 'Al-Fatihah', reason: 'Calm, steady Masjid al-Haram recitation.' },
      { number: 2, name: 'Al-Baqarah', reason: 'Consistent pacing ideal for multi-page reading sessions.' },
      { number: 3, name: "Ali 'Imran", reason: 'Smooth transitions across extended passages.' },
      { number: 36, name: 'Ya-Sin', reason: 'Gentle delivery for daily listening.' },
      { number: 67, name: 'Al-Mulk', reason: 'Soothing cadence before rest.' },
    ],
  },
  {
    slug: 'saad-al-ghamdi',
    audioSlug: 'ghamdi',
    name: 'Saad Al-Ghamdi',
    nameArabic: 'سعد الغامدي',
    initials: 'SG',
    origin: 'Saudi Arabia',
    style: 'Murattal',
    riwayah: "Hafs 'an 'Asim",
    shortBio:
      'Renowned Saudi Qari and former guest Imam at Masjid an-Nabawi, known for warm, approachable Murattal recordings.',
    overview: [
      'Sheikh Saad ibn Said Al-Ghamdi was born in Dammam, Saudi Arabia, in 1967, graduated from the College of Sharia Principles at Imam Mohammad Ibn Saud Islamic University, and received ijazah in the chain of Hafs ‘an ‘Asim. In 1430 AH (2009 CE) he led Taraweeh prayers at Masjid an-Nabawi in Madinah.',
      'His warm, unhurried tone and crisp word boundaries make his recitation a favorite for families, students, and daily commuters.',
    ],
    featuredSurahs: [
      { number: 1, name: 'Al-Fatihah', reason: 'Warm, clear phrasing of the opening chapter.' },
      { number: 18, name: 'Al-Kahf', reason: 'Comfortable tempo for Friday reading.' },
      { number: 31, name: 'Luqman', reason: 'Reflective pacing across Luqman’s counsel to his son.' },
      { number: 55, name: 'Ar-Rahman', reason: 'Gentle, steady recitation.' },
      { number: 67, name: 'Al-Mulk', reason: 'Peaceful evening listening.' },
    ],
  },
];

export function getReciterBySlug(slug: string): ReciterDirectoryEntry | undefined {
  return RECITERS_DIRECTORY.find((r) => r.slug === slug);
}
