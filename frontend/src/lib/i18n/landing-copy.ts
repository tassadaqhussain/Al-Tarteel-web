import type { ContentLocale } from '@/lib/i18n/content-locales';

export type LandingCopy = {
  eyebrow: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroSubtitle: string;
  startReading: string;
  listen: string;
  searchPlaceholder: string;
  exploreTitle: string;
  exploreSubtitle: string;
  tabSurah: string;
  tabJuz: string;
  versesLabel: string;
  viewAllSurahs: string;
  viewAllJuz: string;
  juzPrefix: string;
  verseOfDay: string;
  listenVerse: string;
  pauseVerse: string;
  readInQuran: string;
  recitationsTitle: string;
  recitationsSubtitle: string;
  browseReciters: string;
  reciterDescriptions: [string, string, string];
  learningTitle: string;
  learningSubtitle: string;
  learningCards: {
    basicsTitle: string;
    basicsDesc: string;
    tajweedTitle: string;
    tajweedDesc: string;
    hifzTitle: string;
    hifzDesc: string;
  };
  topicsTitle: string;
  topicsSubtitle: string;
  topicLabels: {
    fourQuls: string;
    friday: string;
    beforeSleep: string;
    shortSurahs: string;
    manzil: string;
  };
  toolsTitle: string;
  toolsSubtitle: string;
  zakatTitle: string;
  zakatDesc: string;
  inheritanceTitle: string;
  inheritanceDesc: string;
  languageTitle: string;
  languageSubtitle: string;
};

export const LANDING_COPY: Record<ContentLocale, LandingCopy> = {
  en: {
    eyebrow: 'DAILY QURAN',
    heroTitleLine1: 'Read, listen,',
    heroTitleLine2: 'reflect.',
    heroSubtitle:
      "The Qur'an, at your fingertips — read, listen, learn and apply its guidance in your daily life.",
    startReading: 'Start reading',
    listen: 'Listen',
    searchPlaceholder: 'Search surah, ayah, word or topic',
    exploreTitle: 'Explore the Quran',
    exploreSubtitle: "Browse by Surah or Juz and continue your journey through the Qur'an.",
    tabSurah: 'Surah',
    tabJuz: 'Juz',
    versesLabel: 'verses',
    viewAllSurahs: 'View all Surahs',
    viewAllJuz: 'View all 30 Juz',
    juzPrefix: 'Juz',
    verseOfDay: 'Verse of the day',
    listenVerse: 'Listen',
    pauseVerse: 'Pause',
    readInQuran: "Read in the Qur'an",
    recitationsTitle: 'Listen to recitations',
    recitationsSubtitle: "Experience the beauty of the Qur'an through renowned reciters.",
    browseReciters: 'Browse all reciters',
    reciterDescriptions: [
      'A clear and widely loved recitation.',
      'A timeless and powerful recitation.',
      'The recitation of the Imam of the Grand Mosque.',
    ],
    learningTitle: 'Guided learning',
    learningSubtitle: "Build a deeper connection with the Qur'an, step by step.",
    learningCards: {
      basicsTitle: 'Quran basics',
      basicsDesc: "A simple introduction to the Qur'an, its revelation and key terms.",
      tajweedTitle: 'Tajweed',
      tajweedDesc: 'Learn the proper pronunciation and rules of recitation.',
      hifzTitle: 'Memorization',
      hifzDesc: "Practical guidance and tips to help you memorize the Qur'an.",
    },
    topicsTitle: 'Explore by topic',
    topicsSubtitle: "Find relevant Qur'anic recitations for meaningful moments in your life.",
    topicLabels: {
      fourQuls: '4 Quls',
      friday: 'Friday reading',
      beforeSleep: 'Before sleep',
      shortSurahs: 'Short surahs',
      manzil: 'Manzil',
    },
    toolsTitle: 'Islamic tools',
    toolsSubtitle: 'Practical, Shariah-aligned tools for your everyday life.',
    zakatTitle: 'Zakat calculator',
    zakatDesc: 'Calculate your Zakat with ease based on Islamic guidelines.',
    inheritanceTitle: 'Islamic inheritance calculator',
    inheritanceDesc: 'Learn and calculate shares of inheritance according to Islamic law.',
    languageTitle: 'Read in your language',
    languageSubtitle: "Access the Qur'an in multiple languages.",
  },
  ur: {
    eyebrow: 'روزانہ قرآن',
    heroTitleLine1: 'پڑھیں، سنیں،',
    heroTitleLine2: 'غور و فکر کریں۔',
    heroSubtitle:
      'قرآن مجید آپ کی دسترس میں — عربی متن، مستند اردو ترجمہ اور خوبصورت تلاوت کے ساتھ روزانہ مطالعہ کریں۔',
    startReading: 'پڑھنا شروع کریں',
    listen: 'تلاوت سنیں',
    searchPlaceholder: 'سورت، آیت، لفظ یا موضوع تلاش کریں',
    exploreTitle: 'قرآن مجید کا مطالعہ کریں',
    exploreSubtitle: 'سورت یا پارہ کے مطابق قرآن مجید پڑھیں اور اپنا روحانی سفر جاری رکھیں۔',
    tabSurah: 'سورت',
    tabJuz: 'پارہ',
    versesLabel: 'آیات',
    viewAllSurahs: 'تمام 114 سورتیں دیکھیں',
    viewAllJuz: 'تمام 30 پارے دیکھیں',
    juzPrefix: 'پارہ',
    verseOfDay: 'آج کی آیت',
    listenVerse: 'سنیں',
    pauseVerse: 'روکیں',
    readInQuran: 'قرآن میں پڑھیں',
    recitationsTitle: 'تلاوتِ قرآن سنیں',
    recitationsSubtitle: 'معروف قاریوں کی پرسکون آواز میں قرآن مجید کی تلاوت سماعت کریں۔',
    browseReciters: 'تمام قاری دیکھیں',
    reciterDescriptions: [
      'صاف، واضح اور دنیا بھر میں مقبول تلاوت۔',
      'لازوال اور پُراثر کلاسیکی تلاوت۔',
      'امامِ مسجدِ حرام کی روح پرور تلاوت۔',
    ],
    learningTitle: 'رہنمائی کے ساتھ سیکھیں',
    learningSubtitle: 'قدم بہ قدم قرآن مجید سے گہرا تعلق قائم کریں۔',
    learningCards: {
      basicsTitle: 'قرآن کی بنیادی باتیں',
      basicsDesc: 'قرآن مجید، اس کے نزول اور بنیادی اصطلاحات کا سادہ تعارف۔',
      tajweedTitle: 'تجوید',
      tajweedDesc: 'درست تلفظ اور تلاوت کے بنیادی قواعد سیکھیں۔',
      hifzTitle: 'حفظِ قرآن',
      hifzDesc: 'قرآن مجید یاد کرنے کے لیے عملی رہنمائی اور مشق۔',
    },
    topicsTitle: 'موضوعات کے مطابق تلاش کریں',
    topicsSubtitle: 'زندگی کے اہم لمحات کے لیے منتخب قرآنی سورتیں پڑھیں۔',
    topicLabels: {
      fourQuls: 'چار قل',
      friday: 'جمعہ کی تلاوت',
      beforeSleep: 'سونے سے پہلے',
      shortSurahs: 'مختصر سورتیں',
      manzil: 'منزل',
    },
    toolsTitle: 'اسلامی ٹولز',
    toolsSubtitle: 'روزمرہ زندگی کے لیے عملی اور شریعت کے مطابق ٹولز۔',
    zakatTitle: 'زکوٰۃ کیلکولیٹر',
    zakatDesc: 'اسلامی اصولوں کے مطابق آسانی سے اپنی زکوٰۃ کا حساب لگائیں۔',
    inheritanceTitle: 'وراثت کیلکولیٹر',
    inheritanceDesc: 'اسلامی قانونِ وراثت کے مطابق حصے سیکھیں اور شمار کریں۔',
    languageTitle: 'اپنی زبان میں پڑھیں',
    languageSubtitle: 'متعدد زبانوں میں قرآن مجید کا مطالعہ کریں۔',
  },
  ps: {
    eyebrow: 'ورځنی قرآن',
    heroTitleLine1: 'ولولئ، واورئ،',
    heroTitleLine2: 'تدبر وکړئ.',
    heroSubtitle:
      'قرآن کریم ستاسو په لاسرسۍ کې — عربي متن، پښتو ژباړه او ښکلې تلاوت هره ورځ ولولئ او واورئ.',
    startReading: 'لوستل پیل کړئ',
    listen: 'تلاوت واورئ',
    searchPlaceholder: 'سورت، آیت، کلمه یا موضوع ولټوئ',
    exploreTitle: 'قرآن کریم وپلټئ',
    exploreSubtitle: 'د سورت یا سپارې له مخې قرآن کریم ولولئ او خپل سفر ته دوام ورکړئ.',
    tabSurah: 'سورت',
    tabJuz: 'سپاره',
    versesLabel: 'آیتونه',
    viewAllSurahs: 'ټول ۱۱۴ سورتونه وګورئ',
    viewAllJuz: 'ټولې ۳۰ سپارې وګورئ',
    juzPrefix: 'سپاره',
    verseOfDay: 'د ورځې آیت',
    listenVerse: 'واورئ',
    pauseVerse: 'ودرول',
    readInQuran: 'په قرآن کې ولولئ',
    recitationsTitle: 'تلاوتونه واورئ',
    recitationsSubtitle: 'د نامتو قاریانو په غږ کې د قرآن کریم ښکلا تجربه کړئ.',
    browseReciters: 'ټول قاریان وګورئ',
    reciterDescriptions: [
      'روښانه او په نړۍ کې ډېر خوښ شوی تلاوت.',
      'تلپاتې او اغېزناک کلاسیک تلاوت.',
      'د مسجد الحرام د امام روحاني تلاوت.',
    ],
    learningTitle: 'لارښوونې زده کړې',
    learningSubtitle: 'ګام په ګام له قرآن کریم سره ژوره اړیکه جوړه کړئ.',
    learningCards: {
      basicsTitle: 'د قرآن بنسټونه',
      basicsDesc: 'د قرآن کریم، د هغه د نزول او مهمو اصطلاحاتو ساده پیژندنه.',
      tajweedTitle: 'تجوید',
      tajweedDesc: 'سم تلفظ او د تلاوت قواعد زده کړئ.',
      hifzTitle: 'حفظ',
      hifzDesc: 'د قرآن کریم د یادولو لپاره عملي لارښوونې او تمرین.',
    },
    topicsTitle: 'د موضوع له مخې وپلټئ',
    topicsSubtitle: 'د ژوند مهمو شېبو لپاره اړوند قرآني سورتونه ومومئ.',
    topicLabels: {
      fourQuls: 'څلور قل',
      friday: 'د جمعې لوستل',
      beforeSleep: 'له خوب مخکې',
      shortSurahs: 'لنډ سورتونه',
      manzil: 'منزل',
    },
    toolsTitle: 'اسلامي وسیلې',
    toolsSubtitle: 'ستاسو د ورځني ژوند لپاره عملي او شرعي وسیلې.',
    zakatTitle: 'د زکات محاسبه',
    zakatDesc: 'د اسلامي لارښوونو له مخې په اسانۍ خپل زکات محاسبه کړئ.',
    inheritanceTitle: 'د میراث محاسبه',
    inheritanceDesc: 'د اسلامي شریعت له مخې د میراث برخې زده او محاسبه کړئ.',
    languageTitle: 'په خپله ژبه ولولئ',
    languageSubtitle: 'په بېلابېلو ژبو کې قرآن کریم ته لاسرسی ومومئ.',
  },
  fa: {
    eyebrow: 'قرآن روزانه',
    heroTitleLine1: 'بخوانید، بشنوید،',
    heroTitleLine2: 'تدبر کنید.',
    heroSubtitle:
      'قرآن کریم در دسترس شما — با متن عثمانی، ترجمه فارسی و تلاوت‌های آرامش‌بخش هر روز مطالعه کنید.',
    startReading: 'شروع تلاوت',
    listen: 'گوش دادن',
    searchPlaceholder: 'جستجوی سوره، آیه، واژه یا موضوع',
    exploreTitle: 'کاوش در قرآن کریم',
    exploreSubtitle: 'بر اساس سوره یا جزء جستجو کنید و سفر قرآنی خود را ادامه دهید.',
    tabSurah: 'سوره',
    tabJuz: 'جزء',
    versesLabel: 'آیه',
    viewAllSurahs: 'مشاهده همه ۱۱۴ سوره',
    viewAllJuz: 'مشاهده همه ۳۰ جزء',
    juzPrefix: 'جزء',
    verseOfDay: 'آیه روز',
    listenVerse: 'پخش',
    pauseVerse: 'توقف',
    readInQuran: 'خواندن در قرآن',
    recitationsTitle: 'گوش دادن به تلاوت‌ها',
    recitationsSubtitle: 'زیبایی قرآن کریم را با صدای قاریان برجسته تجربه کنید.',
    browseReciters: 'مشاهده همه قاریان',
    reciterDescriptions: [
      'تلاوتی شفاف و بسیار محبوب در سراسر جهان.',
      'تلاوتی ماندگار، کلاسیک و پرصلابت.',
      'تلاوت امام مسجدالحرام با لحنی روح‌نواز.',
    ],
    learningTitle: 'یادگیری هدایت‌شده',
    learningSubtitle: 'قدم به قدم پیوندی عمیق‌تر با قرآن کریم برقرار کنید.',
    learningCards: {
      basicsTitle: 'آشنایی با قرآن',
      basicsDesc: 'معرفی ساده قرآن کریم، نزول و مفاهیم کلیدی آن.',
      tajweedTitle: 'تجوید',
      tajweedDesc: 'تلفظ صحیح حروف و قواعد تلاوت را بیاموزید.',
      hifzTitle: 'حفظ قرآن',
      hifzDesc: 'راهنمایی‌های عملی و تمرین برای حفظ قرآن کریم.',
    },
    topicsTitle: 'کاوش بر اساس موضوع',
    topicsSubtitle: 'سوره‌های منتخب قرآنی برای لحظات معنوی زندگی خود را بیابید.',
    topicLabels: {
      fourQuls: 'چهار قل',
      friday: 'قرائت جمعه',
      beforeSleep: 'پیش از خواب',
      shortSurahs: 'سوره‌های کوتاه',
      manzil: 'منزل',
    },
    toolsTitle: 'ابزارهای اسلامی',
    toolsSubtitle: 'ابزارهای کاربردی و منطبق با احکام شرعی برای زندگی روزمره.',
    zakatTitle: 'محاسبه‌گر زکات',
    zakatDesc: 'زکات خود را به آسانی بر اساس راهنماهای اسلامی محاسبه کنید.',
    inheritanceTitle: 'محاسبه‌گر ارث اسلامی',
    inheritanceDesc: 'سهم‌های ارث را مطابق احکام اسلامی بیاموزید و محاسبه کنید.',
    languageTitle: 'به زبان خود بخوانید',
    languageSubtitle: 'به قرآن کریم در چندین زبان دسترسی داشته باشید.',
  },
};
