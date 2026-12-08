import type { UiLocale } from '@/stores/settingsStore';
import type { ContentLocale } from '@/lib/i18n/content-locales';
import { toContentLocale } from '@/lib/i18n/reader-ui-strings';

export function getChromeUiStrings(locale: UiLocale | ContentLocale) {
  const c = toContentLocale(locale as UiLocale);

  const header = (() => {
    switch (c) {
      case 'fa':
        return {
          primaryNavigation: 'ناوبری اصلی',
          displaySettings: 'تنظیمات نمایش',
          arabicFontSize: 'اندازه خط عربی',
          admin: 'مدیریت',
          sizeLabels: { sm: 'کوچک', md: 'متوسط', lg: 'بزرگ', xl: 'خیلی بزرگ' },
        };
      case 'ur':
        return {
          primaryNavigation: 'بنیادی رہنمائی',
          displaySettings: 'ظاہری ترتیبات',
          arabicFontSize: 'عربی فونٹ کا سائز',
          admin: 'ایڈمن',
          sizeLabels: { sm: 'چھوٹا', md: 'درمیانہ', lg: 'بڑا', xl: 'بہت بڑا' },
        };
      case 'ps':
        return {
          primaryNavigation: 'اصلي لارښود',
          displaySettings: 'د ښودنې ترتیبات',
          arabicFontSize: 'د عربي لیک کچه',
          admin: 'اداره',
          sizeLabels: { sm: 'کوچنی', md: 'منځنی', lg: 'لوی', xl: 'ډېر لوی' },
        };
      default:
        return {
          primaryNavigation: 'Primary navigation',
          displaySettings: 'Display settings',
          arabicFontSize: 'Arabic font size',
          admin: 'Admin',
          sizeLabels: { sm: 'SM', md: 'MD', lg: 'LG', xl: 'XL' },
        };
    }
  })();

  const ageModes = (() => {
    switch (c) {
      case 'fa':
        return {
          default: {
            title: 'معمولی',
            description: 'خوانش متعادل، فاصله‌گذاری مناسب و تجربه آرام مطالعه.',
          },
          kids: {
            title: 'حالت کودکان',
            description: 'نوشتار خوانا، رنگ‌های زنده، برچسب‌های روشن و دکمه‌های بزرگ‌تر.',
          },
          elderly: {
            title: 'مطالعه آسان',
            description: 'قلم درشت‌تر، کنترل‌های واضح‌تر و کنتراست بالا برای مطالعه راحت.',
          },
        };
      case 'ur':
        return {
          default: {
            title: 'معیاری',
            description: 'متوازن حروف، مناسب فاصلہ اور پرسکون تلاوت کا تجربہ۔',
          },
          kids: {
            title: 'بچوں کے لیے',
            description: 'دلکش انداز، واضح نشانات اور بچوں کے لیے آسان بٹن۔',
          },
          elderly: {
            title: 'آسان مطالعہ',
            description: 'بڑا فونٹ، کشادہ کنٹرولز اور آنکھوں کے لیے آرام دہ انداز۔',
          },
        };
      case 'ps':
        return {
          default: {
            title: 'معیاري',
            description: 'متوازن لیک، مناسب واټن او د آرام لوستلو تجربه.',
          },
          kids: {
            title: 'د ماشومانو حالت',
            description: 'روښانه بڼه، اسانه لارښوونې او لوی تڼۍ.',
          },
          elderly: {
            title: 'آسانه لوستل',
            description: 'غټ لیک، روښانه کنټرولونه او آرام لوستل.',
          },
        };
      default:
        return {
          default: {
            title: 'Standard',
            description: 'Balanced typography, focused spacing, and a calm reading experience.',
          },
          kids: {
            title: 'Kids Explorer',
            description: 'Friendly type, lively accents, clear labels, and comfortable touch targets.',
          },
          elderly: {
            title: 'Easy Read',
            description: 'Larger text, generous controls, and a warm high-contrast reading view.',
          },
        };
    }
  })();

  const breadcrumbs = (() => {
    switch (c) {
      case 'fa':
        return { ariaLabel: 'مسیر صفحه' };
      case 'ur':
        return { ariaLabel: 'صفحہ کا راستہ' };
      case 'ps':
        return { ariaLabel: 'د پاڼې لاره' };
      default:
        return { ariaLabel: 'Breadcrumb' };
    }
  })();

  const navigateDrawer = (() => {
    switch (c) {
      case 'fa':
        return {
          title: 'رفتن به بخش‌های قرآن',
          close: 'بستن',
          tabs: { surah: 'سوره', verse: 'آیه', juz: 'جزء', page: 'صفحه' },
          placeholders: {
            surah: 'جستجوی سوره',
            juz: 'جستجوی جزء',
            page: 'جستجوی صفحه',
            verse: 'مثلاً 2:255 یا 36:1',
          },
          tip: 'نکته: با ⌘ K سریع جابه‌جا شوید',
          surahFallback: (n: number) => `سوره ${n}`,
          juzLabel: (n: number) => `جزء ${n}`,
          pageLabel: (n: number) => `صفحه ${n}`,
          verseHint: 'نشانی آیه مانند 2:255 را بنویسید و Enter بزنید.',
          quickJumps: {
            fatihah: 'فاتحه',
            kursi: 'آیةالکرسی',
            yasin: 'یس',
            mulk: 'ملک',
          },
          noSurahsFound: 'سوره‌ای پیدا نشد',
        };
      case 'ur':
        return {
          title: 'قرآن میں جائیں',
          close: 'بند کریں',
          tabs: { surah: 'سورہ', verse: 'آیت', juz: 'پارہ', page: 'صفحہ' },
          placeholders: {
            surah: 'سورہ تلاش کریں',
            juz: 'پارہ تلاش کریں',
            page: 'صفحہ تلاش کریں',
            verse: 'مثلاً 2:255 یا 36:1',
          },
          tip: 'مشورہ: ⌘ K سے فوری جائیں',
          surahFallback: (n: number) => `سورہ ${n}`,
          juzLabel: (n: number) => `پارہ ${n}`,
          pageLabel: (n: number) => `صفحہ ${n}`,
          verseHint: 'کوئی حوالہ جیسے 2:255 لکھیں اور Enter دبائیں۔',
          quickJumps: {
            fatihah: 'الفاتحہ',
            kursi: 'آیت الکرسی',
            yasin: 'یٰسین',
            mulk: 'الملک',
          },
          noSurahsFound: 'کوئی سورہ نہیں ملی',
        };
      case 'ps':
        return {
          title: 'قرآن ته لاړ شئ',
          close: 'تړل',
          tabs: { surah: 'سورت', verse: 'آیت', juz: 'جز', page: 'پاڼه' },
          placeholders: {
            surah: 'سورت ولټوئ',
            juz: 'جز ولټوئ',
            page: 'پاڼه ولټوئ',
            verse: 'لکه 2:255 یا 36:1',
          },
          tip: 'لارښوونه: په ⌘ K سره چټک لاړ شئ',
          surahFallback: (n: number) => `سورت ${n}`,
          juzLabel: (n: number) => `جز ${n}`,
          pageLabel: (n: number) => `پاڼه ${n}`,
          verseHint: 'لکه 2:255 حواله ولیکئ او Enter کیکاږئ.',
          quickJumps: {
            fatihah: 'الفاتحه',
            kursi: 'آیت الکرسي',
            yasin: 'یس',
            mulk: 'الملک',
          },
          noSurahsFound: 'هېڅ سورت ونه موندل شو',
        };
      default:
        return {
          title: 'Navigate Quran',
          close: 'Close',
          tabs: { surah: 'Surah', verse: 'Verse', juz: 'Juz', page: 'Page' },
          placeholders: {
            surah: 'Search Surah',
            juz: 'Search Juz',
            page: 'Search Page',
            verse: 'e.g. 2:255 or 36:1',
          },
          tip: 'Tip: try navigating with',
          surahFallback: (n: number) => `Surah ${n}`,
          juzLabel: (n: number) => `Juz ${n}`,
          pageLabel: (n: number) => `Page ${n}`,
          verseHint: 'Enter a reference like 2:255 and press Enter.',
          quickJumps: {
            fatihah: 'Al-Fatihah',
            kursi: 'Ayat al-Kursi',
            yasin: 'Ya-Sin',
            mulk: 'Al-Mulk',
          },
          noSurahsFound: 'No surahs found',
        };
    }
  })();

  const searchDrawer = (() => {
    switch (c) {
      case 'fa':
        return {
          title: 'جستجو در قرآن',
          runSearch: 'اجرای جستجو',
          placeholder: 'جستجو در قرآن...',
          searchAria: 'جستجو در قرآن',
          voiceSearch: 'جستجوی صوتی',
          closeSearch: 'بستن جستجو',
          popularSearches: 'جستجوهای پربازدید',
          trySearchingFor: 'نمونه‌های جستجو',
          examples: ['جزء 1', 'صفحه 1', 'یس', '36', '2:255'],
        };
      case 'ur':
        return {
          title: 'قرآن میں تلاش کریں',
          runSearch: 'تلاش چلائیں',
          placeholder: 'تلاش کریں...',
          searchAria: 'قرآن میں تلاش کریں',
          voiceSearch: 'آواز سے تلاش',
          closeSearch: 'تلاش بند کریں',
          popularSearches: 'مشہور تلاشیں',
          trySearchingFor: 'تلاش کی مثالیں',
          examples: ['پارہ 1', 'صفحہ 1', 'یٰسین', '36', '2:255'],
        };
      case 'ps':
        return {
          title: 'په قرآن کې لټون',
          runSearch: 'لټون پیل کړئ',
          placeholder: 'لټون...',
          searchAria: 'په قرآن کې لټون',
          voiceSearch: 'غږیز لټون',
          closeSearch: 'لټون وتړئ',
          popularSearches: 'مشهور لټونونه',
          trySearchingFor: 'د لټون بیلګې',
          examples: ['جز 1', 'پاڼه 1', 'یس', '36', '2:255'],
        };
      default:
        return {
          title: 'Search the Quran',
          runSearch: 'Run search',
          placeholder: 'Search',
          searchAria: 'Search the Quran',
          voiceSearch: 'Voice search',
          closeSearch: 'Close search',
          popularSearches: 'Popular searches',
          trySearchingFor: 'Try searching for',
          examples: ['Juz 1', 'Page 1', 'Ya-Sin', '36', '2:255'],
        };
    }
  })();

  const backToTop = (() => {
    switch (c) {
      case 'fa':
        return { label: 'بازگشت به بالا' };
      case 'ur':
        return { label: 'اوپر جائیں' };
      case 'ps':
        return { label: 'پورته لاړ شئ' };
      default:
        return { label: 'Back to top' };
    }
  })();

  const audio = (() => {
    switch (c) {
      case 'fa':
        return {
          playerAria: 'پخش‌کننده صوت',
          seekAria: 'جابه‌جایی زمان پخش',
          prevVerse: 'آیه قبلی',
          play: 'پخش',
          pause: 'توقف',
          nextVerse: 'آیه بعدی',
          bismillah: 'بسم‌الله',
          reciterFallback: 'قاری',
          translationPrefix: 'ترجمه · ',
          askAi: 'پرسش از هوش مصنوعی',
          askAiAboutVerse: 'پرسش از هوش مصنوعی درباره این آیه',
          explainPrompt: (name: string, surah: number, ayah: number) =>
            `آیه ${ayah} سوره ${name} (${surah}:${ayah}) را توضیح بده`,
          expand: 'باز کردن پخش‌کننده',
          collapse: 'جمع کردن پخش‌کننده',
          enableLoop: 'فعال‌سازی تکرار',
          disableLoop: 'غیرفعال‌سازی تکرار',
          loop: 'تکرار',
          playbackSpeed: 'سرعت پخش',
          changeReciter: 'تغییر قاری',
          closePlayer: 'بستن پخش‌کننده',
          offlineNotice: 'برای ادامه پخش، اتصال به اینترنت لازم است.',
          startError: 'پخش آغاز نشد. دوباره دکمه پخش را بزنید.',
          loadError: 'این فایل صوتی بارگذاری نشد. دوباره امتحان کنید یا قاری دیگری انتخاب نمایید.',
        };
      case 'ur':
        return {
          playerAria: 'آڈیو پلیئر',
          seekAria: 'وقت آگے پیچھے کریں',
          prevVerse: 'پچھلی آیت',
          play: 'چلائیں',
          pause: 'روکیں',
          nextVerse: 'اگلی آیت',
          bismillah: 'بسم اللہ',
          reciterFallback: 'قاری',
          translationPrefix: 'ترجمہ · ',
          askAi: 'AI سے پوچھیں',
          askAiAboutVerse: 'اس آیت کے بارے میں AI سے پوچھیں',
          explainPrompt: (name: string, surah: number, ayah: number) =>
            `سورہ ${name} کی آیت ${ayah} (${surah}:${ayah}) کی مختصر وضاحت کریں`,
          expand: 'پلیئر کھولیں',
          collapse: 'پلیئر بند کریں',
          enableLoop: 'تکرار آن کریں',
          disableLoop: 'تکرار بند کریں',
          loop: 'تکرار',
          playbackSpeed: 'رفتار',
          changeReciter: 'قاری تبدیل کریں',
          closePlayer: 'پلیئر بند کریں',
          offlineNotice: 'جاری رکھنے کے لیے انٹرنیٹ کنکشن ضروری ہے۔',
          startError: 'تلاوت شروع نہیں ہو سکی۔ دوبارہ چلانے کے لیے کلک کریں۔',
          loadError: 'یہ ریکارڈنگ لوڈ نہیں ہو سکی۔ دوبارہ کوشش کریں یا دوسرا قاری منتخب کریں۔',
        };
      case 'ps':
        return {
          playerAria: 'غږیز پلیر',
          seekAria: 'وخت مخکې وروسته کول',
          prevVerse: 'مخکینی آیت',
          play: 'غږول',
          pause: 'درول',
          nextVerse: 'راتلونکی آیت',
          bismillah: 'بسم الله',
          reciterFallback: 'قاري',
          translationPrefix: 'ژباړه · ',
          askAi: 'له AI وپوښتئ',
          askAiAboutVerse: 'د دې آیت په اړه له AI وپوښتئ',
          explainPrompt: (name: string, surah: number, ayah: number) =>
            `د سورت ${name} آیت ${ayah} (${surah}:${ayah}) تشریح کړئ`,
          expand: 'پلیر پراخ کړئ',
          collapse: 'پلیر راټول کړئ',
          enableLoop: 'تکرار فعال کړئ',
          disableLoop: 'تکرار بند کړئ',
          loop: 'تکرار',
          playbackSpeed: 'د غږ چټکتیا',
          changeReciter: 'قاري بدل کړئ',
          closePlayer: 'پلیر وتړئ',
          offlineNotice: 'د دوام لپاره انټرنیټ ته اړتیا ده.',
          startError: 'تلاوت پیل نه شو. د بیا غږولو لپاره کلیک وکړئ.',
          loadError: 'دا ریکارډنګ پورته نه شو. بیا هڅه وکړئ یا بل قاري وټاکئ.',
        };
      default:
        return {
          playerAria: 'Audio player',
          seekAria: 'Seek',
          prevVerse: 'Previous verse',
          play: 'Play',
          pause: 'Pause',
          nextVerse: 'Next verse',
          bismillah: 'Bismillah',
          reciterFallback: 'Reciter',
          translationPrefix: 'Translation · ',
          askAi: 'Ask AI',
          askAiAboutVerse: 'Ask AI about this verse',
          explainPrompt: (name: string, surah: number, ayah: number) =>
            `Explain ${name} ${surah}:${ayah}`,
          expand: 'Expand player',
          collapse: 'Collapse player',
          enableLoop: 'Enable loop',
          disableLoop: 'Disable loop',
          loop: 'Loop',
          playbackSpeed: 'Playback speed',
          changeReciter: 'Change reciter',
          closePlayer: 'Close player',
          offlineNotice: 'Internet connection is required to continue.',
          startError: 'Playback could not start. Tap play to try again.',
          loadError: 'This recording could not load. Tap play to retry or choose another reciter.',
        };
    }
  })();

  const askAi = (() => {
    switch (c) {
      case 'fa':
        return {
          subtitle: 'پرسش‌هایی درباره قرآن و اسلام',
          promptsLeft: (remaining: number, limit: number) =>
            ` · ${remaining} از ${limit} پرسش رایگان باقی‌مانده`,
          limitReached: (limit: number) =>
            `سقف استفاده رایگان از هوش مصنوعی (${limit} پرسش) تکمیل شد.`,
          clearChat: 'پاک کردن گفتگو',
          close: 'بستن',
          emptyPrompt: 'سؤال خود را بنویسید یا دکمه میکروفون را بزنید. از این نمونه‌ها شروع کنید:',
          suggestions: [
            'مفهوم و پیام اصلی سوره فاتحه چیست؟',
            'آیةالکرسی (۲:۲۵۵) را به‌طور خلاصه توضیح بده.',
            'برای شروع یادگیری قرائت قرآن از کجا آغاز کنم؟',
            'قرآن درباره صبر و شکیبایی چه می‌فرماید؟',
          ],
          thinking: 'در حال پردازش…',
          stopListening: 'توقف گوش دادن',
          askByVoice: 'پرسش صوتی',
          placeholderLimit: 'سقف پرسش‌های رایگان تمام شد',
          placeholderListening: 'در حال گوش دادن…',
          placeholderDefault: 'هر پرسشی درباره قرآن دارید بپرسید…',
          send: 'ارسال',
          disclaimer: 'هوش مصنوعی ممکن است اشتباه کند؛ موضوعات مهم دینی را با علمای معتبر بررسی کنید.',
          voiceUnsupported: 'ورودی صوتی در این مرورگر پشتیبانی نمی‌شود.',
          micDenied: 'دسترسی به میکروفون رد شد.',
          voiceFailed: 'تشخیص صوت ناموفق بود. دوباره تلاش کنید.',
          reachError: 'امکان برقراری ارتباط با سرویس هوش مصنوعی وجود ندارد.',
        };
      case 'ur':
        return {
          subtitle: 'قرآن اور اسلام کے بارے میں سوالات',
          promptsLeft: (remaining: number, limit: number) =>
            ` · ${limit} میں سے ${remaining} مفت سوالات باقی`,
          limitReached: (limit: number) =>
            `مفت AI سوالات کی حد (${limit}) پوری ہو گئی ہے۔`,
          clearChat: 'گفتگو صاف کریں',
          close: 'بند کریں',
          emptyPrompt: 'اپنا سوال لکھیں یا مائیک دبائیں۔ ان میں سے کسی سے آغاز کریں:',
          suggestions: [
            'سورہ الفاتحہ کا مرکزی پیغام اور مفہوم کیا ہے؟',
            'آیت الکرسی (2:255) کی مختصر تشریح بیان کریں۔',
            'قرآن مجید پڑھنا سیکھنے کی ابتدا کیسے کرنی چاہیے؟',
            'قرآن میں صبر کی کیا فضیلت بیان کی گئی ہے؟',
          ],
          thinking: 'سوچ رہا ہے…',
          stopListening: 'سننا بند کریں',
          askByVoice: 'آواز سے پوچھیں',
          placeholderLimit: 'مفت سوالات کی حد پوری ہو گئی',
          placeholderListening: 'سن رہا ہے…',
          placeholderDefault: 'قرآن کے بارے میں کوئی بھی سوال پوچھیں…',
          send: 'بھیجیں',
          disclaimer: 'AI سے غلطی ہو سکتی ہے؛ اہم دینی مسائل مستند علماء سے تصدیق کریں۔',
          voiceUnsupported: 'اس براؤزر میں وائس ان پٹ دستیاب نہیں ہے۔',
          micDenied: 'مائیکروفون کی اجازت مسترد کر دی گئی۔',
          voiceFailed: 'آواز پہچاننے میں دشواری ہوئی۔ دوبارہ کوشش کریں۔',
          reachError: 'AI سروس تک رسائی ممکن نہیں ہو سکی۔',
        };
      case 'ps':
        return {
          subtitle: 'د قرآن او اسلام په اړه پوښتنې',
          promptsLeft: (remaining: number, limit: number) =>
            ` · له ${limit} څخه ${remaining} وړیا پوښتنې پاتې دي`,
          limitReached: (limit: number) =>
            `د وړیا AI پوښتنو حد (${limit} پوښتنې) پای ته ورسېد.`,
          clearChat: 'خبرې پاکې کړئ',
          close: 'تړل',
          emptyPrompt: 'پوښتنه ولیکئ یا مایک ووهئ. له دې بیلګو یوه وټاکئ:',
          suggestions: [
            'د سورت فاتحې اصلي معنی او پیغام څه دی؟',
            'آیت الکرسي (۲:۲۵۵) په لنډ ډول تشریح کړئ.',
            'د قرآن کریم د لوستلو زده‌کړه څنګه پیل کړم؟',
            'اسلام د صبر په اړه څه وايي؟',
          ],
          thinking: 'فکر کوي…',
          stopListening: 'اورېدل بند کړئ',
          askByVoice: 'په غږ وپوښتئ',
          placeholderLimit: 'د وړیا پوښتنو حد پوره شو',
          placeholderListening: 'اورېدل کیږي…',
          placeholderDefault: 'د قرآن په اړه هره پوښتنه ولیکئ…',
          send: 'لېږل',
          disclaimer: 'AI کولی شي تېروتنه وکړي؛ مهم ديني مسایل له معتبرو علماوو سره تایید کړئ.',
          voiceUnsupported: 'په دې براوزر کې غږیزه لیکنه ملاتړ نه کېږي.',
          micDenied: 'د مایکروفون اجازه رد شوه.',
          voiceFailed: 'غږ ونه پېژندل شو. بیا هڅه وکړئ.',
          reachError: 'له AI خدمت سره اړیکه ونه نیول شوه.',
        };
      default:
        return {
          subtitle: 'Questions about the Quran & Islam',
          promptsLeft: (remaining: number, limit: number) =>
            ` · ${remaining} of ${limit} free prompts left`,
          limitReached: (limit: number) => `Free Ask AI limit reached (${limit} prompts).`,
          clearChat: 'Clear chat',
          close: 'Close',
          emptyPrompt: 'Ask in writing or tap the mic. Try one of these:',
          suggestions: [
            'What is the meaning of Surah Al-Fatihah?',
            'Explain Ayat al-Kursi (2:255) briefly.',
            'How should I start learning to read the Quran?',
            'What does Islam say about patience?',
          ],
          thinking: 'Thinking…',
          stopListening: 'Stop listening',
          askByVoice: 'Ask by voice',
          placeholderLimit: 'Free prompt limit reached',
          placeholderListening: 'Listening…',
          placeholderDefault: 'Ask anything about the Quran…',
          send: 'Send',
          disclaimer: 'AI can make mistakes. Verify important matters with trusted scholars.',
          voiceUnsupported: 'Voice input is not supported in this browser.',
          micDenied: 'Microphone permission denied.',
          voiceFailed: 'Voice recognition failed. Try again.',
          reachError: 'Could not reach AI.',
        };
    }
  })();

  const subscribe = (() => {
    switch (c) {
      case 'fa':
        return {
          slideInAria: 'عضویت ایمیلی آیه روزانه',
          slideInBadge: 'تدبر روزانه در قرآن',
          dismiss: 'بستن',
          slideInTitle: 'آیه و تدبر روزانه را با ایمیل دریافت کنید',
          slideInBody: 'روزانه تنها در یک دقیقه عادت آرام انس با قرآن بسازید.',
          emailAria: 'نشانی ایمیل برای آیه روزانه',
          errorFallback: 'ثبت اشتراک انجام نشد. لطفاً ایمیل خود را بررسی کنید.',
          successFallback: 'عضویت با موفقیت ثبت شد! صندوق ایمیل خود را بررسی کنید.',
          networkError: 'خطای شبکه رخ داد. لطفاً دوباره تلاش کنید.',
          invalidEmail: 'لطفاً یک نشانی ایمیل معتبر وارد کنید.',
        };
      case 'ur':
        return {
          slideInAria: 'روزانہ آیت ای میل سبسکرپشن',
          slideInBadge: 'روزانہ قرآنی تدبر',
          dismiss: 'بند کریں',
          slideInTitle: 'روزانہ ایک آیت اور مختصر تدبر ای میل پر حاصل کریں',
          slideInBody: 'روزانہ صرف ایک منٹ میں قرآن سے جڑنے کی پرسکون عادت بنائیں۔',
          emailAria: 'روزانہ آیت کے لیے ای میل پتہ',
          errorFallback: 'سبسکرپشن مکمل نہیں ہو سکی۔ براہِ کرم اپنا ای میل چیک کریں۔',
          successFallback: 'کامیابی سے شامل ہو گئے! تصدیق کے لیے اپنا ای میل دیکھیں۔',
          networkError: 'نیٹ ورک کی خرابی پیش آئی۔ براہِ کرم دوبارہ کوشش کریں۔',
          invalidEmail: 'درست ای میل پتہ درج کریں۔',
        };
      case 'ps':
        return {
          slideInAria: 'د ورځني آیت برېښنالیک گډون',
          slideInBadge: 'ورځنی قرآني تدبر',
          dismiss: 'تړل',
          slideInTitle: 'هره ورځ یو آیت او تدبر په برېښنالیک ترلاسه کړئ',
          slideInBody: 'په ورځ کې په یوه دقیقه کې د قرآن لوستلو آرام عادت جوړ کړئ.',
          emailAria: 'د ورځني آیت لپاره برېښنالیک پته',
          errorFallback: 'گډون ونه شو. مهرباني وکړئ خپل برېښنالیک وګورئ.',
          successFallback: 'گډون ثبت شو! د تایید لپاره خپل برېښنالیک وګورئ.',
          networkError: 'د شبکې ستونزه. مهرباني وکړئ بیا هڅه وکړئ.',
          invalidEmail: 'سم برېښنالیک ولیکئ.',
        };
      default:
        return {
          slideInAria: 'Daily ayah email signup',
          slideInBadge: 'Daily Quran Reflection',
          dismiss: 'Dismiss',
          slideInTitle: 'Get a daily ayah + reflection by email',
          slideInBody: 'Build a calm daily Quran habit in 1 minute a day.',
          emailAria: 'Email address for daily ayah',
          errorFallback: 'Could not subscribe. Please check your email.',
          successFallback: 'Subscribed! Check your inbox to confirm.',
          networkError: 'Network error. Please try again.',
          invalidEmail: 'Enter a valid email address.',
        };
    }
  })();

  const voiceSearch = (() => {
    switch (c) {
      case 'fa':
        return {
          ariaLabel: 'جستجوی صوتی',
          globalAria: 'جستجوی صوتی سراسری',
          titleAttr: 'جستجوی صوتی و فرمان‌ها',
          shortLabel: 'صوت',
          dialogTitle: 'جستجوی صوتی',
          dialogSubtitle: 'جستجو در قرآن با صدا یا متن',
          close: 'بستن',
          language: 'زبان',
          statusListening: 'در حال گوش دادن',
          statusSearching: 'در حال جستجو',
          statusReady: 'آماده',
          inputLabel: 'سوره، آیه، صفحه یا موضوع',
          inputPlaceholder: 'سوره، آیه، صفحه یا موضوع را جستجو کنید',
          run: 'اجرا',
          suggestions: 'پیشنهادها',
          examples: ['سوره یس', 'سوره بقره آیه ۲۵۵', 'آیةالکرسی', 'آیات درباره والدین', 'باز کردن نشان‌ها', 'پخش تلاوت'],
          heardPrefix: 'شنیده شد:',
          chooseActionHint: 'لطفاً یک گزینه را انتخاب کنید یا دوباره بگویید.',
          askAi: 'پرسش از AI',
          searchQuran: 'جستجو در قرآن',
          retryVoice: 'تلاش مجدد',
          cancel: 'لغو',
          micBlocked: 'دسترسی به میکروفون مسدود است. می‌توانید با تایپ جستجو کنید.',
          noSpeech: 'صدایی تشخیص داده نشد. لطفاً دوباره امتحان کنید.',
        };
      case 'ur':
        return {
          ariaLabel: 'آواز سے تلاش',
          globalAria: 'عالمی آواز سے تلاش',
          titleAttr: 'آواز سے تلاش اور احکام',
          shortLabel: 'آواز',
          dialogTitle: 'آواز سے تلاش',
          dialogSubtitle: 'آواز یا تحریر کے ذریعے قرآن تلاش کریں',
          close: 'بند کریں',
          language: 'زبان',
          statusListening: 'سن رہا ہے',
          statusSearching: 'تلاش کر رہا ہے',
          statusReady: 'تیار',
          inputLabel: 'سورہ، آیت، صفحہ یا موضوع',
          inputPlaceholder: 'سورہ، آیت، صفحہ یا موضوع تلاش کریں',
          run: 'چلائیں',
          suggestions: 'تجاویز',
          examples: ['سورہ یٰسین', 'سورہ البقرہ آیت 255', 'آیت الکرسی', 'والدین کے بارے میں آیات', 'نشان کھولیں', 'تلاوت چلائیں'],
          heardPrefix: 'سنا گیا:',
          chooseActionHint: 'نیچے سے کوئی عمل منتخب کریں یا دوبارہ بولیں۔',
          askAi: 'AI سے پوچھیں',
          searchQuran: 'قرآن میں تلاش کریں',
          retryVoice: 'دوبارہ کوشش کریں',
          cancel: 'منسوخ کریں',
          micBlocked: 'مائیکروفون تک رسائی مسدود ہے۔ آپ لکھ کر تلاش جاری رکھ سکتے ہیں۔',
          noSpeech: 'کوئی آواز سنائی نہیں دی۔ براہِ کرم دوبارہ کوشش کریں۔',
        };
      case 'ps':
        return {
          ariaLabel: 'غږیز لټون',
          globalAria: 'نړیوال غږیز لټون',
          titleAttr: 'غږیز لټون او لارښوونې',
          shortLabel: 'غږ',
          dialogTitle: 'غږیز لټون',
          dialogSubtitle: 'په غږ یا لیکلو سره قرآن ولټوئ',
          close: 'تړل',
          language: 'ژبه',
          statusListening: 'غوږ نیسي',
          statusSearching: 'لټون کوي',
          statusReady: 'تیار',
          inputLabel: 'سورت، آیت، پاڼه یا موضوع',
          inputPlaceholder: 'سورت، آیت، پاڼه یا موضوع ولټوئ',
          run: 'پیل',
          suggestions: 'وړاندیزونه',
          examples: ['سورت یس', 'سورت بقره آیت ۲۵۵', 'آیت الکرسي', 'د مور او پلار په اړه آیتونه', 'نښې خلاصې کړئ', 'تلاوت وغږوئ'],
          heardPrefix: 'اورېدل شوي:',
          chooseActionHint: 'مهرباني وکړئ یوه کړنه وټاکئ یا بیا ووایاست.',
          askAi: 'له AI وپوښتئ',
          searchQuran: 'قرآن کې لټون',
          retryVoice: 'بیا هڅه',
          cancel: 'لغوه کول',
          micBlocked: 'مایکروفون ته اجازه بند ده. تاسو په لیکلو سره لټون کولی شئ.',
          noSpeech: 'هېڅ غږ وانه ورېدل شو. مهرباني وکړئ بیا هڅه وکړئ.',
        };
      default:
        return {
          ariaLabel: 'Voice Search',
          globalAria: 'Global Voice Search',
          titleAttr: 'Voice Search & Commands',
          shortLabel: 'Voice',
          dialogTitle: 'Voice Search',
          dialogSubtitle: 'Search the Quran by voice or text',
          close: 'Close',
          language: 'Language',
          statusListening: 'Listening',
          statusSearching: 'Searching',
          statusReady: 'Ready',
          inputLabel: 'Surah, ayah, page, or topic',
          inputPlaceholder: 'Search Surah, ayah, page, or topic',
          run: 'Run',
          suggestions: 'Suggestions',
          examples: [
            'Surah Yaseen',
            'Surah Baqarah ayah 255',
            'Ayatul Kursi',
            'Verses about parents',
            'Open bookmarks',
            'Show Urdu translation',
            'Play audio',
          ],
          heardPrefix: 'I heard:',
          chooseActionHint: 'Please choose an action below or retry speaking.',
          askAi: 'Ask AI',
          searchQuran: 'Search Quran',
          retryVoice: 'Retry Voice',
          cancel: 'Cancel',
          micBlocked: 'Microphone access is blocked. You can continue with typed search.',
          noSpeech: 'No speech was detected. Please try again.',
        };
    }
  })();

  const errorPages = (() => {
    switch (c) {
      case 'fa':
        return {
          notFoundTitle: 'صفحه پیدا نشد',
          notFoundBody: 'این صفحه وجود ندارد یا جابه‌جا شده است.',
          errorEyebrow: 'خطایی رخ داد',
          errorTitle: 'بارگذاری این صفحه ممکن نشد',
          errorBody: 'خطای غیرمنتظره‌ای پیش آمد. می‌توانید دوباره تلاش کنید یا به فهرست سوره‌ها بروید.',
          tryAgain: 'تلاش مجدد',
          home: 'خانه',
          allSurahs: 'همه سوره‌ها',
          search: 'جستجو',
        };
      case 'ur':
        return {
          notFoundTitle: 'صفحہ نہیں ملا',
          notFoundBody: 'یہ صفحہ موجود نہیں ہے یا منتقل کر دیا گیا ہے۔',
          errorEyebrow: 'کچھ غلط ہو گیا',
          errorTitle: 'یہ صفحہ لوڈ نہیں ہو سکا',
          errorBody: 'ایک غیر متوقع خرابی پیش آئی۔ آپ دوبارہ کوشش کر سکتے ہیں یا تمام سورتوں کی فہرست پر جا سکتے ہیں۔',
          tryAgain: 'دوبارہ کوشش کریں',
          home: 'ہوم',
          allSurahs: 'تمام سورتیں',
          search: 'تلاش',
        };
      case 'ps':
        return {
          notFoundTitle: 'پاڼه ونه موندل شوه',
          notFoundBody: 'دا پاڼه نشته یا بل ځای ته لېږدول شوې ده.',
          errorEyebrow: 'یوه ستونزه رامنځته شوه',
          errorTitle: 'دا پاڼه پورته نه شوه',
          errorBody: 'یوه ناڅاپي ستونزه پېښه شوه. تاسو کولی شئ بیا هڅه وکړئ یا ټول سورتونه وګورئ.',
          tryAgain: 'بیا هڅه وکړئ',
          home: 'کور',
          allSurahs: 'ټول سورتونه',
          search: 'لټون',
        };
      default:
        return {
          notFoundTitle: 'Page not found',
          notFoundBody: 'This page does not exist or has moved.',
          errorEyebrow: 'Something went wrong',
          errorTitle: 'Unable to load this page',
          errorBody: 'An unexpected error occurred. You can try again or return to browsing the Quran.',
          tryAgain: 'Try again',
          home: 'Home',
          allSurahs: 'All Surahs',
          search: 'Search',
        };
    }
  })();

  const campaign = (() => {
    switch (c) {
      case 'fa':
        return { dismiss: 'بستن اعلان' };
      case 'ur':
        return { dismiss: 'اعلان بند کریں' };
      case 'ps':
        return { dismiss: 'اعلان وتړئ' };
      default:
        return { dismiss: 'Dismiss campaign' };
    }
  })();

  return {
    header,
    ageModes,
    breadcrumbs,
    navigateDrawer,
    searchDrawer,
    backToTop,
    audio,
    askAi,
    subscribe,
    voiceSearch,
    errorPages,
    campaign,
  };
}
