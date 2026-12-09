/**
 * Zakat calculation — pure, dependency-free, no I/O. Everything here runs in the
 * browser; no amount ever leaves the device.
 *
 * ── Rules implemented (documented in docs/ISLAMIC_TOOLS.md) ───────────────────
 *  R1  Rate: 2.5% of net zakatable wealth (lunar-year rate).
 *  R2  Nisab by gold: 20 mithqal = 87.48 g of pure gold.
 *  R3  Nisab by silver: 200 dirham = 612.36 g of pure silver.
 *      The user chooses which one to apply ("method"); silver is the lower
 *      threshold and is the more cautious choice for the payer. Scholars differ
 *      on which to use for cash and trade goods.
 *  R4  Hawl: the wealth must have been held above Nisab for one lunar year. The
 *      user confirms this; the calculator never assumes it.
 *  R5  Zakatable: cash, bank balances, gold and silver (purity-adjusted), trade
 *      inventory, trade receivables, money lent that is expected back, shares /
 *      funds at market value, property held for sale, other user-entered wealth.
 *  R6  Personal-use jewellery: schools differ, so it is a user toggle (default:
 *      included, the more cautious choice).
 *  R7  Liabilities: only debts and bills that fall due within the coming year
 *      are deducted. The user decides what to enter in this section.
 *  R8  NOT covered (the calculator says so, and never guesses): agricultural
 *      produce, livestock, mining/buried treasure, zakat al-fitr, and
 *      pension/endowment structures.
 *
 * Every rule above needs review by a qualified scholar before launch.
 * Gold and silver prices are never fabricated: they come from the user (or a
 * configured price source) and the result is "incomplete" without them.
 */

export const ZAKAT_RATE = 0.025;
export const NISAB_GOLD_GRAMS = 87.48;
export const NISAB_SILVER_GRAMS = 612.36;
export const MAX_AMOUNT = 1e15;

export type NisabBasis = 'gold' | 'silver';

/**
 * Weight standard for the Nisab. Both are in common use; the user chooses.
 *  classical: 20 mithqal gold = 87.48 g, 200 dirham silver = 612.36 g
 *  common:    85 g gold, 595 g silver (rounded figures many organisations publish)
 */
export type NisabStandard = 'classical' | 'common';
export const NISAB_STANDARDS: Record<NisabStandard, { gold: number; silver: number }> = {
  classical: { gold: NISAB_GOLD_GRAMS, silver: NISAB_SILVER_GRAMS },
  common: { gold: 85, silver: 595 },
};

export interface MetalRow {
  /** Weight in grams. */
  grams: number | null;
  /** Gold: karat (1–24). Silver: fineness in parts per thousand (1–999). */
  purity: number | null;
  /** True when worn / kept as personal jewellery (see R6). */
  jewelry: boolean;
}

export interface ZakatInput {
  currency: string;
  nisabBasis: NisabBasis;
  nisabStandard: NisabStandard;
  hawlComplete: boolean;
  includePersonalJewelry: boolean;
  /** Price of one gram of pure (24k) gold in `currency`. */
  goldPricePerGram: number | null;
  /** Price of one gram of pure silver in `currency`. */
  silverPricePerGram: number | null;
  cash: { inHand: number | null; bank: number | null; wallets: number | null };
  goldRows: MetalRow[];
  silverRows: MetalRow[];
  business: { inventory: number | null; receivables: number | null; cash: number | null };
  investments: { shares: number | null; funds: number | null; propertyForSale: number | null };
  receivables: { loansGiven: number | null };
  other: { other: number | null };
  liabilities: { debts: number | null; bills: number | null; wages: number | null; taxes: number | null };
}

export type ZakatIssueCode =
  | 'negative'
  | 'tooLarge'
  | 'notNumber'
  | 'purityRange'
  | 'needsGoldPrice'
  | 'needsSilverPrice'
  | 'needsNisabPrice'
  | 'liabilitiesExceedAssets';

export interface ZakatIssue {
  /** Dotted field path, e.g. `cash.bank`, `goldRows.1.grams`, `goldPricePerGram`. */
  field: string;
  code: ZakatIssueCode;
}

export type ZakatStatus =
  /** Required price missing: Nisab (or a metal value) cannot be computed. */
  | 'incomplete'
  /** Net wealth is below Nisab. */
  | 'belowNisab'
  /** At or above Nisab but a full lunar year has not been confirmed. */
  | 'awaitingHawl'
  /** Zakat is due. */
  | 'due';

export interface ZakatResult {
  valid: boolean;
  issues: ZakatIssue[];
  status: ZakatStatus;
  sections: { cash: number; metals: number; business: number; investments: number; receivables: number; other: number };
  totalAssets: number;
  totalLiabilities: number;
  netWealth: number;
  nisabGold: number | null;
  nisabSilver: number | null;
  nisabUsed: number | null;
  nisabBasis: NisabBasis;
  /** Zakat payable (0 unless status is `due`). */
  zakatDue: number;
  /** 2.5% of net wealth, shown as "if a full year has passed". */
  zakatIfHawl: number;
}

export const emptyMetalRow = (jewelry = false): MetalRow => ({ grams: null, purity: null, jewelry });

export function emptyZakatInput(currency = 'USD'): ZakatInput {
  return {
    currency,
    nisabBasis: 'silver',
    nisabStandard: 'classical',
    hawlComplete: false,
    includePersonalJewelry: true,
    goldPricePerGram: null,
    silverPricePerGram: null,
    cash: { inHand: null, bank: null, wallets: null },
    goldRows: [emptyMetalRow()],
    silverRows: [emptyMetalRow()],
    business: { inventory: null, receivables: null, cash: null },
    investments: { shares: null, funds: null, propertyForSale: null },
    receivables: { loansGiven: null },
    other: { other: null },
    liabilities: { debts: null, bills: null, wages: null, taxes: null },
  };
}

const n = (v: number | null | undefined) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const round2 = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100;

function checkAmount(field: string, v: number | null | undefined, issues: ZakatIssue[], max = MAX_AMOUNT) {
  if (v == null) return;
  if (typeof v !== 'number' || !Number.isFinite(v)) issues.push({ field, code: 'notNumber' });
  else if (v < 0) issues.push({ field, code: 'negative' });
  else if (v > max) issues.push({ field, code: 'tooLarge' });
}

/** Pure-metal grams after purity (gold karat / 24, silver fineness / 1000). */
export function pureGrams(row: MetalRow, metal: 'gold' | 'silver'): number {
  const g = n(row.grams);
  if (g <= 0) return 0;
  const p = row.purity == null ? (metal === 'gold' ? 24 : 999) : row.purity;
  return metal === 'gold' ? g * (p / 24) : g * (p / 1000);
}

/** Parse a user-typed number. Accepts "1,234.50"; returns null for blank, NaN for junk. */
export function parseAmount(raw: string): number | null {
  const t = raw.replace(/[\s,٬]/g, '').replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0));
  if (t === '') return null;
  if (!/^\d*\.?\d*$/.test(t) || t === '.') return Number.NaN;
  return Number(t);
}

export function calculateZakat(input: ZakatInput): ZakatResult {
  const issues: ZakatIssue[] = [];

  checkAmount('goldPricePerGram', input.goldPricePerGram, issues);
  checkAmount('silverPricePerGram', input.silverPricePerGram, issues);
  (['inHand', 'bank', 'wallets'] as const).forEach((k) => checkAmount(`cash.${k}`, input.cash[k], issues));
  (['inventory', 'receivables', 'cash'] as const).forEach((k) => checkAmount(`business.${k}`, input.business[k], issues));
  (['shares', 'funds', 'propertyForSale'] as const).forEach((k) => checkAmount(`investments.${k}`, input.investments[k], issues));
  checkAmount('receivables.loansGiven', input.receivables.loansGiven, issues);
  checkAmount('other.other', input.other.other, issues);
  (['debts', 'bills', 'wages', 'taxes'] as const).forEach((k) => checkAmount(`liabilities.${k}`, input.liabilities[k], issues));

  const rowChecks = (rows: MetalRow[], key: 'goldRows' | 'silverRows', maxPurity: number) =>
    rows.forEach((r, i) => {
      checkAmount(`${key}.${i}.grams`, r.grams, issues, 1e9);
      if (r.purity != null && (!Number.isFinite(r.purity) || r.purity <= 0 || r.purity > maxPurity)) {
        issues.push({ field: `${key}.${i}.purity`, code: 'purityRange' });
      }
    });
  rowChecks(input.goldRows, 'goldRows', 24);
  rowChecks(input.silverRows, 'silverRows', 999);

  const goldPrice = input.goldPricePerGram != null && input.goldPricePerGram > 0 ? input.goldPricePerGram : null;
  const silverPrice = input.silverPricePerGram != null && input.silverPricePerGram > 0 ? input.silverPricePerGram : null;

  const counts = (r: MetalRow) => input.includePersonalJewelry || !r.jewelry;
  const goldPure = input.goldRows.filter(counts).reduce((s, r) => s + pureGrams(r, 'gold'), 0);
  const silverPure = input.silverRows.filter(counts).reduce((s, r) => s + pureGrams(r, 'silver'), 0);

  if (goldPure > 0 && goldPrice == null) issues.push({ field: 'goldPricePerGram', code: 'needsGoldPrice' });
  if (silverPure > 0 && silverPrice == null) issues.push({ field: 'silverPricePerGram', code: 'needsSilverPrice' });

  const std = NISAB_STANDARDS[input.nisabStandard] ?? NISAB_STANDARDS.classical;
  const nisabGold = goldPrice != null ? round2(std.gold * goldPrice) : null;
  const nisabSilver = silverPrice != null ? round2(std.silver * silverPrice) : null;
  const nisabUsed = input.nisabBasis === 'gold' ? nisabGold : nisabSilver;
  if (nisabUsed == null) {
    issues.push({ field: input.nisabBasis === 'gold' ? 'goldPricePerGram' : 'silverPricePerGram', code: 'needsNisabPrice' });
  }

  const sections = {
    cash: n(input.cash.inHand) + n(input.cash.bank) + n(input.cash.wallets),
    metals: goldPure * (goldPrice ?? 0) + silverPure * (silverPrice ?? 0),
    business: n(input.business.inventory) + n(input.business.receivables) + n(input.business.cash),
    investments: n(input.investments.shares) + n(input.investments.funds) + n(input.investments.propertyForSale),
    receivables: n(input.receivables.loansGiven),
    other: n(input.other.other),
  };
  (Object.keys(sections) as (keyof typeof sections)[]).forEach((k) => (sections[k] = round2(sections[k])));

  const totalAssets = round2(Object.values(sections).reduce((a, b) => a + b, 0));
  const totalLiabilities = round2(
    n(input.liabilities.debts) + n(input.liabilities.bills) + n(input.liabilities.wages) + n(input.liabilities.taxes),
  );
  if (totalLiabilities > totalAssets && totalAssets > 0) issues.push({ field: 'liabilities', code: 'liabilitiesExceedAssets' });
  const netWealth = round2(Math.max(0, totalAssets - totalLiabilities));

  const blocking = issues.filter((i) => i.code !== 'liabilitiesExceedAssets');
  const hardInvalid = blocking.some((i) => !['needsGoldPrice', 'needsSilverPrice', 'needsNisabPrice'].includes(i.code));
  const priceMissing = blocking.some((i) => ['needsGoldPrice', 'needsSilverPrice', 'needsNisabPrice'].includes(i.code));

  let status: ZakatStatus;
  if (hardInvalid || priceMissing || nisabUsed == null) status = 'incomplete';
  else if (netWealth < nisabUsed) status = 'belowNisab';
  else if (!input.hawlComplete) status = 'awaitingHawl';
  else status = 'due';

  const zakatIfHawl = status === 'incomplete' ? 0 : round2(netWealth * ZAKAT_RATE);
  return {
    valid: !hardInvalid,
    issues,
    status,
    sections,
    totalAssets,
    totalLiabilities,
    netWealth,
    nisabGold,
    nisabSilver,
    nisabUsed,
    nisabBasis: input.nisabBasis,
    zakatDue: status === 'due' ? zakatIfHawl : 0,
    zakatIfHawl: status === 'belowNisab' ? 0 : zakatIfHawl,
  };
}
