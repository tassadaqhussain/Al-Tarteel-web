/**
 * Islamic inheritance (fara'id) — pure, dependency-free, no I/O.
 * All arithmetic is exact (integer fractions); nothing leaves the device.
 *
 * ── Rules implemented (documented in docs/ISLAMIC_TOOLS.md) ───────────────────
 * Scope: one generation of each relation, the classical fixed-share (ashab
 * al-furud) and residuary ('asaba) rules, hajb (exclusion), awl and radd.
 *
 *  Estate    net = assets − funeral costs − debts; a bequest (wasiyya) is
 *            capped at one third of net; the rest is divided among the heirs.
 *  Spouse    husband ½, or ¼ with a descendant. Wives share ¼, or ⅛ with a descendant.
 *  Father    ⅙ with a male descendant; ⅙ + residue with only female descendants;
 *            residue with no descendant.
 *  Mother    ⅙ with a descendant or two or more siblings, otherwise ⅓.
 *            Umariyyatayn: with a spouse and father only, ⅓ of what remains
 *            after the spouse's share.
 *  Daughters ½ (one) / ⅔ (two or more) with no son; with sons, residue 2 : 1.
 *  Son's children  blocked by a son. Son's daughters: ½ / ⅔ with no daughter;
 *            ⅙ with one daughter; blocked by two or more daughters; residue
 *            2 : 1 when a son's son is present.
 *  Full siblings   blocked by a son, son's son or father. Brothers take the
 *            residue (2 : 1 with sisters). Sisters alone ½ / ⅔; with daughters
 *            or son's daughters they take the residue.
 *  Paternal siblings  blocked by a son, son's son, father, a full brother, or
 *            full sisters who take the residue; sisters blocked by two or more
 *            full sisters; ⅙ with exactly one full sister.
 *  Maternal siblings  blocked by any descendant or the father; ⅙ (one) or ⅓
 *            (two or more, shared equally between males and females).
 *  Awl       fixed shares above 1 are reduced proportionally.
 *  Radd      with no residuary, a surplus returns to the fixed-share heirs
 *            except the spouse (schools differ).
 *
 * REFUSED, never guessed (status "unsupported"): grandfathers and grandmothers
 * who are not clearly blocked, other relatives when nobody in this calculator
 * is a residuary, the Mushtaraka (Himariyya) case, estates with only a spouse
 * and no other heir, and an empty family. These need a scholar.
 *
 * Every rule above needs review by a qualified scholar before launch.
 */

// ── exact fractions ─────────────────────────────────────────────────────────
export interface Frac { n: number; d: number }
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const frac = (n: number, d = 1): Frac => {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1;
  return { n: n / g, d: d / g };
};
const ZERO = frac(0);
const ONE = frac(1);
const add = (a: Frac, b: Frac) => frac(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a: Frac, b: Frac) => frac(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a: Frac, b: Frac) => frac(a.n * b.n, a.d * b.d);
const div = (a: Frac, b: Frac) => frac(a.n * b.d, a.d * b.n);
const cmp = (a: Frac, b: Frac) => a.n * b.d - b.n * a.d;
const isZero = (a: Frac) => a.n === 0;
export const fracToNumber = (a: Frac) => a.n / a.d;
export const fracToString = (a: Frac) => (a.d === 1 ? String(a.n) : `${a.n}/${a.d}`);

// ── types ───────────────────────────────────────────────────────────────────
export const HEIR_KEYS = [
  'husband', 'wife', 'father', 'mother', 'son', 'daughter', 'grandson', 'granddaughter',
  'fullBrother', 'fullSister', 'paternalBrother', 'paternalSister', 'maternalBrother', 'maternalSister',
] as const;
export type HeirKey = (typeof HEIR_KEYS)[number];
export type ExtraKey = 'grandfather' | 'grandmother' | 'otherRelatives';
export type AnyHeirKey = HeirKey | ExtraKey;

export type Counts = Record<HeirKey, number>;
export interface InheritanceInput {
  deceasedGender: 'male' | 'female';
  /** Estate values in the user's currency. `assets` may be null: shares are still computed. */
  estate: { assets: number | null; funeral: number | null; debts: number | null; bequest: number | null };
  heirs: Counts;
  /** Relations the calculator cannot resolve on its own (see "REFUSED"). */
  unsupported: { grandfather: number; grandmother: number; otherRelatives: boolean };
}

export const emptyCounts = (): Counts =>
  Object.fromEntries(HEIR_KEYS.map((k) => [k, 0])) as Counts;

export function emptyInheritanceInput(): InheritanceInput {
  return {
    deceasedGender: 'male',
    estate: { assets: null, funeral: null, debts: null, bequest: null },
    heirs: emptyCounts(),
    unsupported: { grandfather: 0, grandmother: 0, otherRelatives: false },
  };
}

export type InheritanceIssueCode =
  | 'notNumber' | 'negative' | 'tooLarge' | 'badCount' | 'tooMany'
  | 'husbandNeedsMaleDeceased' | 'wifeNeedsFemaleDeceased' | 'maxFourWives' | 'maxOneHusband'
  | 'maxOneFather' | 'maxOneMother' | 'deductionsExceedEstate';
export interface InheritanceIssue { field: string; code: InheritanceIssueCode }

export type UnsupportedCode =
  | 'noHeirs' | 'onlySpouse' | 'grandfather' | 'grandmother' | 'otherRelatives' | 'mushtaraka';

export type NoteCode = 'awl' | 'radd' | 'umariyyatayn' | 'bequestCapped' | 'noAmounts';
export interface ResultNote { code: NoteCode; params?: Record<string, number | string> }

export interface HeirShare {
  key: AnyHeirKey;
  count: number;
  status: 'inherits' | 'excluded' | 'nothingLeft';
  /** How the share arises (a share can combine several). */
  basis: ('fixed' | 'residue' | 'radd')[];
  /** Group's final share of the distributable estate. */
  fraction: Frac | null;
  percent: number;
  amount: number | null;
  perPerson: number | null;
  perPersonFraction: Frac | null;
  /** Who blocks this heir (for `excluded`). */
  blockedBy: AnyHeirKey[];
  refs: string[];
}

export interface InheritanceSuccess {
  status: 'ok';
  heirs: HeirShare[];
  notes: ResultNote[];
  estate: {
    assets: number | null; funeral: number; debts: number; netBeforeBequest: number | null;
    bequestRequested: number; bequestApplied: number; distributable: number | null;
  };
  /** Denominator used for the shares when awl applied (e.g. 24 → 27). */
  awl: { from: number; to: number } | null;
}
export interface InheritanceUnsupported { status: 'unsupported'; reasons: UnsupportedCode[] }
export interface InheritanceInvalid { status: 'invalid'; issues: InheritanceIssue[] }
export type InheritanceResult = InheritanceSuccess | InheritanceUnsupported | InheritanceInvalid;

/** Qur'anic references associated with each relation (to be confirmed by a scholar). */
export const HEIR_REFS: Record<AnyHeirKey, string[]> = {
  husband: ['4:12'], wife: ['4:12'], father: ['4:11'], mother: ['4:11'],
  son: ['4:11'], daughter: ['4:11'], grandson: ['4:11'], granddaughter: ['4:11'],
  fullBrother: ['4:176'], fullSister: ['4:176'], paternalBrother: ['4:176'], paternalSister: ['4:176'],
  maternalBrother: ['4:12'], maternalSister: ['4:12'],
  grandfather: ['4:11'], grandmother: ['4:11'], otherRelatives: ['4:7'],
};

const MALE_WEIGHT: Partial<Record<AnyHeirKey, number>> = { son: 2, grandson: 2, fullBrother: 2, paternalBrother: 2 };
const weight = (k: AnyHeirKey) => MALE_WEIGHT[k] ?? 1;
const MAX_COUNT = 50;
const MAX_AMOUNT = 1e15;
const round2 = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100;

// ── validation ──────────────────────────────────────────────────────────────
export function validateInheritance(input: InheritanceInput): InheritanceIssue[] {
  const issues: InheritanceIssue[] = [];
  const amt = (field: string, v: number | null) => {
    if (v == null) return;
    if (typeof v !== 'number' || !Number.isFinite(v)) issues.push({ field, code: 'notNumber' });
    else if (v < 0) issues.push({ field, code: 'negative' });
    else if (v > MAX_AMOUNT) issues.push({ field, code: 'tooLarge' });
  };
  amt('estate.assets', input.estate.assets);
  amt('estate.funeral', input.estate.funeral);
  amt('estate.debts', input.estate.debts);
  amt('estate.bequest', input.estate.bequest);

  for (const k of HEIR_KEYS) {
    const v = input.heirs[k];
    if (!Number.isInteger(v) || v < 0) issues.push({ field: `heirs.${k}`, code: 'badCount' });
    else if (v > MAX_COUNT) issues.push({ field: `heirs.${k}`, code: 'tooMany' });
  }
  const h = input.heirs;
  if (h.husband > 0 && input.deceasedGender === 'male') issues.push({ field: 'heirs.husband', code: 'husbandNeedsMaleDeceased' });
  if (h.wife > 0 && input.deceasedGender === 'female') issues.push({ field: 'heirs.wife', code: 'wifeNeedsFemaleDeceased' });
  if (h.wife > 4) issues.push({ field: 'heirs.wife', code: 'maxFourWives' });
  if (h.husband > 1) issues.push({ field: 'heirs.husband', code: 'maxOneHusband' });
  if (h.father > 1) issues.push({ field: 'heirs.father', code: 'maxOneFather' });
  if (h.mother > 1) issues.push({ field: 'heirs.mother', code: 'maxOneMother' });

  const { assets, funeral, debts } = input.estate;
  if (assets != null && (funeral ?? 0) + (debts ?? 0) > assets) issues.push({ field: 'estate', code: 'deductionsExceedEstate' });
  return issues;
}

// ── calculation ─────────────────────────────────────────────────────────────
interface Excl { by: AnyHeirKey[] }

export function calculateInheritance(input: InheritanceInput): InheritanceResult {
  const issues = validateInheritance(input);
  if (issues.length) return { status: 'invalid', issues };

  const c = input.heirs;
  const u = input.unsupported;
  const refuse: UnsupportedCode[] = [];

  const sons = c.son, dau = c.daughter, gs = c.grandson, gd = c.granddaughter;
  const maleDesc = sons > 0 || gs > 0;
  const anyDesc = sons + dau + gs + gd > 0;
  const femaleDesc = dau > 0 || gd > 0;
  const sibs = c.fullBrother + c.fullSister + c.paternalBrother + c.paternalSister + c.maternalBrother + c.maternalSister;
  const spouse = c.husband + c.wife > 0;
  const present = (k: HeirKey) => c[k] > 0;
  const descendants = (['son', 'daughter', 'grandson', 'granddaughter'] as HeirKey[]).filter(present);

  const anyHeir = HEIR_KEYS.some(present) || u.grandfather > 0 || u.grandmother > 0 || u.otherRelatives;
  if (!anyHeir) return { status: 'unsupported', reasons: ['noHeirs'] };

  const fixed = new Map<HeirKey, Frac>();
  const excluded = new Map<AnyHeirKey, Excl>();
  const notes: ResultNote[] = [];
  const cl: { keys: HeirKey[] | null } = { keys: null };
  const claim = (keys: HeirKey[]) => { if (!cl.keys) cl.keys = keys.filter(present); };

  // Spouse
  let spouseShare = ZERO;
  if (c.husband) { spouseShare = anyDesc ? frac(1, 4) : frac(1, 2); fixed.set('husband', spouseShare); }
  if (c.wife) { spouseShare = anyDesc ? frac(1, 8) : frac(1, 4); fixed.set('wife', spouseShare); }

  // Father
  if (c.father) {
    if (anyDesc) fixed.set('father', frac(1, 6));
  }
  const fatherAsaba = c.father > 0 && !maleDesc;

  // Mother
  if (c.mother) {
    if (anyDesc || sibs >= 2) fixed.set('mother', frac(1, 6));
    else if (spouse && c.father) {
      fixed.set('mother', div(sub(ONE, spouseShare), frac(3)));
      notes.push({ code: 'umariyyatayn' });
    } else fixed.set('mother', frac(1, 3));
  }

  // Daughters
  if (dau > 0 && sons === 0) fixed.set('daughter', dau === 1 ? frac(1, 2) : frac(2, 3));

  // Son's children
  if (gs + gd > 0) {
    if (sons > 0) (['grandson', 'granddaughter'] as HeirKey[]).filter(present).forEach((k) => excluded.set(k, { by: ['son'] }));
    else if (gs === 0) {
      if (dau === 0) fixed.set('granddaughter', gd === 1 ? frac(1, 2) : frac(2, 3));
      else if (dau === 1) fixed.set('granddaughter', frac(1, 6));
      else excluded.set('granddaughter', { by: ['daughter'] });
    }
  }

  // Siblings
  const sibKeys = ['fullBrother', 'fullSister', 'paternalBrother', 'paternalSister'] as HeirKey[];
  const blockers = (['son', 'grandson', 'father'] as HeirKey[]).filter(present);
  let fullSisterResidue = false;
  if (blockers.length) {
    sibKeys.filter(present).forEach((k) => excluded.set(k, { by: blockers }));
  } else {
    if (c.fullBrother === 0 && c.fullSister > 0) {
      if (femaleDesc) fullSisterResidue = true;
      else fixed.set('fullSister', c.fullSister === 1 ? frac(1, 2) : frac(2, 3));
    }
    if (c.paternalBrother + c.paternalSister > 0) {
      if (c.fullBrother > 0) (['paternalBrother', 'paternalSister'] as HeirKey[]).filter(present).forEach((k) => excluded.set(k, { by: ['fullBrother'] }));
      else if (fullSisterResidue) (['paternalBrother', 'paternalSister'] as HeirKey[]).filter(present).forEach((k) => excluded.set(k, { by: ['fullSister'] }));
      else if (c.paternalBrother === 0) {
        if (c.fullSister >= 2) excluded.set('paternalSister', { by: ['fullSister'] });
        else if (c.fullSister === 1) fixed.set('paternalSister', frac(1, 6));
        else if (femaleDesc) { /* residue with daughters, see below */ }
        else fixed.set('paternalSister', c.paternalSister === 1 ? frac(1, 2) : frac(2, 3));
      }
    }
  }
  const maternalN = c.maternalBrother + c.maternalSister;
  if (maternalN > 0) {
    const by = descendants.concat(c.father ? ['father'] : []);
    if (by.length) (['maternalBrother', 'maternalSister'] as HeirKey[]).filter(present).forEach((k) => excluded.set(k, { by }));
    else {
      const total = maternalN === 1 ? frac(1, 6) : frac(1, 3);
      (['maternalBrother', 'maternalSister'] as HeirKey[]).filter(present).forEach((k) => fixed.set(k, mul(total, frac(c[k], maternalN))));
    }
  }

  // Grandparents / other relatives: only when clearly blocked.
  if (u.grandfather > 0) { if (c.father) excluded.set('grandfather', { by: ['father'] }); else refuse.push('grandfather'); }
  if (u.grandmother > 0) { if (c.mother) excluded.set('grandmother', { by: ['mother'] }); else refuse.push('grandmother'); }

  // Residuary ('asaba), strongest first.
  if (sons > 0) claim(['son', 'daughter']);
  else if (gs > 0) claim(['grandson', 'granddaughter']);
  if (fatherAsaba) claim(['father']);
  if (!blockers.length && !excluded.has('fullBrother')) {
    if (c.fullBrother > 0) claim(['fullBrother', 'fullSister']);
    else if (fullSisterResidue) claim(['fullSister']);
  }
  if (!blockers.length && c.fullBrother === 0 && !fullSisterResidue && !excluded.has('paternalBrother') && !excluded.has('paternalSister')) {
    if (c.paternalBrother > 0) claim(['paternalBrother', 'paternalSister']);
    else if (c.paternalSister > 0 && !fixed.has('paternalSister') && femaleDesc) claim(['paternalSister']);
  }

  if (u.otherRelatives) {
    if (cl.keys) excluded.set('otherRelatives', { by: cl.keys });
    else refuse.push('otherRelatives');
  }
  if (refuse.length) return { status: 'unsupported', reasons: refuse };

  // Totals: awl, residue, radd.
  let fixedSum = ZERO;
  fixed.forEach((f) => { fixedSum = add(fixedSum, f); });
  const final = new Map<HeirKey, { frac: Frac; basis: Set<'fixed' | 'residue' | 'radd'> }>();
  const setFinal = (k: HeirKey, f: Frac, b: 'fixed' | 'residue' | 'radd') => {
    const cur = final.get(k);
    if (cur) { cur.frac = add(cur.frac, f); cur.basis.add(b); } else final.set(k, { frac: f, basis: new Set([b]) });
  };
  const claimantKeys = cl.keys;
  let awl: InheritanceSuccess['awl'] = null;
  const nothingLeft = new Set<HeirKey>();

  if (cmp(fixedSum, ONE) > 0) {
    // Classical presentation: common denominator of the fixed shares → their sum.
    let lcd = 1;
    fixed.forEach((f) => { lcd = (lcd * f.d) / gcd(lcd, f.d); });
    let to = 0;
    fixed.forEach((f) => { to += f.n * (lcd / f.d); });
    awl = { from: lcd, to };
    notes.push({ code: 'awl', params: { from: awl.from, to: awl.to } });
    fixed.forEach((f, k) => setFinal(k, div(f, fixedSum), 'fixed'));
    claimantKeys?.forEach((k) => nothingLeft.add(k));
  } else {
    fixed.forEach((f, k) => setFinal(k, f, 'fixed'));
    const rest = sub(ONE, fixedSum);
    if (claimantKeys && claimantKeys.length) {
      if (isZero(rest)) claimantKeys.forEach((k) => nothingLeft.add(k));
      else {
        const units = claimantKeys.reduce((s, k) => s + weight(k) * c[k], 0);
        claimantKeys.forEach((k) => setFinal(k, mul(rest, frac(weight(k) * c[k], units)), 'residue'));
      }
    } else if (!isZero(rest)) {
      let nonSpouse = ZERO;
      fixed.forEach((f, k) => { if (k !== 'husband' && k !== 'wife') nonSpouse = add(nonSpouse, f); });
      if (isZero(nonSpouse)) return { status: 'unsupported', reasons: ['onlySpouse'] };
      const room = sub(ONE, spouseShare);
      fixed.forEach((f, k) => {
        if (k === 'husband' || k === 'wife') return;
        const f2 = mul(div(f, nonSpouse), room);
        final.set(k, { frac: f2, basis: new Set(['fixed', 'radd']) });
      });
      notes.push({ code: 'radd' });
    }
  }

  // Mushtaraka: a school-dependent case we do not decide.
  if (nothingLeft.has('fullBrother') && c.maternalBrother + c.maternalSister >= 2 && !awl) {
    return { status: 'unsupported', reasons: ['mushtaraka'] };
  }

  // Estate figures
  const { assets } = input.estate;
  const funeral = input.estate.funeral ?? 0;
  const debts = input.estate.debts ?? 0;
  const bequestRequested = input.estate.bequest ?? 0;
  const net = assets == null ? null : round2(assets - funeral - debts);
  const bequestApplied = net == null ? bequestRequested : round2(Math.min(bequestRequested, net / 3));
  if (net != null && bequestRequested > net / 3 + 0.005) notes.push({ code: 'bequestCapped', params: { applied: bequestApplied } });
  const distributable = net == null ? null : round2(net - bequestApplied);
  if (assets == null) notes.push({ code: 'noAmounts' });

  // Assemble, in display order.
  const rows: HeirShare[] = [];
  const order: AnyHeirKey[] = [...HEIR_KEYS, 'grandfather', 'grandmother', 'otherRelatives'];
  for (const k of order) {
    const count = k === 'grandfather' ? u.grandfather : k === 'grandmother' ? u.grandmother : k === 'otherRelatives' ? (u.otherRelatives ? 1 : 0) : c[k as HeirKey];
    if (count <= 0) continue;
    const ex = excluded.get(k);
    const fin = final.get(k as HeirKey);
    if (ex) {
      rows.push({ key: k, count, status: 'excluded', basis: [], fraction: null, percent: 0, amount: null, perPerson: null, perPersonFraction: null, blockedBy: ex.by, refs: HEIR_REFS[k] });
    } else if (fin) {
      const perFrac = div(fin.frac, frac(count));
      rows.push({
        key: k, count, status: 'inherits', basis: Array.from(fin.basis), fraction: fin.frac,
        percent: fracToNumber(fin.frac) * 100,
        amount: distributable == null ? null : round2(distributable * fracToNumber(fin.frac)),
        perPerson: distributable == null ? null : round2((distributable * fracToNumber(fin.frac)) / count),
        perPersonFraction: perFrac, blockedBy: [], refs: HEIR_REFS[k],
      });
    } else {
      rows.push({ key: k, count, status: 'nothingLeft', basis: ['residue'], fraction: ZERO, percent: 0, amount: distributable == null ? null : 0, perPerson: distributable == null ? null : 0, perPersonFraction: ZERO, blockedBy: [], refs: HEIR_REFS[k] });
    }
  }

  return {
    status: 'ok',
    heirs: rows,
    notes,
    awl,
    estate: {
      assets, funeral, debts, netBeforeBequest: net, bequestRequested, bequestApplied, distributable,
    },
  };
}

/** Sum of every inheriting group's fraction (must equal 1 for a valid division). */
export function sumFractions(r: InheritanceSuccess): Frac {
  return r.heirs.reduce((s, h) => (h.fraction ? add(s, h.fraction) : s), ZERO);
}
