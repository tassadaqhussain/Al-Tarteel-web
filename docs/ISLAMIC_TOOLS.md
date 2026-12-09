# Islamic tools: calculation rules (needs scholar review before launch)

Code: `frontend/src/lib/tools/zakat.ts`, `inheritance.ts` (pure, no I/O, no network). Tests: `npm run test:tools` (37 cases incl. a 6,000-scenario property check that shares always sum to exactly 1).

## Zakat
- Rate 2.5% of net zakatable wealth. Nisab by gold 87.48 g, by silver 612.36 g; the user picks the method (silver = lower).
- Hawl (one lunar year) is confirmed by the user, never assumed.
- Zakatable: cash/bank/wallets, gold & silver by purity x user-entered price, trade stock and receivables, shares/funds/property for sale at market value, money lent that is expected back, other.
- Personal-use jewellery: user toggle (default counted).
- Deductions: only debts/bills due within the coming year.
- Not covered: crops, livestock, mining/treasure, zakat al-fitr.
- Prices: no price API exists in the repo. The user enters gold/silver price per gram; the page shows when they entered it. Without prices the result is "incomplete" (never an invented figure).

## Inheritance (fara'id)
Funeral costs and debts first; bequest capped at 1/3 of the remainder. One generation per relation: spouse, parents, sons/daughters, son's children, full/paternal/maternal siblings. Fixed shares per 4:11, 4:12, 4:176, residue 2:1, hajb, awl (proportional reduction), radd (to non-spouse fixed-share heirs; schools differ), Umariyyatayn.
Refused (status "unsupported", no figures): empty family, spouse only, grandfather/grandmother not clearly blocked, other relatives with no residuary, Mushtaraka.
Verse-to-relation mapping in `HEIR_REFS` is also pending scholar review.

## Privacy
All computation is client side. Inputs live in `localStorage` (`qp-tools-zakat-v1`, `qp-tools-inheritance-v1`); optional history (`qp-tools-history-v1`) stores result summaries only, off by default.

## Live metal prices
`frontend/src/app/api/tools/metal-prices/route.ts` returns gold and silver per gram for a currency code (`?currency=PKR`). Only the code is sent; nothing is logged; 60 s server cache; Retry-After honoured.
1. AlyawmGold public API for the currencies it lists (AED, SAR, KWD, QAR, BHD, OMR, JOD, SYP, EGP, TRY, LBP, IQD, YER, EUR, USD). Terms: attribution link, respect cache limits, no bulk copying.
2. XAUS public API (free, no key, attribution appreciated, cache >= 60 s) for any other ISO currency. Gold per gram comes from `unit=gram`; its silver is USD per troy ounce only, so silver per gram = silver_usd_oz / 31.1034768 x the provider's `fx_rate` (the UI says it is converted).
Neither provider states a storage-retention limit or a formal licence; XAUS asks high-volume (>10,000 requests/day) users to contact them. MeltValue was rejected: no documented API and its terms forbid reproduction without permission. Prices are indicative spot, not dealer quotes. Changing currency clears prices so an old-currency price is never reused. A currency neither provider supports stays manual.
