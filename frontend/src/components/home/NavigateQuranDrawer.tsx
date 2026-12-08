'use client';
import { localizeHref } from '@/lib/i18n/localize-href';
import { fmt } from '@/lib/i18n/format';
import { useAppLocale, useUi } from '@/components/i18n/LocaleProvider';

import { useEffect, useMemo, useState } from 'react';
import Link from '@/components/i18n/LocaleLink';
import { useRouter } from 'next/navigation';
import { ChevronUp, Search, X } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { quranApi, type Surah } from '@/lib/api';
import { SURAH_ARABIC, SURAH_MEANINGS, getSurahPath } from '@/lib/surah-meta';
import { SURAH_PAGE_SIZE } from '@/lib/surah-pagination';
import { cn } from '@/lib/utils';

type NavTab = 'surah' | 'verse' | 'juz' | 'page';

const TABS: { id: NavTab; label: string }[] = [
  { id: 'surah', label: 'Surah' },
  { id: 'verse', label: 'Verse' },
  { id: 'juz', label: 'Juz' },
  { id: 'page', label: 'Page' },
];

const JUZ_START = [
  1, 2, 2, 3, 4, 4, 5, 6, 7, 8, 9, 11, 12, 15, 17, 18, 21, 23, 25, 27, 29, 33, 36, 39, 41, 46, 51, 58, 67, 78,
];

const COMMON_NAMES: Record<number, string> = {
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
  29: "Al-'Ankabut",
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
  80: "'Abasa",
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

const FALLBACK_SURAHS: Surah[] = Array.from({ length: 114 }, (_, i) => {
  const number = i + 1;
  return {
    id: number,
    number,
    nameArabic: SURAH_ARABIC[number] || '',
    nameSimple: COMMON_NAMES[number] || `Surah ${number}`,
    nameComplex: null,
    revelationPlace: 'makkah',
    revelationOrder: null,
    numberOfAyahs: 1,
  };
});

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Highlight the currently open surah when known. */
  currentSurahNumber?: number;
  currentSurahName?: string;
}

export function NavigateQuranDrawer({
  open,
  onOpenChange,
  currentSurahNumber,
  currentSurahName,
}: Props) {
  const router = useRouter();
  const ui = useUi();
  const misc = ui.misc;
  const locale = useAppLocale();
  const [tab, setTab] = useState<NavTab>('surah');
  const [filter, setFilter] = useState('');
  const [surahs, setSurahs] = useState<Surah[]>(FALLBACK_SURAHS);
  const [verseInput, setVerseInput] = useState('');

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    quranApi
      .surahs()
      .then((data) => {
        if (!cancelled && Array.isArray(data) && data.length) setSurahs(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      setFilter('');
      setVerseInput('');
      setTab('surah');
    }
  }, [open]);

  const titleSurah =
    (currentSurahNumber
      ? surahs.find((s) => s.number === currentSurahNumber) ||
        FALLBACK_SURAHS.find((s) => s.number === currentSurahNumber)
      : null) ?? null;

  const heading = titleSurah
    ? `${titleSurah.number}. ${currentSurahName || titleSurah.nameSimple}`
    : misc.navigateQuran;

  const filteredSurahs = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter((s) => {
      const meaning = (SURAH_MEANINGS[s.number] || '').toLowerCase();
      return (
        String(s.number).includes(q) ||
        s.nameSimple.toLowerCase().includes(q) ||
        s.nameArabic.includes(filter.trim()) ||
        meaning.includes(q)
      );
    });
  }, [surahs, filter]);

  const filteredJuz = useMemo(() => {
    const q = filter.trim().toLowerCase();
    const all = Array.from({ length: 30 }, (_, i) => i + 1);
    if (!q) return all;
    return all.filter((j) => `juz ${j}`.includes(q) || String(j) === q);
  }, [filter]);

  const filteredPages = useMemo(() => {
    const q = filter.trim();
    if (!q) return Array.from({ length: 40 }, (_, i) => i + 1);
    const n = parseInt(q, 10);
    if (!Number.isNaN(n) && n >= 1 && n <= 604) return [n];
    return Array.from({ length: 604 }, (_, i) => i + 1)
      .filter((p) => String(p).includes(q))
      .slice(0, 40);
  }, [filter]);

  const goVerse = (value?: string) => {
    const raw = (value ?? verseInput).trim().replace(/\s+/g, '');
    const match = raw.match(/^(\d+)[:.:](\d+)$/) || raw.match(/^(\d+)$/);
    if (!match) return;
    const surah = parseInt(match[1], 10);
    const ayah = match[2] ? parseInt(match[2], 10) : 1;
    if (surah < 1 || surah > 114) return;
    onOpenChange(false);
    const page = Math.max(1, Math.ceil(ayah / SURAH_PAGE_SIZE));
    router.push(localizeHref(locale, page > 1 ? `${getSurahPath(surah)}?page=${page}` : getSurahPath(surah)));
  };

  const placeholder =
    tab === 'surah'
      ? misc.searchSurah
      : tab === 'juz'
        ? misc.searchJuz
        : tab === 'page'
          ? misc.searchPage
          : misc.versePlaceholder;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className="flex w-full max-w-[400px] flex-col gap-0 border-r border-line bg-surface p-0 text-ink [&>button]:hidden sm:max-w-[420px]"
      >
        <div className="px-5 pb-2 pt-5">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="flex w-full items-center gap-2 text-left"
          >
            <SheetTitle className="text-xl font-semibold tracking-tight text-ink">
              {heading}
            </SheetTitle>
            <ChevronUp className="h-5 w-5 text-ink-muted" />
          </button>
        </div>

        <div className="px-5 pb-4">
          <div className="flex items-center gap-2 rounded-full bg-surface-3 p-1">
            <div className="grid min-w-0 flex-1 grid-cols-4">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTab(t.id);
                    setFilter('');
                  }}
                  className={cn(
                    'rounded-full px-2 py-2 text-sm font-medium transition',
                    tab === t.id
                      ? 'bg-surface text-ink shadow-sm'
                      : 'text-ink-muted hover:text-ink'
                  )}
                >
                  {misc.navTabs[t.id]}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-muted transition hover:bg-surface hover:text-ink"
              aria-label={ui.common.close}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="px-5 pb-3">
          <p className="mb-3 text-sm italic text-ink-faint">
            Tip: try navigating with{' '}
            <kbd className="not-italic rounded-md border border-line bg-surface-2 px-1.5 py-0.5 font-sans text-xs text-ink-3">
              ⌘ K
            </kbd>
          </p>
          {tab === 'verse' ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                goVerse();
              }}
            >
              <div className="flex items-center gap-2 rounded-full bg-surface-3 px-4 py-3">
                <Search className="h-4 w-4 shrink-0 text-ink-faint" />
                <input
                  value={verseInput}
                  onChange={(e) => setVerseInput(e.target.value)}
                  placeholder={placeholder}
                  className="w-full bg-transparent text-base text-ink placeholder:text-ink-faint outline-none"
                  autoFocus
                />
              </div>
            </form>
          ) : (
            <div className="flex items-center gap-2 rounded-full bg-surface-3 px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-ink-faint" />
              <input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder={placeholder}
                className="w-full bg-transparent text-base text-ink placeholder:text-ink-faint outline-none"
                autoFocus
              />
            </div>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-8 [scrollbar-color:#d1d5db_transparent] [scrollbar-width:thin]">
          {tab === 'surah' &&
            filteredSurahs.map((s) => {
              const active = s.number === currentSurahNumber;
              return (
                <Link
                  key={s.number}
                  href={getSurahPath(s.number)}
                  onClick={() => onOpenChange(false)}
                  className={cn(
                    'flex items-center gap-4 rounded-full px-4 py-3 text-[15px] transition',
                    active ? 'bg-surface-3 font-medium text-ink' : 'text-ink hover:bg-surface-2'
                  )}
                >
                  <span className="w-7 shrink-0 tabular-nums text-ink-muted">{s.number}</span>
                  <span className="min-w-0 flex-1 truncate">{s.nameSimple}</span>
                </Link>
              );
            })}

          {tab === 'juz' &&
            filteredJuz.map((j) => {
              const start = JUZ_START[j - 1];
              const startName =
                surahs.find((s) => s.number === start)?.nameSimple || COMMON_NAMES[start];
              return (
                <Link
                  key={j}
                  href={`/juz/${j}`}
                  onClick={() => onOpenChange(false)}
                  className="flex items-center gap-4 rounded-full px-4 py-3 text-[15px] text-ink transition hover:bg-surface-3"
                >
                  <span className="w-7 shrink-0 tabular-nums text-ink-muted">{j}</span>
                  <span className="min-w-0 flex-1 truncate">{fmt(ui.common.juzN, { n: j })}</span>
                  <span className="truncate text-sm text-ink-faint">{startName}</span>
                </Link>
              );
            })}

          {tab === 'page' &&
            filteredPages.map((p) => (
              <Link
                key={p}
                href={`/juz/${Math.min(30, Math.max(1, Math.ceil((p / 604) * 30)))}`}
                onClick={() => onOpenChange(false)}
                className="flex items-center gap-4 rounded-full px-4 py-3 text-[15px] text-ink transition hover:bg-surface-3"
              >
                <span className="w-10 shrink-0 tabular-nums text-ink-muted">{p}</span>
                <span>{fmt(misc.pageN, { n: p })}</span>
              </Link>
            ))}

          {tab === 'verse' && (
            <div className="px-3 py-2 text-sm text-ink-muted">
              <p>
                {misc.verseHint.split(/\[([^\]]+)\]/).map((part, i) =>
                  i % 2 === 1 ? (
                    <span key={i} className="font-medium text-ink-2">
                      {part}
                    </span>
                  ) : (
                    part
                  ),
                )}
              </p>
              <div className="mt-3 space-y-1">
                {[
                  ['1:1', 'Al-Fatihah'],
                  ['2:255', 'Ayat al-Kursi'],
                  ['36:1', 'Ya-Sin'],
                  ['67:1', 'Al-Mulk'],
                ].map(([ref, label]) => (
                  <button
                    key={ref}
                    type="button"
                    onClick={() => goVerse(ref)}
                    className="flex w-full items-center justify-between rounded-full px-4 py-3 text-left transition hover:bg-surface-3"
                  >
                    <span className="font-medium text-ink">{ref}</span>
                    <span className="text-ink-muted">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === 'surah' && filteredSurahs.length === 0 && (
            <p className="px-3 py-8 text-center text-sm text-ink-faint">{misc.noSurahsFound}</p>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
