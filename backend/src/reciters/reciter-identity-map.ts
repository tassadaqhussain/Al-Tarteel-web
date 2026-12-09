/**
 * Reviewed identity mappings between legacy (manually maintained) reciter rows
 * and Quran Foundation resources. Matching is by explicit id only — there is NO
 * fuzzy name merging. A QF reciter with no entry here becomes its own row.
 *
 * Reviewed 2026-12-09 against the live /resources/chapter_reciters and
 * /resources/recitations lists (exact name + style agreement, and the legacy
 * `timingId` values in import-reciters.ts which are QF ayah recitation ids).
 * Add or correct entries here (and re-run a sync) to link more reciters.
 *
 *  - chapterId: `id` from /resources/chapter_reciters (full-surah audio)
 *  - ayahId:    `id` from /resources/recitations (verse-by-verse audio)
 *  - personKey: groups the styles of one person (`qf:<reciter_id>` for QF-known people)
 */
export interface IdentityMapping {
  chapterId?: number;
  ayahId?: number;
  personKey: string;
}

export const LEGACY_IDENTITY_MAP: Record<string, IdentityMapping> = {
  'abdul-basit-murattal': { chapterId: 2, ayahId: 2, personKey: 'qf:1' },
  'abdul-basit-mujawwad': { chapterId: 1, ayahId: 1, personKey: 'qf:1' },
  sudais: { chapterId: 3, ayahId: 3, personKey: 'qf:2' },
  shaatree: { chapterId: 4, ayahId: 4, personKey: 'qf:3' },
  rifai: { chapterId: 5, ayahId: 5, personKey: 'qf:4' },
  husary: { chapterId: 6, ayahId: 6, personKey: 'qf:5' },
  'husary-muallim': { chapterId: 12, ayahId: 12, personKey: 'qf:5' },
  'husary-mujawwad': { personKey: 'qf:5' },
  alafasy: { chapterId: 7, ayahId: 7, personKey: 'qf:6' },
  'minshawi-murattal': { chapterId: 9, ayahId: 9, personKey: 'qf:7' },
  'minshawi-mujawwad': { ayahId: 8, personKey: 'qf:7' },
  shuraim: { chapterId: 10, ayahId: 10, personKey: 'qf:8' },
  tunaiji: { chapterId: 161, personKey: 'qf:11' },
  ghamdi: { chapterId: 13, personKey: 'qf:12' },
  dussary: { chapterId: 174, personKey: 'qf:20' },
  ajamy: { chapterId: 19, personKey: 'qf:22' },
  'ali-jaber': { chapterId: 158, personKey: 'qf:23' },
  muaiqly: { chapterId: 159, personKey: 'qf:25' },
  tablawi: { ayahId: 11, personKey: 'qf:tablawi' },
};

/** chapterId → legacy slug / ayahId → legacy slug lookups. */
export function buildIdentityIndex(map: Record<string, IdentityMapping> = LEGACY_IDENTITY_MAP) {
  const byChapter = new Map<number, string>();
  const byAyah = new Map<number, string>();
  for (const [slug, m] of Object.entries(map)) {
    if (m.chapterId !== undefined) byChapter.set(m.chapterId, slug);
    if (m.ayahId !== undefined) byAyah.set(m.ayahId, slug);
  }
  return { byChapter, byAyah };
}

export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[`'’]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}
