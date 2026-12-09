/**
 * Unit tests for the zakat and inheritance (fara'id) calculators.
 * Run: node --experimental-strip-types scripts/test-tools.mjs
 */
import assert from 'node:assert/strict';
import {
  calculateZakat, emptyZakatInput, emptyMetalRow, parseAmount, pureGrams,
  NISAB_GOLD_GRAMS, NISAB_SILVER_GRAMS,
} from '../src/lib/tools/zakat.ts';
import {
  calculateInheritance, emptyInheritanceInput, sumFractions, fracToString, HEIR_KEYS,
} from '../src/lib/tools/inheritance.ts';

let passed = 0;
const test = (name, fn) => { fn(); passed++; };

// ── Zakat ────────────────────────────────────────────────────────────────────
const z = (patch = {}) => {
  const i = emptyZakatInput('USD');
  i.goldPricePerGram = 100; i.silverPricePerGram = 1;
  return Object.assign(i, patch);
};

test('zakat: silver nisab value = 612.36 g × price', () => {
  const r = calculateZakat(z());
  assert.equal(r.nisabSilver, 612.36);
  assert.equal(r.nisabGold, 8748);
});
test('zakat: below nisab → belowNisab, nothing due', () => {
  const i = z(); i.cash.bank = 500; i.hawlComplete = true;
  const r = calculateZakat(i);
  assert.equal(r.status, 'belowNisab'); assert.equal(r.zakatDue, 0);
});
test('zakat: at nisab exactly + hawl → 2.5% due', () => {
  const i = z(); i.cash.bank = 612.36; i.hawlComplete = true;
  const r = calculateZakat(i);
  assert.equal(r.status, 'due'); assert.equal(r.zakatDue, 15.31);
});
test('zakat: above nisab without hawl → awaitingHawl, zero due', () => {
  const i = z(); i.cash.bank = 10000;
  const r = calculateZakat(i);
  assert.equal(r.status, 'awaitingHawl'); assert.equal(r.zakatDue, 0); assert.equal(r.zakatIfHawl, 250);
});
test('zakat: gold nisab basis is higher than silver', () => {
  const i = z({ nisabBasis: 'gold' }); i.cash.bank = 5000; i.hawlComplete = true;
  assert.equal(calculateZakat(i).status, 'belowNisab');
  assert.equal(calculateZakat({ ...i, nisabBasis: 'silver' }).status, 'due');
});
test('zakat: short-term liabilities reduce net wealth', () => {
  const i = z(); i.cash.bank = 2000; i.liabilities.debts = 1500; i.hawlComplete = true;
  const r = calculateZakat(i);
  assert.equal(r.netWealth, 500); assert.equal(r.status, 'belowNisab');
});
test('zakat: liabilities above assets → net 0 plus a warning issue', () => {
  const i = z(); i.cash.bank = 100; i.liabilities.debts = 400;
  const r = calculateZakat(i);
  assert.equal(r.netWealth, 0);
  assert.ok(r.issues.some((x) => x.code === 'liabilitiesExceedAssets'));
  assert.equal(r.valid, true);
});
test('zakat: gold valued by karat purity and price', () => {
  assert.equal(pureGrams({ grams: 24, purity: 18, jewelry: false }, 'gold'), 18);
  const i = z(); i.goldRows = [{ grams: 100, purity: 21, jewelry: false }]; i.hawlComplete = true;
  const r = calculateZakat(i);
  assert.equal(r.sections.metals, 8750);
  assert.equal(r.status, 'due'); assert.equal(r.zakatDue, 218.75);
});
test('zakat: personal jewellery can be excluded', () => {
  const i = z({ includePersonalJewelry: false }); i.goldRows = [{ grams: 100, purity: 24, jewelry: true }];
  assert.equal(calculateZakat(i).sections.metals, 0);
});
test('zakat: missing prices → incomplete, never invented', () => {
  const i = emptyZakatInput('USD'); i.cash.bank = 99999; i.hawlComplete = true;
  const r = calculateZakat(i);
  assert.equal(r.status, 'incomplete'); assert.equal(r.nisabUsed, null); assert.equal(r.zakatDue, 0);
  assert.ok(r.issues.some((x) => x.code === 'needsNisabPrice'));
});
test('zakat: gold held but no gold price → needsGoldPrice', () => {
  const i = emptyZakatInput('USD'); i.silverPricePerGram = 1; i.goldRows = [{ grams: 10, purity: 24, jewelry: false }];
  const r = calculateZakat(i);
  assert.ok(r.issues.some((x) => x.code === 'needsGoldPrice')); assert.equal(r.status, 'incomplete');
});
test('zakat: negative / NaN / huge inputs are rejected', () => {
  const i = z(); i.cash.bank = -5; i.cash.inHand = Number.NaN; i.cash.wallets = 1e20;
  const r = calculateZakat(i);
  const codes = r.issues.map((x) => x.code);
  assert.ok(codes.includes('negative') && codes.includes('notNumber') && codes.includes('tooLarge'));
  assert.equal(r.valid, false); assert.equal(r.status, 'incomplete');
});
test('zakat: purity out of range rejected', () => {
  const i = z(); i.goldRows = [{ grams: 5, purity: 30, jewelry: false }];
  assert.ok(calculateZakat(i).issues.some((x) => x.code === 'purityRange'));
});
test('zakat: parseAmount handles separators, Arabic digits and junk', () => {
  assert.equal(parseAmount('1,234.50'), 1234.5);
  assert.equal(parseAmount(''), null);
  assert.equal(parseAmount('١٢٣'), 123);
  assert.ok(Number.isNaN(parseAmount('12abc')));
  assert.ok(Number.isNaN(parseAmount('-4')));
});
test('zakat: weight standard 85 g / 595 g changes the Nisab', () => {
  const r = calculateZakat(z({ nisabStandard: 'common' }));
  assert.equal(r.nisabSilver, 595); assert.equal(r.nisabGold, 8500);
});
test('zakat: constants', () => { assert.equal(NISAB_GOLD_GRAMS, 87.48); assert.equal(NISAB_SILVER_GRAMS, 612.36); });
void emptyMetalRow;

// ── Inheritance ──────────────────────────────────────────────────────────────
const inh = (heirs, opts = {}) => {
  const i = emptyInheritanceInput();
  Object.assign(i.heirs, heirs);
  if (opts.gender) i.deceasedGender = opts.gender;
  if (opts.estate) Object.assign(i.estate, opts.estate);
  if (opts.unsupported) Object.assign(i.unsupported, opts.unsupported);
  return calculateInheritance(i);
};
const share = (r, k) => r.heirs.find((h) => h.key === k);
const f = (r, k) => fracToString(share(r, k).fraction);
const ok = (r) => { assert.equal(r.status, 'ok', JSON.stringify(r)); assert.equal(fracToString(sumFractions(r)), '1'); return r; };

test('fara\'id: husband + father + mother → Umariyyatayn (1/2, 1/6, 1/3)', () => {
  const r = ok(inh({ husband: 1, father: 1, mother: 1 }, { gender: 'female' }));
  assert.equal(f(r, 'husband'), '1/2'); assert.equal(f(r, 'mother'), '1/6'); assert.equal(f(r, 'father'), '1/3');
  assert.ok(r.notes.some((n) => n.code === 'umariyyatayn'));
});
test('fara\'id: wife + father + mother → mother 1/4, father 1/2', () => {
  const r = ok(inh({ wife: 1, father: 1, mother: 1 }));
  assert.equal(f(r, 'wife'), '1/4'); assert.equal(f(r, 'mother'), '1/4'); assert.equal(f(r, 'father'), '1/2');
});
test('fara\'id: awl — husband + two full sisters (7/6 → 3/7, 4/7)', () => {
  const r = ok(inh({ husband: 1, fullSister: 2 }, { gender: 'female' }));
  assert.equal(f(r, 'husband'), '3/7'); assert.equal(f(r, 'fullSister'), '4/7');
  assert.deepEqual(r.awl, { from: 6, to: 7 });
});
test('fara\'id: awl — wife, father, mother, two daughters (24 → 27)', () => {
  const r = ok(inh({ wife: 1, father: 1, mother: 1, daughter: 2 }));
  assert.equal(f(r, 'wife'), '1/9'); assert.equal(f(r, 'father'), '4/27'); assert.equal(f(r, 'daughter'), '16/27');
  assert.deepEqual(r.awl, { from: 24, to: 27 });
});
test('fara\'id: radd — mother + daughter (1/6 + 1/2 → 1/4, 3/4)', () => {
  const r = ok(inh({ mother: 1, daughter: 1 }));
  assert.equal(f(r, 'mother'), '1/4'); assert.equal(f(r, 'daughter'), '3/4');
  assert.ok(r.notes.some((n) => n.code === 'radd'));
});
test('fara\'id: radd excludes the spouse — husband + daughter', () => {
  const r = ok(inh({ husband: 1, daughter: 1 }, { gender: 'female' }));
  assert.equal(f(r, 'husband'), '1/4'); assert.equal(f(r, 'daughter'), '3/4');
});
test('fara\'id: son + daughter + both parents', () => {
  const r = ok(inh({ son: 1, daughter: 1, father: 1, mother: 1 }));
  assert.equal(f(r, 'father'), '1/6'); assert.equal(f(r, 'mother'), '1/6');
  assert.equal(f(r, 'son'), '4/9'); assert.equal(f(r, 'daughter'), '2/9');
});
test('fara\'id: one daughter + father → father 1/6 + residue', () => {
  const r = ok(inh({ daughter: 1, father: 1 }));
  assert.equal(f(r, 'daughter'), '1/2'); assert.equal(f(r, 'father'), '1/2');
  assert.deepEqual(share(r, 'father').basis, ['fixed', 'residue']);
});
test('fara\'id: hajb — father blocks full brother and paternal siblings', () => {
  const r = ok(inh({ father: 1, mother: 1, fullBrother: 1 }));
  assert.equal(share(r, 'fullBrother').status, 'excluded');
  assert.deepEqual(share(r, 'fullBrother').blockedBy, ['father']);
  assert.equal(f(r, 'mother'), '1/3'); // one (blocked) sibling does not reduce the mother
  const r2 = ok(inh({ father: 1, mother: 1, paternalSister: 1 }));
  assert.equal(share(r2, 'paternalSister').status, 'excluded');
});
test('fara\'id: two siblings (even blocked) reduce mother to 1/6', () => {
  const r = ok(inh({ father: 1, mother: 1, fullBrother: 2 }));
  assert.equal(f(r, 'mother'), '1/6'); assert.equal(f(r, 'father'), '5/6');
});
test('fara\'id: son blocks grandchildren', () => {
  const r = ok(inh({ son: 1, grandson: 2, granddaughter: 1 }));
  assert.equal(share(r, 'grandson').status, 'excluded'); assert.equal(f(r, 'son'), '1');
});
test('fara\'id: granddaughter 1/6 with one daughter; blocked by two', () => {
  const a = ok(inh({ daughter: 1, granddaughter: 1, mother: 1, father: 1 }));
  assert.equal(f(a, 'granddaughter'), '1/6');
  const b = ok(inh({ daughter: 2, granddaughter: 1, mother: 1 }));
  assert.equal(share(b, 'granddaughter').status, 'excluded');
});
test('fara\'id: maternal siblings share 1/3 equally (male = female)', () => {
  const r = ok(inh({ husband: 1, mother: 1, maternalBrother: 1, maternalSister: 1, paternalBrother: 1 }, { gender: 'female' }));
  assert.equal(f(r, 'maternalBrother'), '1/6'); assert.equal(f(r, 'maternalSister'), '1/6');
  assert.equal(share(r, 'paternalBrother').status, 'nothingLeft');
});
test('fara\'id: full sister becomes residuary with a daughter', () => {
  const r = ok(inh({ daughter: 1, fullSister: 1 }));
  assert.equal(f(r, 'daughter'), '1/2'); assert.equal(f(r, 'fullSister'), '1/2');
});
test('fara\'id: paternal sister: 1/6 with one full sister; blocked by two', () => {
  const a = ok(inh({ fullSister: 1, paternalSister: 1 }));
  assert.equal(f(a, 'fullSister'), '3/4'); assert.equal(f(a, 'paternalSister'), '1/4'); // ½ + ⅙ = ⅔, then radd
  assert.deepEqual(share(a, 'paternalSister').basis, ['fixed', 'radd']);
  const b = ok(inh({ fullSister: 2, paternalSister: 1 }));
  assert.equal(share(b, 'paternalSister').status, 'excluded');
});
test('fara\'id: four wives share a quarter, 1/16 each', () => {
  const r = ok(inh({ wife: 4, fullBrother: 1 }));
  assert.equal(f(r, 'wife'), '1/4'); assert.equal(fracToString(share(r, 'wife').perPersonFraction), '1/16');
});
test('fara\'id: amounts, funeral/debts, bequest capped at one third', () => {
  const r = ok(inh({ son: 1, daughter: 1 }, { estate: { assets: 100000, funeral: 2000, debts: 8000, bequest: 50000 } }));
  assert.equal(r.estate.netBeforeBequest, 90000);
  assert.equal(r.estate.bequestApplied, 30000);
  assert.equal(r.estate.distributable, 60000);
  assert.equal(share(r, 'son').amount, 40000); assert.equal(share(r, 'daughter').amount, 20000);
  assert.ok(r.notes.some((n) => n.code === 'bequestCapped'));
});
test('fara\'id: no estate value → shares only', () => {
  const r = ok(inh({ son: 1 }));
  assert.equal(share(r, 'son').amount, null);
  assert.ok(r.notes.some((n) => n.code === 'noAmounts'));
});
test('fara\'id: unsupported — empty family, only spouse, mushtaraka, grandfather, other relatives', () => {
  assert.deepEqual(inh({}), { status: 'unsupported', reasons: ['noHeirs'] });
  assert.deepEqual(inh({ wife: 1 }).reasons, ['onlySpouse']);
  assert.deepEqual(inh({ husband: 1, mother: 1, maternalBrother: 2, fullBrother: 1 }, { gender: 'female' }).reasons, ['mushtaraka']);
  assert.deepEqual(inh({ mother: 1 }, { unsupported: { grandfather: 1 } }).reasons, ['grandfather']);
  assert.deepEqual(inh({ wife: 1, mother: 1 }, { unsupported: { otherRelatives: true } }).reasons, ['otherRelatives']);
});
test('fara\'id: grandfather/grandmother/other relatives shown as excluded when clearly blocked', () => {
  const r = ok(inh({ father: 1, mother: 1, son: 1 }, { unsupported: { grandfather: 1, grandmother: 1, otherRelatives: true } }));
  assert.equal(share(r, 'grandfather').status, 'excluded');
  assert.equal(share(r, 'grandmother').status, 'excluded');
  assert.equal(share(r, 'otherRelatives').status, 'excluded');
});
test('fara\'id: validation', () => {
  const a = inh({ husband: 1 }, { gender: 'male' });
  assert.equal(a.status, 'invalid');
  assert.equal(inh({ wife: 5 }).status, 'invalid');
  assert.equal(inh({ father: 2 }).status, 'invalid');
  assert.equal(inh({ son: 1.5 }).status, 'invalid');
  assert.equal(inh({ son: 1 }, { estate: { assets: 100, funeral: 80, debts: 40 } }).status, 'invalid');
  assert.equal(inh({ son: 1 }, { estate: { assets: -1 } }).status, 'invalid');
});

// Property test: every supported scenario divides exactly 100% and never throws.
test('fara\'id: exhaustive property — shares always sum to exactly 1', () => {
  let seed = 12345;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  let okCount = 0, refused = 0;
  for (let n = 0; n < 6000; n++) {
    const heirs = {};
    for (const k of HEIR_KEYS) heirs[k] = rnd() < 0.45 ? Math.floor(rnd() * 3) : 0;
    const gender = rnd() < 0.5 ? 'male' : 'female';
    if (gender === 'male') heirs.husband = 0; else heirs.wife = 0;
    heirs.father = Math.min(1, heirs.father); heirs.mother = Math.min(1, heirs.mother); heirs.husband = Math.min(1, heirs.husband);
    const r = inh(heirs, { gender, unsupported: { grandfather: rnd() < 0.1 ? 1 : 0, grandmother: rnd() < 0.1 ? 1 : 0, otherRelatives: rnd() < 0.1 } });
    if (r.status === 'ok') {
      okCount++;
      assert.equal(fracToString(sumFractions(r)), '1', JSON.stringify(heirs));
      for (const h of r.heirs) if (h.fraction) assert.ok(h.fraction.n >= 0);
    } else { refused++; assert.equal(r.status, 'unsupported', JSON.stringify([heirs, r])); }
  }
  assert.ok(okCount > 1000 && refused > 0);
});

console.log(`tools: ${passed} tests passed`);
