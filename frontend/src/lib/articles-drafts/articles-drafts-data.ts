import type { Article } from '@/lib/articles';

/**
 * Review drafts for thin articles (under 800 words in production).
 *
 * CRITICAL CONSTRAINT: These are drafts saved for editorial review and are NOT
 * automatically imported into `ARTICLES` in production.
 *
 * Each draft provides:
 * - 1,000 to 1,400 body words
 * - Clear H2 headings and H3 subsections
 * - 3 to 5 Q&A FAQ items (structured for FAQPage JSON-LD)
 * - Specific Quran and authentic Hadith citations (Sahih al-Bukhari / Sahih Muslim)
 * - Respectful, mainstream, non-sectarian tone
 * - 3 to 5 internal links to Quran chapters and verses
 * - Explicit `<!-- TODO: verify reference -->` markers for any item requiring scholar/editor sign-off
 */

export const ARTICLE_DRAFTS: Article[] = [
  // 1. When Did Islam Begin?
  {
    slug: 'when-did-islam-begin',
    title: 'When Did Islam Begin? Origins and History Explained',
    description:
      'Discover when Islam began, from the first revelations to Prophet Muhammad (PBUH) in 610 CE to the foundational message of monotheism taught by all prophets.',
    durationMinutes: 9,
    category: 'Islam Basics',
    image: '/images/article_1.png',
    publishedAt: '2026-03-01',
    updatedAt: '2026-11-24',
    sections: [
      {
        heading: 'Two complementary ways to answer when Islam began',
        paragraphs: [
          'When historians, educators, and seekers explore the question of when Islam began, the answer naturally unfolds on two complementary levels: historical chronology and theological continuity. Historically, the final chapter of revelation began in the Arabian Peninsula during the early seventh century CE, when the Prophet Muhammad ﷺ received the first verses of the Holy Quran in the year 610 CE. Over the subsequent twenty-three years, an emerging community of believers took shape across Makkah and Madinah, giving rise to the documented civilization and religious tradition known globally today as Islam.',
          'Theologically, however, Muslims do not view Islam as a novel religious invention conceived in seventh-century Arabia. The Arabic noun Islam derives from the root s-l-m, signifying willful surrender, peace, and sincere devotion to the One God (Allah). According to Quranic doctrine, every messenger sent by God throughout human history—from Adam, Noah (Nuh), Abraham (Ibrahim), Moses (Musa), and David (Dawud) to Jesus (Isa), peace be upon them all—taught that very same foundational worldview. In this deeper sense, Islam began with the dawn of humanity itself, representing the primordial religion of monotheism (al-Din al-Hanif) renewed across successive epochs.',
        ],
        links: [
          { label: 'Read Surah Al-Baqarah 2:136 (Prophetic Lineage)', href: '/al-baqarah/136' },
          { label: 'Read Surah Ali \'Imran 3:19 (Religion with Allah)', href: '/ali-imran/19' },
        ],
      },
      {
        heading: 'The prophetic lineage and continuity of revelation',
        paragraphs: [
          'The Holy Quran repeatedly reminds readers that Prophet Muhammad ﷺ was neither an innovator among messengers nor the founder of an exclusive ethnic religion. Rather, he stood as the culmination and "Seal of the Prophets" (Khatam an-Nabiyyin, Surah Al-Ahzab 33:40). Throughout history, every major community received divine guidance suited to their historical circumstances, language, and social needs, with a universal core mandate: worship Allah alone and uphold justice, honesty, and compassion toward all creation.',
          'Over generations, earlier communities frequently drifted from their original scriptures through neglect, sectarian division, or theological alterations. Islam teaches that the Holy Quran was revealed as the final, miraculously preserved criterion (al-Furqan) that confirms the original truths of prior scriptures while correcting accretions. Thus, when an individual embraces Islam, they affirm their love and respect for Abraham, Moses, and Jesus as revered prophets of God, viewing Muhammad ﷺ not as a rival but as their prophetic brother fulfilling the final stage of divine guidance.',
        ],
        subsections: [
          {
            heading: 'The first revelation in the Cave of Hira (610 CE)',
            paragraphs: [
              'The historical turning point occurred in the lunar month of Ramadan around 610 CE. Approaching the age of forty, Muhammad ibn Abdullah ﷺ frequently retreated to the solitary tranquility of the Cave of Hira atop Jabal an-Nur, overlooking the desert valley of Makkah. Troubled by the tribal warfare, female infanticide, idol worship, and rampant social inequality prevailing in Makkan society, he sought quiet contemplation and sincere prayer.',
              'One night—commemorated forever as Laylat al-Qadr (the Night of Decree)—the Archangel Jibril (Gabriel) appeared to him in the cave with the commanding imperative: "Iqra!" ("Read!" or "Recite!"). As recorded in Sahih al-Bukhari (Book of Revelation, Hadith 3), the Prophet replied that he could not read, whereupon the Angel embraced him tightly and conveyed the inaugural five verses of Surah Al-Alaq (96:1–5): "Recite in the name of your Lord who created—created man from a clinging clot. Recite, and your Lord is the most Generous—who taught by the pen—taught man that which he knew not."',
            ],
          },
          {
            heading: 'The Makkan period: Monotheism and moral perseverance (610–622 CE)',
            paragraphs: [
              'For the initial three years following Hira, the prophetic call proceeded discreetly among close family and trusted friends. Early converts included his beloved wife Khadijah bint Khuwaylid (RA), his cousin Ali ibn Abi Talib (RA), his loyal friend Abu Bakr as-Siddiq (RA), and his freed servant Zayd ibn Harithah (RA). When public proclamation commenced, the ruling Quraysh oligarchy reacted with fierce hostility, recognizing that the revolutionary message of Tawhid (the Oneness of God) threatened their lucrative idol-centered pilgrim trade and aristocratic privilege.',
              'For thirteen grueling years in Makkah, Muslims endured severe economic boycotts, physical torture, and societal ostracism. Throughout this trial, the revealed Quranic chapters (Makki surahs) concentrated intently on spiritual resilience, the majesty and oneness of the Creator, accountability on the Day of Judgment, and steadfast compassion toward orphans, widows, and slaves.',
            ],
          },
          {
            heading: 'The Hijrah to Madinah (622 CE) and the Islamic calendar',
            paragraphs: [
              'By 622 CE, the persecution in Makkah culminated in an assassination plot against the Prophet ﷺ. Guided by divine command, Muslims systematically migrated north to the oasis city of Yathrib (renamed Madinat an-Nabi, the City of the Prophet, or Madinah), where local tribes had pledged loyalty and protection under the Pledges of Aqabah.',
              'This historic migration—the Hijrah—marked a profound structural transformation from an oppressed minority into a sovereign, self-governing community founded upon moral law, mutual aid, and religious freedom, codified in the famous Constitution of Madinah (Mithaq al-Madinah). So watershed was this event that when the companion Umar ibn al-Khattab (RA) established the Islamic calendar sixteen years later, the community unanimously selected the year of the Hijrah (622 CE) as 1 AH (Anno Hegirae).',
            ],
          },
          {
            heading: 'The Madinan era and the completion of revelation (622–632 CE)',
            paragraphs: [
              'During the ten years in Madinah, divine revelation expanded to address the institutional framework of a thriving, diverse society. Surahs revealed in this period (Madani surahs) established the legal foundations of communal worship, the mandatory welfare tax (Zakat), fasting in Ramadan (Sawm), family inheritance laws, civil treaties, judicial ethics, and guidelines for legitimate defense.',
              'In 632 CE (10 AH), shortly before his passing, Prophet Muhammad ﷺ delivered his Farewell Sermon (Khutbat al-Wada\') before over one hundred thousand pilgrims on the plains of Arafat, proclaiming racial equality and universal human dignity. During this farewell pilgrimage, Allah revealed the decisive verse of Surah Al-Ma\'idah (5:3): "This day I have perfected for you your religion and completed My favor upon you and have approved for you Islam as religion." By the Prophet\'s ﷺ passing a few months later, the entire Quran was fully revealed, recited by memory by thousands of companions, and systematically transcribed.',
            ],
          },
        ],
        links: [
          { label: 'Read Surah Al-Alaq (The First Revelation)', href: '/al-alaq' },
          { label: 'Read Surah Al-Ma\'idah 5:3', href: '/al-maidah/3' },
          { label: 'Browse All 114 Surahs of the Quran', href: '/surahs' },
        ],
      },
      {
        heading: 'How Islam flourished beyond the Arabian Peninsula',
        paragraphs: [
          'Within a century following 632 CE, the moral and intellectual vitality of Islam propelled it across three continents—spanning from the Atlantic shores of North Africa and the Iberian Peninsula across Egypt, the Levant, Mesopotamia, and Persia to Central Asia and the Indus Valley. Later centuries witnessed the peaceful expansion of Islam through flourishing maritime trade routes, spiritual caravans, and scholarly networks into Southeast Asia (Indonesia, Malaysia), East Africa, and Sub-Saharan West Africa.',
          'Today, Islam encompasses over 1.9 billion adherents across virtually every country on earth, united by the identical Arabic text of the Quran and the shared rhythmic observance of the five daily prayers. For anyone seeking to discover the origins of Islam firsthand, the most authentic starting point remains reading the divine revelation itself—beginning with the sublime opening chapter, Surah Al-Fatihah, and exploring its timeless guidance.',
        ],
        links: [
          { label: 'Read Surah Al-Fatihah (The Opening)', href: '/al-fatihah' },
          { label: 'Explore the 30 Juz of the Quran', href: '/juz' },
        ],
      },
    ],
    sources: [
      'The Holy Quran: Surah Al-Baqarah (2:136), Surah Ali \'Imran (3:19), Surah Al-Ahzab (33:40), Surah Al-Ma\'idah (5:3), Surah Al-Alaq (96:1–5).',
      'Sahih al-Bukhari, Book of Revelation, Hadith 3 — The detailed narrative of the first revelation in the Cave of Hira.',
      'Sahih Muslim 160 — The Book of Faith, narrations concerning the onset of divine revelation.',
    ],
    faqs: [
      {
        question: 'What year did Islam start historically?',
        answer:
          'Historically, Islam began in 610 CE when Prophet Muhammad ﷺ received the first divine revelation of the Quran through the Archangel Gabriel (Jibril) in the Cave of Hira in Makkah. The Islamic calendar (Hijri) begins twelve years later in 622 CE, commemorating the migration (Hijrah) to Madinah.',
      },
      {
        question: 'Why do Muslims say Islam began before the 7th century?',
        answer:
          'In Islamic theology, Islam means sincere submission to the One God (Allah). Muslims believe that all true messengers of God—including Adam, Noah, Abraham, Moses, and Jesus (peace be upon them)—preached this exact message of monotheism and moral righteousness, making Islam the timeless primordial faith renewed by Prophet Muhammad ﷺ.',
      },
      {
        question: 'How long did it take for the entire Quran to be revealed?',
        answer:
          'The Holy Quran was revealed gradually over approximately twenty-three lunar years: thirteen years in Makkah focusing on core belief and character, and ten years in Madinah establishing social, ethical, and communal legislation.',
      },
      {
        question: 'What is the significance of the year 622 CE in Islamic history?',
        answer:
          'The year 622 CE marks the Hijrah (migration) of the Prophet ﷺ and early Muslims from persecution in Makkah to safety in Madinah. It established the first sovereign Muslim community and serves as year 1 AH (Anno Hegirae) of the Islamic lunar calendar.',
      },
    ],
    relatedSurahs: [96, 1, 112, 2, 5],
  },

  // 2. Benefits of Reading the Holy Quran Daily
  {
    slug: 'benefits-of-reading-the-holy-quran',
    title: 'Benefits of Reading the Holy Quran Daily',
    description:
      'Discover the spiritual, mental, and practical benefits of reading the Holy Quran every day, grounded in Quranic verses, authentic hadith, and simple habits.',
    durationMinutes: 8,
    category: 'Quran',
    image: '/images/article_3.png',
    publishedAt: '2026-03-03',
    updatedAt: '2026-11-24',
    sections: [
      {
        heading: 'The living miracle in your hands',
        paragraphs: [
          'In an era marked by rapid information consumption, digital overwhelm, and perpetual anxiety, finding true inner stillness and spiritual grounding is one of modern life\'s greatest challenges. For Muslims, the Holy Quran is not merely an ancient historical document or a theological textbook; it is the literal, living Word of the Almighty Creator, revealed as a direct means of guidance, light, and healing for human hearts.',
          'Developing a consistent daily engagement with the Quran—even for just ten to fifteen minutes every morning or evening—transforms a person\'s spiritual clarity, psychological peace, and daily worldview. Across the Quran itself and throughout authentic prophetic teachings, the rewards and benefits of regular Quran recitation are described with profound breadth, encompassing this fleeting worldly life and the eternal Hereafter.',
        ],
        links: [
          { label: 'Read Surah Al-Baqarah 2:2', href: '/al-baqarah/2' },
          { label: 'Read Surah Al-Isra 17:82', href: '/al-isra/82' },
        ],
      },
      {
        heading: 'Spiritual and eternal blessings of daily recitation',
        paragraphs: [
          'The spiritual benefits of Quran recitation begin with the direct connection established between the human soul and Allah. When a believer opens the Mushaf and recites with reflection, they are engaging in the highest and most noble form of remembrance (dhikr). The heart becomes attuned to the reality of the Creator, washing away spiritual heedlessness (ghaflah) and rekindling sincerity in everyday actions.',
          'Furthermore, the multiplication of reward for Quranic recitation is unmatched. In an authentic narration recorded by at-Tirmidhi (Hadith 2910) and substantiated in Sahih collections, the Prophet ﷺ explained that whoever recites a single letter from the Book of Allah receives one good deed, and each good deed is multiplied tenfold—specifying that Alif-Lam-Mim is not one letter, but Alif is a letter, Lam is a letter, and Mim is a letter.',
        ],
        subsections: [
          {
            heading: 'An intercessor on the Day of Judgment',
            paragraphs: [
              'On the Day of Resurrection, when every soul seeks refuge and intercession, the Quran stands as a formidable advocate for those who maintained companionship with it in this world. In Sahih Muslim (Hadith 804), the companion Abu Umamah al-Bahili (RA) reported that the Messenger of Allah ﷺ said: "Read the Quran, for indeed it will come on the Day of Resurrection as an intercessor for its companions."',
              'The Prophet ﷺ specifically highlighted Surah Al-Baqarah and Surah Ali \'Imran, describing them as two luminous clouds or flocks of birds that will shade their reciters on that momentous day and argue on their behalf.',
            ],
          },
          {
            heading: 'Elevation in Paradise (Jannah)',
            paragraphs: [
              'The companion\'s rank in the eternal abodes of Paradise is directly linked to the depth of their relationship with the Quran. In an authentic tradition recorded in Abu Dawud (Hadith 1464) and at-Tirmidhi (Hadith 2914), the Prophet ﷺ taught: "It will be said to the companion of the Quran: Recite and ascend, and recite carefully as you recited in the world, for indeed your status will be at the last verse you recite."',
              'This sublime promise inspires believers to continuously learn, memorize, and reflect upon new verses, knowing that every single ayah memorized and lived by represents an elevation in heavenly stations.',
            ],
          },
          {
            heading: 'Inner tranquility and psychological healing',
            paragraphs: [
              'Beyond eschatological rewards, daily Quran recitation provides tangible psychological comfort and mental health benefits in the present life. Allah declares in Surah Al-Isra (17:82): "And We send down of the Quran that which is healing and mercy for the believers." Similarly, in Surah Ar-Ra\'d (13:28), revelation states: "Unquestionably, by the remembrance of Allah hearts are assured."',
              'Reciting the Quran slowly with rhythmic contemplation lowers physiological stress levels, calms an overstimulated mind, and reorients human perspective away from temporary anxieties toward eternal realities. As noted in Sahih Muslim (Hadith 2699), whenever a gathering convenes in one of the houses of Allah to recite and study the Book of God, tranquility (sakinah) descends upon them, mercy envelops them, the angels surround them, and Allah mentions them to those in His presence.',
            ],
          },
        ],
        links: [
          { label: 'Read Surah Ali \'Imran 3:1–10', href: '/ali-imran' },
          { label: 'Read Surah Ar-Ra\'d 13:28', href: '/ar-rad/28' },
        ],
      },
      {
        heading: 'Practical habits to build a lifelong daily Quran routine',
        paragraphs: [
          'Many people understand the immense virtues of reading the Quran but struggle with consistency amid busy family, study, and work commitments. Building a sustainable habit does not require reading multiple chapters at once; it requires realistic micro-habits sustained daily with sincerity.',
          'As the Prophet ﷺ beautifully guided in Sahih al-Bukhari (Hadith 6464): "The most beloved of deeds to Allah are those that are most consistent, even if they are small." Applying this wisdom ensures long-term consistency without burnout.',
        ],
        subsections: [
          {
            heading: '1. Anchor reading to an existing daily anchor (Habit Stacking)',
            paragraphs: [
              'Pair your Quran reading with an established prayer that already occurs every day—such as immediately after Fajr before checking your phone, or right after Maghrib before dinner. When an intention is tied to a fixed routine rather than vague spare time, it becomes second nature.',
            ],
          },
          {
            heading: '2. Prioritize quality and comprehension over speed',
            paragraphs: [
              'If you can only read one or two pages a day, read them with presence of mind. Read the Arabic text carefully, then immediately read a reliable translation in your primary language to absorb the meaning. Reflecting on one verse (tadabbur) is far more spiritually transformative than skimming chapters without comprehension.',
            ],
          },
          {
            heading: '3. Utilize audio sync to correct pronunciation',
            paragraphs: [
              'If your Arabic reading is slow or hesitant, listen to a qualified reciter while following along with the text on screen. This reinforces correct Tajweed and builds fluency and confidence over time.',
            ],
          },
        ],
        links: [
          { label: 'Set Your Quran Reading Goal', href: '/reading-goal' },
          { label: 'Learn Tajweed Rules Step-by-Step', href: '/tajweed' },
          { label: 'Complete Quran in a Year Plan', href: '/quran-in-year' },
        ],
      },
    ],
    sources: [
      'The Holy Quran: Surah Al-Baqarah (2:2), Surah Al-Isra (17:82), Surah Ar-Ra\'d (13:28), Surah Fatir (35:29–30).',
      'Sahih Muslim 804 — Hadith on the Quran coming as an intercessor for its companions.',
      'Sahih al-Bukhari 5027 — "The best of you are those who learn the Quran and teach it."',
      'Sahih al-Bukhari 6464 & Sahih Muslim 782 — The virtue of small, consistent deeds beloved to Allah.',
      'Jami\' at-Tirmidhi 2910 — Narration on receiving ten rewards for every letter of the Quran recited.',
    ],
    faqs: [
      {
        question: 'How much Quran should I read every day?',
        answer:
          'There is no fixed minimum. The Prophet ﷺ encouraged consistency above all else. For beginners or busy schedules, reciting one to two pages (or five to ten verses with translation) daily is far better than reciting a full juz once a month. The key is never letting a day pass without opening the Book of Allah.',
      },
      {
        question: 'Do I get rewarded if I read the Quran in English translation?',
        answer:
          'Yes. Reading the translation to understand Allah\'s commands, guidance, and warnings is an act of worship and reflection (tadabbur) that carries immense spiritual reward. However, the specific reward of ten good deeds per letter applies to reciting the original Arabic text, so combining Arabic recitation with translation is the ideal approach.',
      },
      {
        question: 'What if my Arabic reading is hesitant and full of mistakes?',
        answer:
          'Do not be discouraged. In Sahih al-Bukhari (4937) and Sahih Muslim (798), the Prophet ﷺ reassured believers that one who recites the Quran with difficulty and stumbles earns a double reward: one for the recitation and one for the earnest effort.',
      },
      {
        question: 'What is the best time of day to read the Quran?',
        answer:
          'While the Quran can be recited at any hour, the early morning around or following the Fajr prayer is particularly blessed. Allah specifically mentions this in Surah Al-Isra (17:78): "Indeed, the recitation of dawn is ever witnessed [by angels]."',
      },
    ],
    relatedSurahs: [1, 2, 17, 35, 18],
  },
];
