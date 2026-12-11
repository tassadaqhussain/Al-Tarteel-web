import { LEARNING_PLANS, type LearningPlan } from '@/lib/learning-plans';

/**
 * Catalogue layer for Learning Plans: categories, cover metadata, listing query
 * and per-plan progress maths. Pure and server-safe. It reads the plan list and
 * never changes it, so plan content, slugs and URLs stay exactly as authored.
 */

// ── Categories ──────────────────────────────────────────────────────────────

export const CATEGORY_IDS = [
  'understanding',
  'surah',
  'memorization',
  'spiritual',
  'faith',
  'character',
  'family',
  'ramadan',
  'children',
] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

/** Topic mapping, by slug. Surah Studies is derived from `surahNumber`. */
const TOPIC_BY_SLUG: Record<string, CategoryId[]> = {
  'divine-names': ['understanding'],
  'recitation-to-transformation': ['understanding'],
  'duas-of-angels': ['understanding'],
  'path-to-paradise': ['spiritual'],
  'why-tests': ['spiritual'],
  tawakkul: ['spiritual'],
  'what-is-ihsan': ['spiritual'],
  'am-i-sincere': ['spiritual'],
  'cultivate-barakah': ['spiritual'],
  'call-to-hajj': ['faith'],
  'islam-of-ibrahim': ['faith'],
  'swt-glory': ['faith'],
  'islamic-manners': ['character'],
  modesty: ['character'],
  'guarding-the-tongue': ['character'],
  'standing-tall': ['character'],
  'family-rights': ['family'],
  'marriage-mercy': ['family'],
  'children-salah': ['family', 'children'],
  'prepare-ramadan': ['ramadan'],
  '30-days-al-mulk': ['memorization'],
  'surahs-of-virtue': ['spiritual'],
};

export function planCategories(plan: LearningPlan): CategoryId[] {
  const out: CategoryId[] = [];
  if ((plan.surahNumber || plan.surahs) && plan.slug !== 'recitation-to-transformation') out.push('surah');
  out.push(...(TOPIC_BY_SLUG[plan.slug] ?? []));
  return out;
}

/** Only categories that contain at least one plan are offered. */
export function availableCategories(plans: readonly LearningPlan[] = LEARNING_PLANS): CategoryId[] {
  const used = new Set(plans.flatMap(planCategories));
  return CATEGORY_IDS.filter((id) => used.has(id));
}

// ── Duration buckets ────────────────────────────────────────────────────────

export const DURATION_BUCKETS = [
  { id: '1-3', min: 1, max: 3 },
  { id: '4-7', min: 4, max: 7 },
  { id: '8-14', min: 8, max: 14 },
  { id: '15-30', min: 15, max: 30 },
  { id: '30+', min: 31, max: Infinity },
] as const;
export type DurationId = (typeof DURATION_BUCKETS)[number]['id'];

export function availableDurations(plans: readonly LearningPlan[] = LEARNING_PLANS) {
  return DURATION_BUCKETS.filter((b) => plans.some((p) => p.days >= b.min && p.days <= b.max));
}

// ── Cover artwork metadata ─────────────────────────────────────────────────

export type CoverTone = 'day' | 'dawn' | 'night' | 'mist';
export type CoverSky = 'none' | 'sun' | 'sunrise' | 'moon' | 'stars' | 'clouds';
export type CoverGround = 'none' | 'floor' | 'dunes' | 'water' | 'garden' | 'rocks';
export type CoverObject = 'none' | 'quran' | 'bookmarks' | 'hourglass' | 'lantern' | 'geometry' | 'unity' | 'shelter' | 'home';

export type CoverRecipe = {
  tone: CoverTone;
  sky: CoverSky;
  ground: CoverGround;
  arch: boolean;
  object: CoverObject;
};

export type PlanCoverMeta = {
  /** Approved photographic / illustrated art, when it exists (none yet). */
  coverUrl?: string;
  mobileCoverUrl?: string;
  alt: string;
  artCategory: string;
  /** CSS object-position for cropped art. */
  focal: string;
  /** Ornamental SVG used until real art is supplied. */
  recipe: CoverRecipe;
};

const r = (tone: CoverTone, sky: CoverSky, ground: CoverGround, arch: boolean, object: CoverObject): CoverRecipe => ({
  tone,
  sky,
  ground,
  arch,
  object,
});

/** Composition per plan, chosen to match each subject. */
const RECIPES: Record<string, CoverRecipe> = {
  'seven-days-al-fatihah': r('day', 'none', 'floor', true, 'quran'),
  'opening-of-the-heart': r('dawn', 'sunrise', 'floor', true, 'none'),
  'surah-al-masad': r('dawn', 'sun', 'dunes', false, 'none'),
  'surah-al-kafirun': r('day', 'none', 'none', false, 'geometry'),
  'surah-al-ikhlas': r('mist', 'none', 'none', false, 'unity'),
  'surah-an-nasr': r('dawn', 'sunrise', 'dunes', false, 'none'),
  'surah-al-falaq': r('dawn', 'sunrise', 'water', false, 'none'),
  'surah-an-nas': r('mist', 'none', 'none', false, 'shelter'),
  'surah-al-asr': r('dawn', 'sun', 'none', false, 'hourglass'),
  'surah-ash-sharh': r('mist', 'clouds', 'dunes', false, 'none'),
  'surah-ad-duha': r('dawn', 'sun', 'dunes', false, 'none'),
  'surah-al-waqiah': r('night', 'stars', 'dunes', false, 'none'),
  'surah-ar-rahman': r('day', 'sun', 'garden', false, 'none'),
  'surah-as-sajdah': r('night', 'moon', 'floor', true, 'none'),
  'surah-al-insan': r('dawn', 'sun', 'water', false, 'none'),
  'surah-al-hadid': r('day', 'none', 'none', false, 'geometry'),
  'islamic-manners': r('day', 'none', 'floor', true, 'geometry'),
  'call-to-hajj': r('dawn', 'sun', 'dunes', false, 'none'),
  'divine-names': r('night', 'stars', 'none', true, 'geometry'),
  'path-to-paradise': r('day', 'sun', 'garden', false, 'none'),
  'family-rights': r('dawn', 'none', 'floor', true, 'home'),
  'why-tests': r('mist', 'clouds', 'dunes', false, 'none'),
  'children-salah': r('day', 'none', 'floor', false, 'home'),
  modesty: r('mist', 'none', 'floor', true, 'none'),
  'surah-yasin': r('night', 'moon', 'none', true, 'quran'),
  '30-days-al-mulk': r('night', 'stars', 'floor', false, 'bookmarks'),
  'prepare-ramadan': r('night', 'moon', 'none', false, 'lantern'),
  'surah-yusuf': r('night', 'stars', 'garden', false, 'none'),
  'surah-al-kahf': r('dawn', 'none', 'rocks', false, 'none'),
  'marriage-mercy': r('dawn', 'none', 'floor', true, 'home'),
  'islam-of-ibrahim': r('dawn', 'sun', 'dunes', false, 'none'),
  tawakkul: r('mist', 'sun', 'water', false, 'none'),
  'standing-tall': r('day', 'none', 'none', false, 'shelter'),
  'duas-of-angels': r('mist', 'clouds', 'none', false, 'geometry'),
  'swt-glory': r('night', 'stars', 'none', false, 'geometry'),
  'what-is-ihsan': r('day', 'sun', 'floor', true, 'lantern'),
  'am-i-sincere': r('mist', 'none', 'none', true, 'lantern'),
  'cultivate-barakah': r('dawn', 'sun', 'garden', false, 'none'),
  'recitation-to-transformation': r('day', 'none', 'floor', true, 'quran'),
  'guarding-the-tongue': r('mist', 'none', 'floor', false, 'shelter'),
};

const FALLBACK_BY_CATEGORY: Record<CategoryId, CoverRecipe> = {
  understanding: r('day', 'none', 'floor', true, 'quran'),
  surah: r('day', 'sun', 'floor', true, 'none'),
  memorization: r('night', 'stars', 'floor', false, 'bookmarks'),
  spiritual: r('dawn', 'sun', 'dunes', false, 'none'),
  faith: r('night', 'stars', 'none', true, 'geometry'),
  character: r('day', 'none', 'floor', true, 'geometry'),
  family: r('dawn', 'none', 'floor', true, 'home'),
  ramadan: r('night', 'moon', 'none', false, 'lantern'),
  children: r('day', 'none', 'floor', false, 'home'),
};

export function planCover(plan: LearningPlan): PlanCoverMeta {
  const recipe = RECIPES[plan.slug] ?? FALLBACK_BY_CATEGORY[planCategories(plan)[0] ?? 'understanding'];
  return {
    // Decorative only: the title beside it carries the meaning.
    alt: '',
    artCategory: `${recipe.tone}/${recipe.sky}/${recipe.ground}/${recipe.object}`,
    focal: 'center',
    recipe,
  };
}

// ── Listing query (URL state) ──────────────────────────────────────────────

export const SORT_IDS = ['recommended', 'shortest', 'longest', 'alphabetical'] as const;
export type SortId = (typeof SORT_IDS)[number];

export const STATUS_IDS = ['not-started', 'in-progress', 'completed'] as const;
export type StatusId = (typeof STATUS_IDS)[number];

export const PAGE_SIZE = 12;

export type PlanQuery = {
  q: string;
  cat: CategoryId | null;
  dur: DurationId | null;
  status: StatusId | null;
  sort: SortId;
  page: number;
};

type ParamSource = { get(name: string): string | null };

const oneOf = <T extends string>(list: readonly T[], value: string | null): T | null =>
  value && (list as readonly string[]).includes(value) ? (value as T) : null;

export function parsePlanQuery(params: ParamSource): PlanQuery {
  const page = Number.parseInt(params.get('page') ?? '1', 10);
  return {
    q: (params.get('q') ?? '').trim().slice(0, 80),
    cat: oneOf(CATEGORY_IDS, params.get('cat')),
    dur: oneOf(DURATION_BUCKETS.map((b) => b.id), params.get('dur')),
    status: oneOf(STATUS_IDS, params.get('status')),
    sort: oneOf(SORT_IDS, params.get('sort')) ?? 'recommended',
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}

/** Query string for a query; defaults are omitted so the base URL stays clean. */
export function planQueryString(query: PlanQuery): string {
  const sp = new URLSearchParams();
  if (query.q) sp.set('q', query.q);
  if (query.cat) sp.set('cat', query.cat);
  if (query.dur) sp.set('dur', query.dur);
  if (query.status) sp.set('status', query.status);
  if (query.sort !== 'recommended') sp.set('sort', query.sort);
  if (query.page > 1) sp.set('page', String(query.page));
  const s = sp.toString();
  return s ? `?${s}` : '';
}

/** True when anything other than the page number narrows or reorders the list. */
export function hasListingFilters(query: PlanQuery): boolean {
  return Boolean(query.q || query.cat || query.dur || query.status || query.sort !== 'recommended');
}

// ── Progress ────────────────────────────────────────────────────────────────

export type PlanProgress = {
  done: number;
  total: number;
  pct: number;
  status: StatusId;
  /** Lesson to open next: where the learner stopped, else the first unfinished day. */
  currentDay: number;
};

export function planProgress(
  plan: Pick<LearningPlan, 'slug' | 'days'>,
  progress: Record<string, number[]>,
  last: Record<string, number>,
): PlanProgress {
  const completed = (progress[plan.slug] ?? []).filter((d) => d >= 1 && d <= plan.days);
  const done = new Set(completed).size;
  const lastDay = last[plan.slug];
  let currentDay = Math.min(Math.max(lastDay ?? 1, 1), plan.days);
  if (done >= plan.days) currentDay = plan.days;
  else {
    // Resume at the learner's position, or the next unfinished lesson after it (wrapping round).
    const set = new Set(completed);
    for (let i = 0; i < plan.days && set.has(currentDay); i += 1) currentDay = (currentDay % plan.days) + 1;
  }
  const started = done > 0 || lastDay !== undefined;
  const status: StatusId = done >= plan.days ? 'completed' : started ? 'in-progress' : 'not-started';
  return { done, total: plan.days, pct: Math.round((done / plan.days) * 100), status, currentDay };
}

export function runPlanQuery(
  plans: readonly LearningPlan[],
  query: PlanQuery,
  opts: {
    titleOf: (plan: LearningPlan) => { title: string; summary: string };
    statusOf?: (plan: LearningPlan) => StatusId;
    collator?: Intl.Collator;
  },
) {
  const needle = query.q.toLocaleLowerCase();
  const bucket = DURATION_BUCKETS.find((b) => b.id === query.dur);
  const filtered = plans.filter((plan) => {
    if (query.cat && !planCategories(plan).includes(query.cat)) return false;
    if (bucket && !(plan.days >= bucket.min && plan.days <= bucket.max)) return false;
    if (query.status && opts.statusOf && opts.statusOf(plan) !== query.status) return false;
    if (needle) {
      const t = opts.titleOf(plan);
      const hay = `${t.title} ${t.summary} ${plan.title}`.toLocaleLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });

  const order = new Map(plans.map((p, i) => [p.slug, i]));
  const byOrder = (a: LearningPlan, b: LearningPlan) => (order.get(a.slug) ?? 0) - (order.get(b.slug) ?? 0);
  const collator = opts.collator ?? new Intl.Collator(undefined, { sensitivity: 'base' });
  const sorted = [...filtered].sort((a, b) => {
    switch (query.sort) {
      case 'shortest':
        return a.days - b.days || byOrder(a, b);
      case 'longest':
        return b.days - a.days || byOrder(a, b);
      case 'alphabetical':
        return collator.compare(opts.titleOf(a).title, opts.titleOf(b).title) || byOrder(a, b);
      default:
        // Recommended: the curated featured plans first, then the authored order.
        return Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || byOrder(a, b);
    }
  });

  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const page = Math.min(query.page, pages);
  return { total: sorted.length, pages, page, items: sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) };
}
