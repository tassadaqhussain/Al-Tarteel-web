# QuranPilot — Quran Content Integrity & Scholarly Review Report

**Priority Level:** Critical  
**Scope:** Script accuracy, Ayah of the Day synchronization, translation licensing, and AI boundaries.

---

## 1. Holy Quran Content Accuracy Commitment

In accordance with Islamic scholarly ethics, the preservation and accurate transmission of the Holy Quran is the highest priority of QuranPilot. We maintain a zero-tolerance policy for text distortion, inaccurate diacritics, or misattributed translations.

---

## 2. Investigation: Ayah of the Day Mismatch

### 2.1. The Observed Bug
During production audits, users occasionally observed that the homepage "Ayah of the Day" card displayed:
- Reference label: `Al-Baqarah 2:286`
- Displayed Arabic text: `اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ...` (Ayatul Kursi, 2:255)
- Displayed English translation: `Allah - there is no deity except Him, the Ever-Living...` (2:255)

### 2.2. Root Cause Analysis
1. In `frontend/src/lib/daily-motivation/curated-ayah.ts`, `CURATED_DAILY_VERSES` rotates through 10 curated daily verses based on the day of the year.
2. In `TodaySection.tsx`, initial client state was configured with `surah: initialRef.surah` (which evaluated to 2:286 on day 4), while the initial fallback text was hardcoded to 2:255.
3. This produced a race condition: before the API responded with the true text for 2:286, the component displayed the label of 2:286 over the hardcoded text of 2:255.

### 2.3. Implemented Fix
- Initial fallback state is now completely self-consistent (surah 2, ayah 255, matching 2:255 text).
- State transitions upon API resolution now atomically update `surah`, `ayah`, `surahName`, `textUthmani`, and `translation` together in a single React state dispatch.
- Added deep link: the "Read in context" button links directly to `getAyahPath(ayah.surah, ayah.ayah)` (`/al-baqarah/255` or `/al-baqarah/286`).

---

## 3. Automated Quran Content Integrity Testing

To prevent regressions, an automated test script (`frontend/scripts/test-content-integrity.cjs`) was implemented and added to `package.json` (`npm run test:content-integrity`):

1. **Surah & Ayah Counts:**
   - Validates that the repository recognizes exactly 114 Surahs.
   - Validates that the sum of verses equals exactly 6,236 Ayahs.
2. **Curated Verses Validation:**
   - Validates that every curated daily verse references a valid Surah (1–114) and Ayah (1–N).
3. **Featured Ayah Ranges Validation:**
   - Validates that all featured Ayah boundaries fall within canonical Surah bounds.
4. **Deterministic Calendar Mapping:**
   - Validates that day-of-year calculations produce valid verses across leap and standard years.

---

## 4. Policy on Artificial Intelligence & Holy Scripture

1. **Strict Prohibition of Synthetic Scripture:**
   Under no circumstances is generative AI permitted to generate, complete, translate, or rewrite Quranic Arabic text or translations.
2. **Canonical Data Only:**
   All Quranic verses and word-by-word data originate strictly from verified digital mushaf databases (King Fahd Complex / Tanzil).
3. **Scholarly Tafsir & Hadith Citations:**
   Religious explanations must cite recognized classical sources (e.g. Tafsir Ibn Kathir, Sahih al-Bukhari, Sahih Muslim) with specific reference identifiers. Unverified rulings are prohibited.
