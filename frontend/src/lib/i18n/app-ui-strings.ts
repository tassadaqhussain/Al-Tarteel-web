import type { ContentLocale } from '@/lib/i18n/content-locales';
import { toContentLocale } from '@/lib/i18n/reader-ui-strings';
import type { UiLocale } from '@/stores/settingsStore';

export function getAppUiStrings(locale: UiLocale | ContentLocale) {
  const c = toContentLocale(locale as UiLocale);

  const header = (() => {
    switch (c) {
      case 'fa':
        return {
          primaryNavigation: 'ناوبری اصلی',
          displaySettings: 'تنظیمات نمایش',
          arabicFontSize: 'اندازه خط عربی',
          fontSizeLabels: { sm: 'کوچک', md: 'متوسط', lg: 'بزرگ', xl: 'بسیار بزرگ' },
          admin: 'مدیریت',
          ageModes: {
            default: {
              title: 'عادی',
              description: 'تایپوگرافی متعادل، فاصله‌گذاری منظم و تجربه مطالعه آرام.',
            },
            kids: {
              title: 'کودکان و نوجوانان',
              description: 'قلم خوانا، رنگ‌های شاد، برچسب‌های واضح و دکمه‌های بزرگ‌تر.',
            },
            elderly: {
              title: 'مطالعه آسان',
              description: 'نوشتار درشت‌تر، کنترل‌های بزرگ و کنتراست واضح برای خواندن راحت.',
            },
          },
          light: 'روشن',
          dark: 'تیره',
        };
      case 'ur':
        return {
          primaryNavigation: 'مرکزی نیویگیشن',
          displaySettings: 'ظاہری ترتیبات',
          arabicFontSize: 'عربی فونٹ کا سائز',
          fontSizeLabels: { sm: 'چھوٹا', md: 'درمیانہ', lg: 'بڑا', xl: 'بہت بڑا' },
          admin: 'ایڈمن',
          ageModes: {
            default: {
              title: 'معیاری',
              description: 'متوازن فونٹ، مناسب فاصلہ اور مطالعہ کا پرسکون تجربہ۔',
            },
            kids: {
              title: 'بچوں کے لیے',
              description: 'آسان فونٹ، دلکش رنگ، واضح عنوانات اور بڑے بٹن۔',
            },
            elderly: {
              title: 'آسان مطالعہ',
              description: 'بڑا متن، کھلے بٹن اور واضح کنٹراسٹ تاکہ پڑھنے میں آسانی ہو۔',
            },
          },
          light: 'روشن',
          dark: 'تاریک',
        };
      case 'ps':
        return {
          primaryNavigation: 'اصلي لارښود',
          displaySettings: 'د ښودنې ترتیبات',
          arabicFontSize: 'د عربي لیک کچه',
          fontSizeLabels: { sm: 'کوچنی', md: 'منځنی', lg: 'لوی', xl: 'ډېر لوی' },
          admin: 'اداره',
          ageModes: {
            default: {
              title: 'معیاري',
              description: 'متوازن لیکدود، مناسب واټن او د لوستلو ارامه تجربه.',
            },
            kids: {
              title: 'د ماشومانو برخه',
              description: 'روښانه لیکدود، ښکلي رنګونه، واضح نښې او لوی تڼۍ.',
            },
            elderly: {
              title: 'اسانه لوستل',
              description: 'غټ لیکدود، لوی کنټرولونه او د اسانه لوستلو لپاره روښانه لید.',
            },
          },
          light: 'روښانه',
          dark: 'تیاره',
        };
      default:
        return {
          primaryNavigation: 'Primary navigation',
          displaySettings: 'Display settings',
          arabicFontSize: 'Arabic font size',
          fontSizeLabels: { sm: 'SM', md: 'MD', lg: 'LG', xl: 'XL' },
          admin: 'Admin',
          ageModes: {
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
          },
          light: 'light',
          dark: 'dark',
        };
    }
  })();

  const navDrawer = (() => {
    switch (c) {
      case 'fa':
        return {
          title: 'ناوبری قرآن',
          tabs: { surah: 'سوره', verse: 'آیه', juz: 'جزء', page: 'صفحه' },
          placeholders: {
            surah: 'جستجوی سوره',
            juz: 'جستجوی جزء',
            page: 'جستجوی صفحه',
            verse: 'مثلاً 2:255 یا 36:1',
          },
          tipPrefix: 'نکته: با کلید میانبر جابه‌جا شوید',
          surahLabel: (n: number) => `سوره ${n}`,
          juzLabel: (n: number) => `جزء ${n}`,
          pageLabel: (n: number) => `صفحه ${n}`,
          verseHint: 'نشانی آیه مانند 2:255 را وارد کنید و Enter بزنید.',
          quickVerses: {
            fatihah: 'فاتحه',
            kursi: 'آیه‌الکرسی',
            yasin: 'یس',
            mulk: 'ملک',
          },
          noSurahsFound: 'سوره‌ای یافت نشد',
          close: 'بستن',
        };
      case 'ur':
        return {
          title: 'قرآن نیویگیشن',
          tabs: { surah: 'سورہ', verse: 'آیت', juz: 'پارہ', page: 'صفحہ' },
          placeholders: {
            surah: 'سورہ تلاش کریں',
            juz: 'پارہ تلاش کریں',
            page: 'صفحہ تلاش کریں',
            verse: 'مثلاً 2:255 یا 36:1',
          },
          tipPrefix: 'مشورہ: اس شارٹ کٹ سے فوری جائیں',
          surahLabel: (n: number) => `سورہ ${n}`,
          juzLabel: (n: number) => `پارہ ${n}`,
          pageLabel: (n: number) => `صفحہ ${n}`,
          verseHint: 'آیت کا حوالہ مثلاً 2:255 لکھ کر Enter دبائیں۔',
          quickVerses: {
            fatihah: 'الفاتحہ',
            kursi: 'آیت الکرسی',
            yasin: 'یٰسین',
            mulk: 'الملک',
          },
          noSurahsFound: 'کوئی سورہ نہیں ملی',
          close: 'بند کریں',
        };
      case 'ps':
        return {
          title: 'قرآن لارښود',
          tabs: { surah: 'سورت', verse: 'آیت', juz: 'جز', page: 'پاڼه' },
          placeholders: {
            surah: 'سورت ولټوئ',
            juz: 'جز ولټوئ',
            page: 'پاڼه ولټوئ',
            verse: 'لکه 2:255 یا 36:1',
          },
          tipPrefix: 'لارښوونه: د چټک تګ لپاره وکاروئ',
          surahLabel: (n: number) => `سورت ${n}`,
          juzLabel: (n: number) => `جز ${n}`,
          pageLabel: (n: number) => `پاڼه ${n}`,
          verseHint: 'د آیت حواله لکه 2:255 ولیکئ او Enter کېکاږئ.',
          quickVerses: {
            fatihah: 'الفاتحه',
            kursi: 'آیت الکرسي',
            yasin: 'یاسین',
            mulk: 'الملک',
          },
          noSurahsFound: 'هېڅ سورت ونه موندل شو',
          close: 'تړل',
        };
      default:
        return {
          title: 'Navigate Quran',
          tabs: { surah: 'Surah', verse: 'Verse', juz: 'Juz', page: 'Page' },
          placeholders: {
            surah: 'Search Surah',
            juz: 'Search Juz',
            page: 'Search Page',
            verse: 'e.g. 2:255 or 36:1',
          },
          tipPrefix: 'Tip: try navigating with',
          surahLabel: (n: number) => `Surah ${n}`,
          juzLabel: (n: number) => `Juz ${n}`,
          pageLabel: (n: number) => `Page ${n}`,
          verseHint: 'Enter a reference like 2:255 and press Enter.',
          quickVerses: {
            fatihah: 'Al-Fatihah',
            kursi: 'Ayat al-Kursi',
            yasin: 'Ya-Sin',
            mulk: 'Al-Mulk',
          },
          noSurahsFound: 'No surahs found',
          close: 'Close',
        };
    }
  })();

  const searchDrawer = (() => {
    switch (c) {
      case 'fa':
        return {
          sheetTitle: 'جستجو در قرآن',
          runSearch: 'اجرای جستجو',
          placeholder: 'جستجو',
          searchAria: 'جستجو در قرآن',
          voiceSearch: 'جستجوی صوتی',
          closeSearch: 'بستن جستجو',
          popularTitle: 'جستجوهای محبوب',
          examplesTitle: 'امتحان کنید',
          examples: ['جزء 1', 'صفحه 1', 'سوره یس', '36', '2:255'],
        };
      case 'ur':
        return {
          sheetTitle: 'قرآن میں تلاش کریں',
          runSearch: 'تلاش کریں',
          placeholder: 'تلاش کریں',
          searchAria: 'قرآن میں تلاش کریں',
          voiceSearch: 'صوتی تلاش',
          closeSearch: 'تلاش بند کریں',
          popularTitle: 'مقبول سورتیں',
          examplesTitle: 'تلاش کی مثالیں',
          examples: ['پارہ 1', 'صفحہ 1', 'یٰسین', '36', '2:255'],
        };
      case 'ps':
        return {
          sheetTitle: 'په قرآن کې پلټنه',
          runSearch: 'پلټنه وکړئ',
          placeholder: 'پلټنه',
          searchAria: 'په قرآن کې پلټنه',
          voiceSearch: 'غږیزه پلټنه',
          closeSearch: 'پلټنه تړل',
          popularTitle: 'مشهورې پلټنې',
          examplesTitle: 'د پلټنې بېلګې',
          examples: ['جز 1', 'پاڼه 1', 'یاسین', '36', '2:255'],
        };
      default:
        return {
          sheetTitle: 'Search the Quran',
          runSearch: 'Run search',
          placeholder: 'Search',
          searchAria: 'Search the Quran',
          voiceSearch: 'Voice search',
          closeSearch: 'Close search',
          popularTitle: 'Popular searches',
          examplesTitle: 'Try searching for',
          examples: ['Juz 1', 'Page 1', 'Ya-Sin', '36', '2:255'],
        };
    }
  })();

  const breadcrumbs = {
    ariaLabel:
      c === 'fa'
        ? 'مسیر صفحه'
        : c === 'ur'
          ? 'صفحے کا راستہ'
          : c === 'ps'
            ? 'د پاڼې لاره'
            : 'Breadcrumb',
  };

  const audioBar = (() => {
    switch (c) {
      case 'fa':
        return {
          playerAria: 'پخش‌کننده صوت',
          seek: 'تغییر زمان پخش',
          previousVerse: 'آیه قبلی',
          play: 'پخش',
          pause: 'توقف',
          nextVerse: 'آیه بعدی',
          bismillah: 'بسم‌الله',
          reciterFallback: 'قاری',
          translationPrefix: 'ترجمه · ',
          askAiAboutVerse: 'پرسش از هوش مصنوعی درباره این آیه',
          askAi: 'هوش مصنوعی',
          collapsePlayer: 'جمع کردن پخش‌کننده',
          expandPlayer: 'باز کردن پخش‌کننده',
          enableLoop: 'فعال کردن تکرار',
          disableLoop: 'غیرفعال کردن تکرار',
          loop: 'تکرار',
          playbackSpeed: 'سرعت پخش',
          changeReciter: 'تغییر قاری',
          reciter: 'قاری',
          closePlayer: 'بستن پخش‌کننده',
          offlineNotice: 'برای ادامه پخش به اتصال اینترنت نیاز است.',
          playbackStartError: 'پخش آغاز نشد. دوباره روی پخش بزنید.',
          recordingLoadError: 'این فایل صوتی بارگذاری نشد. دوباره تلاش کنید یا قاری دیگری انتخاب کنید.',
          unavailableDifferentNumbering: 'در دسترس نیست: شماره‌گذاری آیات این تلاوت متفاوت است.',
          unavailableIncomplete: 'در دسترس نیست: مجموعه آیه به آیه این قاری ناقص است.',
          unavailablePashtoMissing: 'در دسترس نیست: فایل‌های صوتی پشتو هنوز بارگذاری نشده‌اند.',
        };
      case 'ur':
        return {
          playerAria: 'آڈیو پلیئر',
          seek: 'آگے پیچھے کریں',
          previousVerse: 'پچھلی آیت',
          play: 'چلائیں',
          pause: 'روکیں',
          nextVerse: 'اگلی آیت',
          bismillah: 'بسم اللہ',
          reciterFallback: 'قاری',
          translationPrefix: 'ترجمہ · ',
          askAiAboutVerse: 'اس آیت کے بارے میں AI سے پوچھیں',
          askAi: 'AI سے پوچھیں',
          collapsePlayer: 'پلیئر چھوٹا کریں',
          expandPlayer: 'پلیئر پھیلائیں',
          enableLoop: 'تکرار چالو کریں',
          disableLoop: 'تکرار بند کریں',
          loop: 'تکرار',
          playbackSpeed: 'رفتار',
          changeReciter: 'قاری تبدیل کریں',
          reciter: 'قاری',
          closePlayer: 'پلیئر بند کریں',
          offlineNotice: 'تلاوت جاری رکھنے کے لیے انٹرنیٹ کنکشن ضروری ہے۔',
          playbackStartError: 'تلاوت شروع نہیں ہو سکی۔ دوبارہ کوشش کریں۔',
          recordingLoadError: 'یہ ریکارڈنگ لوڈ نہیں ہو سکی۔ دوبارہ کوشش کریں یا دوسرا قاری منتخب کریں۔',
          unavailableDifferentNumbering: 'دستیاب نہیں: اس ریکارڈنگ کی آیات کی ترتیب مختلف ہے۔',
          unavailableIncomplete: 'دستیاب نہیں: یہ آیت بہ آیت تلاوت نامکمل ہے۔',
          unavailablePashtoMissing: 'دستیاب نہیں: پشتو ریکارڈنگ ابھی اپ لوڈ نہیں ہوئی۔',
        };
      case 'ps':
        return {
          playerAria: 'غږیز غږونکی',
          seek: 'وخت بدلول',
          previousVerse: 'مخکینی آیت',
          play: 'غږول',
          pause: 'درول',
          nextVerse: 'راتلونکی آیت',
          bismillah: 'بسم الله',
          reciterFallback: 'قاري',
          translationPrefix: 'ژباړه · ',
          askAiAboutVerse: 'د دې آیت په اړه له هوشیار ځواب وپوښتئ',
          askAi: 'هوشیار پوښتنه',
          collapsePlayer: 'غږونکی راټولول',
          expandPlayer: 'غږونکی غځول',
          enableLoop: 'تکرار فعالول',
          disableLoop: 'تکرار بندول',
          loop: 'تکرار',
          playbackSpeed: 'د غږ چټکتیا',
          changeReciter: 'قاري بدلول',
          reciter: 'قاري',
          closePlayer: 'غږونکی تړل',
          offlineNotice: 'د غږ دوام لپاره انټرنېټ اړین دی.',
          playbackStartError: 'غږ پیل نه شو. بیا د غږولو تڼۍ کېکاږئ.',
          recordingLoadError: 'دا غږیز ثبت پورته نه شو. بیا هڅه وکړئ یا بل قاري وټاکئ.',
          unavailableDifferentNumbering: 'شتون نلري: د دې ثبت د آیتونو شمېرنه توپیر لري.',
          unavailableIncomplete: 'شتون نلري: دا آیت په آیت مجموعه نیمګړې ده.',
          unavailablePashtoMissing: 'شتون نلري: پښتو غږیز ثبتونه لا نه دي پورته شوي.',
        };
      default:
        return {
          playerAria: 'Audio player',
          seek: 'Seek',
          previousVerse: 'Previous verse',
          play: 'Play',
          pause: 'Pause',
          nextVerse: 'Next verse',
          bismillah: 'Bismillah',
          reciterFallback: 'Reciter',
          translationPrefix: 'Translation · ',
          askAiAboutVerse: 'Ask AI about this verse',
          askAi: 'Ask AI',
          collapsePlayer: 'Collapse player',
          expandPlayer: 'Expand player',
          enableLoop: 'Enable loop',
          disableLoop: 'Disable loop',
          loop: 'Loop',
          playbackSpeed: 'Playback speed',
          changeReciter: 'Change reciter',
          reciter: 'Reciter',
          closePlayer: 'Close player',
          offlineNotice: 'Internet connection is required to continue.',
          playbackStartError: 'Playback could not start. Tap play to try again.',
          recordingLoadError: 'This recording could not load. Tap play to retry or choose another reciter.',
          unavailableDifferentNumbering: 'Unavailable: this recording uses different ayah numbering.',
          unavailableIncomplete: 'Unavailable: this verse-by-verse collection is incomplete.',
          unavailablePashtoMissing: 'Unavailable: the Pashto recordings have not been uploaded.',
        };
    }
  })();

  const askAi = (() => {
    switch (c) {
      case 'fa':
        return {
          subtitle: 'پرسش درباره قرآن و اسلام',
          promptsLeft: (remaining: number, limit: number) => ` · ${remaining} از ${limit} پرسش رایگان باقی‌مانده`,
          limitReached: (limit: number) => `سقف پرسش‌های رایگان (${limit} مورد) به پایان رسید.`,
          clearChat: 'پاک کردن گفتگو',
          close: 'بستن',
          emptyHint: 'سؤال خود را بنویسید یا روی میکروفون بزنید. یکی از پیشنهادها:',
          suggestions: [
            'مفهوم سوره فاتحه چیست؟',
            'آیه‌الکرسی (2:255) را به طور خلاصه توضیح دهید.',
            'چگونه خواندن قرآن را از ابتدا یاد بگیرم؟',
            'اسلام درباره صبر چه می‌فرماید؟',
          ],
          thinking: 'در حال پردازش…',
          stopListening: 'توقف ضبط صدا',
          askByVoice: 'پرسش با صدا',
          placeholderLimit: 'سقف پرسش رایگان تکمیل شد',
          placeholderListening: 'در حال گوش دادن…',
          placeholderDefault: 'هر سؤالی درباره قرآن بپرسید…',
          send: 'ارسال',
          disclaimer: 'هوش مصنوعی ممکن است اشتباه کند. مسائل مهم دینی را با علمای معتبر بررسی کنید.',
          voiceNotSupported: 'ورودی صوتی در این مرورگر پشتیبانی نمی‌شود.',
          micDenied: 'دسترسی به میکروفون رد شد.',
          voiceFailed: 'تشخیص صدا ناموفق بود. دوباره تلاش کنید.',
          aiUnreachable: 'ارتباط با دستیار هوش مصنوعی برقرار نشد.',
          explainVersePrompt: (surahName: string, surah: number, ayah: number) =>
            `سوره ${surahName} آیه ${surah}:${ayah} را توضیح بده`,
        };
      case 'ur':
        return {
          subtitle: 'قرآن اور اسلام کے بارے میں سوالات',
          promptsLeft: (remaining: number, limit: number) => ` · ${limit} میں سے ${remaining} مفت سوالات باقی ہیں`,
          limitReached: (limit: number) => `مفت AI سوالات کی حد (${limit}) پوری ہو گئی ہے۔`,
          clearChat: 'گفتگو صاف کریں',
          close: 'بند کریں',
          emptyHint: 'لکھ کر پوچھیں یا مائیک دبائیں۔ ان میں سے کوئی آزمائیں:',
          suggestions: [
            'سورہ الفاتحہ کا مرکزی پیغام کیا ہے؟',
            'آیت الکرسی (2:255) کا مختصر مفہوم بیان کریں۔',
            'قرآن پڑھنا شروع سے کیسے سیکھوں؟',
            'اسلام میں صبر کی کیا اہمیت ہے؟',
          ],
          thinking: 'سوچ رہا ہے…',
          stopListening: 'آواز روکیں',
          askByVoice: 'آواز سے پوچھیں',
          placeholderLimit: 'مفت سوالات کی حد پوری ہو گئی',
          placeholderListening: 'سن رہا ہے…',
          placeholderDefault: 'قرآن کے بارے میں کچھ بھی پوچھیں…',
          send: 'بھیجیں',
          disclaimer: 'AI سے غلطی ہو سکتی ہے۔ اہم دینی معاملات کی تصدیق مستند علماء سے کریں۔',
          voiceNotSupported: 'اس براؤزر میں صوتی ان پٹ دستیاب نہیں ہے۔',
          micDenied: 'مائیکروفون کی اجازت مسترد کر دی گئی۔',
          voiceFailed: 'آواز کی شناخت نہیں ہو سکی۔ دوبارہ کوشش کریں۔',
          aiUnreachable: 'AI سروس سے رابطہ نہیں ہو سکا۔',
          explainVersePrompt: (surahName: string, surah: number, ayah: number) =>
            `${surahName} ${surah}:${ayah} کی وضاحت کریں`,
        };
      case 'ps':
        return {
          subtitle: 'د قرآن او اسلام په اړه پوښتنې',
          promptsLeft: (remaining: number, limit: number) => ` · له ${limit} څخه ${remaining} وړیا پوښتنې پاتې دي`,
          limitReached: (limit: number) => `د وړیا پوښتنو حد (${limit} پوښتنې) بشپړ شو.`,
          clearChat: 'خبرې پاکول',
          close: 'تړل',
          emptyHint: 'پوښتنه ولیکئ یا پر مایک کلیک وکړئ. له دې څخه یوه وازمویئ:',
          suggestions: [
            'د سورت فاتحې معنی څه ده؟',
            'آیت الکرسي (2:255) په لنډه توګه تشریح کړئ.',
            'څنګه د قرآن لوستل له پیل څخه زده کړم؟',
            'اسلام د صبر په اړه څه وايي؟',
          ],
          thinking: 'فکر کوي…',
          stopListening: 'غږ درول',
          askByVoice: 'په غږ پوښتنه وکړئ',
          placeholderLimit: 'د وړیا پوښتنو حد پای ته ورسېد',
          placeholderListening: 'غوږ نیسي…',
          placeholderDefault: 'د قرآن په اړه هره پوښتنه وکړئ…',
          send: 'لېږل',
          disclaimer: 'مصنوعي ځیرکتیا تېروتنه کولی شي. مهمې شرعي موضوعګانې له باوري عالمانو سره وڅېړئ.',
          voiceNotSupported: 'په دې براوزر کې غږیز انپټ ملاتړ نه کېږي.',
          micDenied: 'د مایکروفون اجازه رد شوه.',
          voiceFailed: 'غږ ونه پېژندل شو. بیا هڅه وکړئ.',
          aiUnreachable: 'مصنوعي ځیرکتیا ته لاسرسی ونشو.',
          explainVersePrompt: (surahName: string, surah: number, ayah: number) =>
            `${surahName} ${surah}:${ayah} تشریح کړئ`,
        };
      default:
        return {
          subtitle: 'Questions about the Quran & Islam',
          promptsLeft: (remaining: number, limit: number) =>
            ` · ${remaining} of ${limit} free prompts left`,
          limitReached: (limit: number) => `Free Ask AI limit reached (${limit} prompts).`,
          clearChat: 'Clear chat',
          close: 'Close',
          emptyHint: 'Ask in writing or tap the mic. Try one of these:',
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
          voiceNotSupported: 'Voice input is not supported in this browser.',
          micDenied: 'Microphone permission denied.',
          voiceFailed: 'Voice recognition failed. Try again.',
          aiUnreachable: 'Could not reach AI.',
          explainVersePrompt: (surahName: string, surah: number, ayah: number) =>
            `Explain ${surahName} ${surah}:${ayah}`,
        };
    }
  })();

  const voiceSearch = (() => {
    switch (c) {
      case 'fa':
        return {
          title: 'جستجوی صوتی',
          subtitle: 'جستجو در قرآن با صدا یا متن',
          close: 'بستن',
          language: 'زبان',
          listening: 'در حال شنیدن',
          searching: 'در حال جستجو',
          ready: 'آماده',
          promptHint: 'نام سوره، شماره آیه، صفحه یا موضوع',
          heard: 'شنیده شد:',
          lowConfidenceHint: 'لطفاً یکی از گزینه‌ها را انتخاب کنید یا دوباره صحبت کنید.',
          askAi: 'پرسش از هوش مصنوعی',
          searchQuran: 'جستجو در قرآن',
          retryVoice: 'تلاش مجدد',
          cancel: 'انصراف',
          inputPlaceholder: 'نام سوره، آیه، صفحه یا موضوع را جستجو کنید',
          run: 'جستجو',
          suggestions: 'پیشنهادها',
          voiceLabel: 'صدا',
          voiceSearchLabel: 'جستجوی صوتی',
          voiceCommandTitle: 'جستجو و فرمان‌های صوتی',
          micBlocked: 'دسترسی میکروفون مسدود است. می‌توانید متن را تایپ کنید.',
          noSpeech: 'صدایی دریافت نشد. لطفاً دوباره تلاش کنید.',
          notSupported: 'تشخیص صدا در این مرورگر پشتیبانی نمی‌شود.',
          captureFailed: 'دریافت صدا ناموفق بود',
          micInitFailed: 'راه‌اندازی میکروفون ناموفق بود.',
          askingAi: 'در حال پرسش از هوش مصنوعی…',
          examples: [
            'سوره یس',
            'سوره بقره آیه 255',
            'آیه‌الکرسی',
            'آیات درباره والدین',
            'نشان‌شده‌ها را باز کن',
            'پخش تلاوت',
          ],
        };
      case 'ur':
        return {
          title: 'صوتی تلاش',
          subtitle: 'آواز یا تحریر کے ذریعے قرآن تلاش کریں',
          close: 'بند کریں',
          language: 'زبان',
          listening: 'سن رہا ہے',
          searching: 'تلاش جاری ہے',
          ready: 'تیار',
          promptHint: 'سورہ، آیت، صفحہ یا موضوع',
          heard: 'سنا گیا:',
          lowConfidenceHint: 'براہِ کرم نیچے کوئی آپشن منتخب کریں یا دوبارہ بولیں۔',
          askAi: 'AI سے پوچھیں',
          searchQuran: 'قرآن میں تلاش کریں',
          retryVoice: 'دوبارہ بولیں',
          cancel: 'منسوخ',
          inputPlaceholder: 'سورہ، آیت، صفحہ یا موضوع تلاش کریں',
          run: 'تلاش',
          suggestions: 'تجاویز',
          voiceLabel: 'آواز',
          voiceSearchLabel: 'صوتی تلاش',
          voiceCommandTitle: 'صوتی تلاش اور کمانڈز',
          micBlocked: 'مائیکروفون تک رسائی بند ہے۔ آپ ٹائپ کر کے تلاش کر سکتے ہیں۔',
          noSpeech: 'کوئی آواز سنائی نہیں دی۔ دوبارہ کوشش کریں۔',
          notSupported: 'اس براؤزر میں آواز کی شناخت دستیاب نہیں ہے۔',
          captureFailed: 'آواز ریکارڈ نہیں ہو سکی',
          micInitFailed: 'مائیکروفون شروع نہیں ہو سکا۔',
          askingAi: 'AI سے پوچھا جا رہا ہے…',
          examples: [
            'سورہ یٰسین',
            'سورہ بقرہ آیت 255',
            'آیت الکرسی',
            'والدین کے بارے میں آیات',
            'بک مارکس کھولیں',
            'تلاوت چلائیں',
          ],
        };
      case 'ps':
        return {
          title: 'غږیزه پلټنه',
          subtitle: 'د غږ یا متن له لارې په قرآن کې پلټنه وکړئ',
          close: 'تړل',
          language: 'ژبه',
          listening: 'غوږ نیسي',
          searching: 'پلټنه کوي',
          ready: 'چمتو',
          promptHint: 'سورت، آیت، پاڼه یا موضوع',
          heard: 'واورېدل شو:',
          lowConfidenceHint: 'مهرباني وکړئ لاندې یو اختیار وټاکئ یا بیا وغږېږئ.',
          askAi: 'له هوشیار ځواب وپوښتئ',
          searchQuran: 'په قرآن کې پلټنه',
          retryVoice: 'بیا هڅه',
          cancel: 'لغوه',
          inputPlaceholder: 'سورت، آیت، پاڼه یا موضوع ولټوئ',
          run: 'لټون',
          suggestions: 'وړاندیزونه',
          voiceLabel: 'غږ',
          voiceSearchLabel: 'غږیزه پلټنه',
          voiceCommandTitle: 'غږیزه پلټنه او بولې',
          micBlocked: 'مایکروفون بند دی. تاسو کولی شئ په لیکلو پلټنه وکړئ.',
          noSpeech: 'غږ ونه موندل شو. مهرباني وکړئ بیا هڅه وکړئ.',
          notSupported: 'په دې براوزر کې د غږ پېژندنه شتون نلري.',
          captureFailed: 'غږ ثبت نشو',
          micInitFailed: 'مایکروفون پیل نشو.',
          askingAi: 'له هوشیار ځواب پوښتل کېږي…',
          examples: [
            'سورت یاسین',
            'سورت بقره آیت 255',
            'آیت الکرسي',
            'د مور او پلار په اړه آیتونه',
            'نښه شوي پرانیزئ',
            'تلاوت وغږوئ',
          ],
        };
      default:
        return {
          title: 'Voice Search',
          subtitle: 'Search the Quran by voice or text',
          close: 'Close',
          language: 'Language',
          listening: 'Listening',
          searching: 'Searching',
          ready: 'Ready',
          promptHint: 'Surah, ayah, page, or topic',
          heard: 'I heard:',
          lowConfidenceHint: 'Please choose an action below or retry speaking.',
          askAi: 'Ask AI',
          searchQuran: 'Search Quran',
          retryVoice: 'Retry Voice',
          cancel: 'Cancel',
          inputPlaceholder: 'Search Surah, ayah, page, or topic',
          run: 'Run',
          suggestions: 'Suggestions',
          voiceLabel: 'Voice',
          voiceSearchLabel: 'Voice Search',
          voiceCommandTitle: 'Voice Search & Commands',
          micBlocked: 'Microphone access is blocked. You can continue with typed search.',
          noSpeech: 'No speech was detected. Please try again.',
          notSupported: 'Voice recognition is not supported in this browser.',
          captureFailed: 'Could not capture speech',
          micInitFailed: 'Could not initialize microphone.',
          askingAi: 'Asking AI…',
          examples: [
            'Surah Yaseen',
            'Surah Baqarah ayah 255',
            'Ayatul Kursi',
            'Verses about parents',
            'Open bookmarks',
            'Show Urdu translation',
            'Play audio',
          ],
        };
    }
  })();

  const subscribe = (() => {
    switch (c) {
      case 'fa':
        return {
          slideInAria: 'عضویت ایمیلی آیه روزانه',
          badge: 'تأمل قرآنی روزانه',
          dismiss: 'بستن',
          heading: 'هر روز یک آیه و تأمل قرآنی دریافت کنید',
          body: 'با ۱ دقیقه در روز، عادت آرام و پیوسته تلاوت قرآن بسازید.',
          emailAria: 'نشانی ایمیل برای آیه روزانه',
          defaultError: 'عضویت انجام نشد. لطفاً ایمیل خود را بررسی کنید.',
          defaultSuccess: 'عضویت با موفقیت انجام شد! صندوق ایمیل خود را بررسی کنید.',
          networkError: 'خطای شبکه رخ داد. لطفاً دوباره تلاش کنید.',
        };
      case 'ur':
        return {
          slideInAria: 'روزانہ آیت ای میل سبسکرپشن',
          badge: 'روزانہ قرآنی تدبر',
          dismiss: 'بند کریں',
          heading: 'ای میل پر روزانہ ایک آیت اور مختصر تدبر حاصل کریں',
          body: 'روزانہ صرف 1 منٹ میں قرآن سے جڑے رہنے کی پرسکون عادت بنائیں۔',
          emailAria: 'روزانہ آیت کے لیے ای میل ایڈریس',
          defaultError: 'سبسکرپشن مکمل نہیں ہو سکی۔ براہِ کرم اپنا ای میل چیک کریں۔',
          defaultSuccess: 'کامیابی سے سبسکرائب ہو گیا! تصدیق کے لیے اپنا ان باکس دیکھیں۔',
          networkError: 'نیٹ ورک کی خرابی۔ براہِ کرم دوبارہ کوشش کریں۔',
        };
      case 'ps':
        return {
          slideInAria: 'د ورځني آیت برېښنالیک ګډون',
          badge: 'ورځنی قرآني تدبر',
          dismiss: 'تړل',
          heading: 'هره ورځ په برېښنالیک کې یو آیت او تدبر ترلاسه کړئ',
          body: 'په ورځ کې یوازې په ۱ دقیقه کې د قرآن لوستلو ارام عادت جوړ کړئ.',
          emailAria: 'د ورځني آیت لپاره برېښنالیک پته',
          defaultError: 'ګډون ونشو. مهرباني وکړئ خپل برېښنالیک وګورئ.',
          defaultSuccess: 'ګډون وشو! د تایید لپاره خپل انباکس وګورئ.',
          networkError: 'د شبکې ستونزه. مهرباني وکړئ بیا هڅه وکړئ.',
        };
      default:
        return {
          slideInAria: 'Daily ayah email signup',
          badge: 'Daily Quran Reflection',
          dismiss: 'Dismiss',
          heading: 'Get a daily ayah + reflection by email',
          body: 'Build a calm daily Quran habit in 1 minute a day.',
          emailAria: 'Email address for daily ayah',
          defaultError: 'Could not subscribe. Please check your email.',
          defaultSuccess: 'Subscribed! Check your inbox to confirm.',
          networkError: 'Network error. Please try again.',
        };
    }
  })();

  const common = (() => {
    switch (c) {
      case 'fa':
        return {
          close: 'بستن',
          backToTop: 'بازگشت به بالا',
          dismissCampaign: 'بستن اعلان',
          enterValidEmail: 'لطفاً یک نشانی ایمیل معتبر وارد کنید.',
          pagination: 'صفحه‌بندی',
          readingProgress: 'پیشرفت خواندن',
          footerNav: 'پیوندهای پاورقی',
          footerLanguages: 'زبان‌های ترجمه قرآن',
          notFoundTitle: 'صفحه پیدا نشد',
          notFoundBody: 'این صفحه وجود ندارد. شاید دنبال خواندن یک سوره یا جستجوی عبارتی بوده‌اید.',
          home: 'خانه',
          allSurahs: 'همه سوره‌ها',
          search: 'جستجو',
          errorBadge: 'خطایی رخ داد',
          errorTitle: 'بارگذاری این صفحه ممکن نشد',
          errorBody: 'خطای غیرمنتظره‌ای هنگام نمایش این صفحه رخ داد. می‌توانید دوباره تلاش کنید یا به فهرست سوره‌ها بروید.',
          tryAgain: 'تلاش مجدد',
        };
      case 'ur':
        return {
          close: 'بند کریں',
          backToTop: 'اوپر جائیں',
          dismissCampaign: 'اعلان بند کریں',
          enterValidEmail: 'براہِ کرم درست ای میل ایڈریس درج کریں۔',
          pagination: 'صفحہ بندی',
          readingProgress: 'تلاوت کی پیشرفت',
          footerNav: 'فوٹر نیویگیشن',
          footerLanguages: 'قرآنی تراجم کی زبانیں',
          notFoundTitle: 'صفحہ نہیں ملا',
          notFoundBody: 'یہ صفحہ موجود نہیں ہے۔ شاید آپ کوئی سورت پڑھنا یا تلاش کرنا چاہتے تھے۔',
          home: 'ہوم',
          allSurahs: 'تمام سورتیں',
          search: 'تلاش کریں',
          errorBadge: 'کچھ غلط ہو گیا',
          errorTitle: 'یہ صفحہ لوڈ نہیں ہو سکا',
          errorBody: 'یہ صفحہ دکھاتے وقت غیر متوقع خرابی پیش آگئی۔ آپ دوبارہ کوشش کر سکتے ہیں یا سورتوں کی فہرست دیکھ سکتے ہیں۔',
          tryAgain: 'دوبارہ کوشش کریں',
        };
      case 'ps':
        return {
          close: 'تړل',
          backToTop: 'پورته تلل',
          dismissCampaign: 'خبرتیا بندول',
          enterValidEmail: 'مهرباني وکړئ سم برېښنالیک پته ولیکئ.',
          pagination: 'د پاڼو شمېر',
          readingProgress: 'د لوستلو پرمختګ',
          footerNav: 'د پای لارښود',
          footerLanguages: 'د قرآن د ژباړې ژبې',
          notFoundTitle: 'پاڼه ونه موندل شوه',
          notFoundBody: 'دا پاڼه شتون نلري. ممکن تاسو د کوم سورت لوستل یا پلټنه غواړئ.',
          home: 'کور',
          allSurahs: 'ټول سورتونه',
          search: 'پلټنه',
          errorBadge: 'یوه ستونزه رامنځته شوه',
          errorTitle: 'دا پاڼه پورته نه شوه',
          errorBody: 'د دې پاڼې پرانستلو پر مهال ناڅاپي تېروتنه وشوه. تاسو کولی شئ بیا هڅه وکړئ یا سورتونه وګورئ.',
          tryAgain: 'بیا هڅه وکړئ',
        };
      default:
        return {
          close: 'Close',
          backToTop: 'Back to top',
          dismissCampaign: 'Dismiss campaign',
          enterValidEmail: 'Enter a valid email address.',
          pagination: 'Pagination',
          readingProgress: 'Reading progress',
          footerNav: 'Footer navigation',
          footerLanguages: 'Quran translation languages',
          notFoundTitle: 'Page not found',
          notFoundBody: 'This page does not exist. Perhaps you were looking to read a chapter or search a phrase.',
          home: 'Home',
          allSurahs: 'All Surahs',
          search: 'Search',
          errorBadge: 'Something went wrong',
          errorTitle: 'Unable to load this page',
          errorBody: 'An unexpected error occurred while displaying this page. You can try again or browse all chapters.',
          tryAgain: 'Try again',
        };
    }
  })();

  return {
    header,
    navDrawer,
    searchDrawer,
    breadcrumbs,
    audioBar,
    askAi,
    voiceSearch,
    subscribe,
    common,
  };
}
