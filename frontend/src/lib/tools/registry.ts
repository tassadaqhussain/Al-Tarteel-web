/**
 * Registry of Islamic tools. Adding a tool = one entry here + its route + its
 * strings in `ui.tools.items`; the /tools page, homepage section and sitemap
 * all read this list.
 */
export const TOOLS = [
  {
    id: 'zakat',
    path: '/tools/zakat-calculator',
    verses: ['2:43', '9:60', '9:103'],
    cover: 0,
  },
  {
    id: 'inheritance',
    path: '/tools/inheritance-calculator',
    verses: ['4:7', '4:11', '4:12', '4:176'],
    cover: 1,
  },
] as const;

export type ToolId = (typeof TOOLS)[number]['id'];

/** Every verse the tools refer to, in reading order. */
export const ALL_TOOL_VERSES: string[] = Array.from(new Set(TOOLS.flatMap((t) => t.verses))).sort((a, b) => {
  const [as, aa] = a.split(':').map(Number);
  const [bs, ba] = b.split(':').map(Number);
  return as - bs || aa - ba;
});

export function parseRef(ref: string): { surah: number; ayah: number } | null {
  const m = /^(\d{1,3}):(\d{1,3})$/.exec(ref);
  if (!m) return null;
  const surah = Number(m[1]);
  const ayah = Number(m[2]);
  return surah >= 1 && surah <= 114 && ayah >= 1 ? { surah, ayah } : null;
}
