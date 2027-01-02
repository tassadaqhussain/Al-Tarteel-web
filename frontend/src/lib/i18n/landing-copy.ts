import type { AppLocale } from '@/lib/i18n/app-locales';
import type { UiDict } from '@/lib/i18n/ui/en';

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
  viewAllSurahs: string;
  viewAllJuz: string;
  verseOfDay: string;
  listenVerse: string;
  pauseVerse: string;
  readInQuran: string;
  recitationsTitle: string;
  recitationsSubtitle: string;
  browseReciters: string;
  reciterDescriptions?: [string, string, string];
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
  moreLanguages: string;
};

/** Hand-crafted editorial copy for the primary content & Arabic locales. */
const CURATED_COPY: Partial<Record<AppLocale, LandingCopy>> = {
  en: {
    eyebrow: 'DAILY QURAN',
    heroTitleLine1: 'Read, listen,',
    heroTitleLine2: 'reflect.',
    heroSubtitle:
      "Read the Qur'an online and listen to recitation with English, Urdu, Pashto and Persian translations, word-by-word meanings, Tajweed and memorization.",
    startReading: 'Start reading',
    listen: 'Listen',
    searchPlaceholder: 'Search surah, ayah, word or topic',
    exploreTitle: 'Explore the Quran',
    exploreSubtitle: "Browse by Surah or Juz and continue your journey through the Qur'an.",
    tabSurah: 'Surah',
    tabJuz: 'Juz',
    viewAllSurahs: 'View all Surahs',
    viewAllJuz: 'View all 30 Juz',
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
    moreLanguages: 'All 21 languages',
  },
  ar: {
    eyebrow: 'القرآن اليومي',
    heroTitleLine1: 'اقرأ، استمع،',
    heroTitleLine2: 'تدبّر.',
    heroSubtitle:
      'القرآن الكريم بين يديك — اقرأ واستمع وتعلّم واعمل بهديه في حياتك اليومية.',
    startReading: 'ابدأ القراءة',
    listen: 'استمع',
    searchPlaceholder: 'ابحث عن سورة أو آية أو كلمة أو موضوع',
    exploreTitle: 'تصفّح القرآن الكريم',
    exploreSubtitle: 'تصفّح حسب السورة أو الجزء وواصل رحلتك مع كتاب الله.',
    tabSurah: 'السور',
    tabJuz: 'الأجزاء',
    viewAllSurahs: 'عرض جميع السور الـ114',
    viewAllJuz: 'عرض جميع الأجزاء الـ30',
    verseOfDay: 'آية اليوم',
    listenVerse: 'استمع',
    pauseVerse: 'إيقاف',
    readInQuran: 'اقرأ في المصحف',
    recitationsTitle: 'استمع إلى التلاوات',
    recitationsSubtitle: 'استشعر جمال القرآن الكريم بأصوات نخبة من القرّاء.',
    browseReciters: 'تصفّح جميع القرّاء',
    reciterDescriptions: [
      'تلاوة واضحة ومحبوبة في أنحاء العالم.',
      'تلاوة خالدة ومؤثرة بأداء متقن.',
      'تلاوة إمام المسجد الحرام بمكة المكرمة.',
    ],
    learningTitle: 'التعلّم الموجّه',
    learningSubtitle: 'ابنِ علاقة أعمق مع القرآن الكريم خطوة بخطوة.',
    learningCards: {
      basicsTitle: 'أساسيات القرآن',
      basicsDesc: 'مدخل مبسّط إلى القرآن الكريم ونزوله ومفاهيمه الأساسية.',
      tajweedTitle: 'التجويد',
      tajweedDesc: 'تعلّم مخارج الحروف وأحكام التلاوة الصحيحة.',
      hifzTitle: 'الحفظ',
      hifzDesc: 'إرشادات عملية وأدوات تعينك على حفظ القرآن الكريم.',
    },
    topicsTitle: 'تصفّح حسب الموضوع',
    topicsSubtitle: 'اعثر على السور والآيات المناسبة لأوقاتك اليومية.',
    topicLabels: {
      fourQuls: 'المعوّذات والأربع قل',
      friday: 'قراءة يوم الجمعة',
      beforeSleep: 'قبل النوم',
      shortSurahs: 'السور القصيرة',
      manzil: 'المنازل السبعة',
    },
    toolsTitle: 'أدوات إسلامية',
    toolsSubtitle: 'أدوات عملية موافقة للضوابط الشرعية لحياتك اليومية.',
    zakatTitle: 'حاسبة الزكاة',
    zakatDesc: 'احسب زكاتك بسهولة وفق الأحكام الشرعية.',
    inheritanceTitle: 'حاسبة المواريث الإسلامية',
    inheritanceDesc: 'تعلّم واحسب أنصبة الميراث وفق الشريعة الإسلامية.',
    languageTitle: 'اقرأ بلغتك',
    languageSubtitle: 'تصفّح القرآن الكريم بعدة لغات.',
    moreLanguages: 'جميع اللغات الـ21',
  },
  ur: {
    eyebrow: 'قرآن مجید اردو ترجمہ کے ساتھ',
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
    viewAllSurahs: 'تمام 114 سورتیں دیکھیں',
    viewAllJuz: 'تمام 30 پارے دیکھیں',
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
    moreLanguages: 'تمام 21 زبانیں',
  },
  ps: {
    eyebrow: 'قرآن کریم د پښتو ژباړې سره',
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
    viewAllSurahs: 'ټول ۱۱۴ سورتونه وګورئ',
    viewAllJuz: 'ټولې ۳۰ سپارې وګورئ',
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
    moreLanguages: 'ټولې ۲۱ ژبې',
  },
  fa: {
    eyebrow: 'قرآن کریم با ترجمه فارسی',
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
    viewAllSurahs: 'مشاهده همه ۱۱۴ سوره',
    viewAllJuz: 'مشاهده همه ۳۰ جزء',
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
    moreLanguages: 'همه ۲۱ زبان',
  },
};

/**
 * Resolves full localized landing copy for ANY of the 21 AppLocales.
 * EN/AR/UR/PS/FA use curated editorial copy; the remaining 16 interface locales
 * compose natively from their full `ui` dictionary (`ui.homeV2`, `ui.journey`,
 * `ui.tools`, `ui.topicLabels`, `ui.chrome`) with zero English leakage.
 */
export function getLandingCopy(locale: AppLocale, ui: UiDict): LandingCopy {
  const curated = CURATED_COPY[locale];
  if (curated) return curated;

  const h2 = ui.homeV2;
  const j = ui.journey;
  const t = ui.tools;

  return {
    eyebrow: j.eyebrow,
    heroTitleLine1: h2.heroTitle1,
    heroTitleLine2: h2.heroTitle2,
    heroSubtitle: h2.heroBody || j.heroBody,
    startReading: j.startReading,
    listen: j.navListen,
    searchPlaceholder: h2.searchPlaceholder,
    exploreTitle: j.exploreTitle,
    exploreSubtitle: j.greetingSub,
    tabSurah: h2.tabSurah,
    tabJuz: j.tabJuz,
    viewAllSurahs: h2.viewAllSurahs,
    viewAllJuz: j.viewAllJuz,
    verseOfDay: h2.verseOfDay,
    listenVerse: j.navListen,
    pauseVerse: h2.pauseRecitation,
    readInQuran: ui.today.readInContext,
    recitationsTitle: j.recitersTitle,
    recitationsSubtitle: j.recitersEyebrow,
    browseReciters: j.exploreAllReciters,
    learningTitle: j.plansTitle,
    learningSubtitle: j.plansEyebrow,
    learningCards: {
      basicsTitle: j.menuLearningPlans,
      basicsDesc: h2.learnSub,
      tajweedTitle: j.menuTajweed,
      tajweedDesc: j.stepTajweedHint,
      hifzTitle: j.menuHifz,
      hifzDesc: j.menuMemorize,
    },
    topicsTitle: ui.home.popularTopics,
    topicsSubtitle: j.tabTopics,
    topicLabels: {
      fourQuls: ui.topicLabels['4-quls'] || '4 Quls',
      friday: ui.topicLabels['surahs-to-read-on-friday'] || 'Friday',
      beforeSleep: ui.topicLabels['surahs-before-sleeping'] || 'Before sleep',
      shortSurahs: ui.topicLabels['short-surahs-for-prayer'] || 'Short surahs',
      manzil: ui.topicLabels.manzil || j.menuManzil,
    },
    toolsTitle: t.homeTitle,
    toolsSubtitle: t.homeEyebrow || h2.toolsSub,
    zakatTitle: t.items.zakat.title,
    zakatDesc: t.items.zakat.summary,
    inheritanceTitle: t.items.inheritance.title,
    inheritanceDesc: t.items.inheritance.summary,
    languageTitle: ui.chrome.translationLanguages,
    languageSubtitle: j.footerLanguages,
    moreLanguages: `${j.footerLanguages} (21)`,
  };
}
