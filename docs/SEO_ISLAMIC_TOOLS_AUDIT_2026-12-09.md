# QuranPilot Islamic Tools: SEO / AEO / GEO audit and plan

Date: 2026-12-09. Mode: **read-only audit** (per `CLAUDE.md` / `docs/SEO_INSTRUCTIONS.md`). No code was changed.
Scope: `/tools`, `/tools/zakat-calculator`, `/tools/inheritance-calculator`, guide and methodology pages, educational articles, `/llms.txt`.

## 0. Status of the target routes

`frontend/src/app/tools` **does not exist yet**. The Zakat/Inheritance calculators session owns it and has not created routes. This plan is therefore written against the existing architecture, and every route below is a *proposal*. Nothing here may be described as live.

## 1. Google guidance verification (SEO_INSTRUCTIONS §23)

| Item | Checked | Result |
|---|---|---|
| Google crawlers overview | developers.google.com/search/docs/crawling-indexing/overview-google-crawlers | Common crawlers always respect robots.txt for automatic crawls. The page does not describe Google-Extended; **unverified here**. |
| FAQ rich results | Search Central "Latest documentation updates" (latest entry 2026-12-09) | Changelog says FAQ rich results were **deprecated May 2026** and FAQ docs removed June 2026. Treat `FAQPage` as **no longer a Google rich-result feature**. The FAQ guide itself was not read. |
| Supported structured data gallery | search-gallery page | Article, Breadcrumb, Organization, Software app are listed. **`WebApplication` is not listed**; Practice problem removed Jan 2026. |
| OpenAI crawlers | developers.openai.com/api/docs/bots (via search results, not the live page) | OAI-SearchBot = ChatGPT search; GPTBot = training; ChatGPT-User = user-initiated fetch, robots.txt may **not** apply. OAI-AdsBot added Apr 2026. Needs a read of the live page before implementation. |
| Perplexity | docs.perplexity.ai (via search results) | PerplexityBot should be allowed in robots.txt for inclusion; Perplexity-User generally ignores robots.txt. Cloudflare has publicly alleged undeclared crawlers. |
| Bing | Bing crawler help page | **Not readable** with the fetch tool. Bingbot behaviour must be confirmed manually. |

Access limits: no Search Console, GA4 or live-HTML access in this session. Fix for the outdated rule: see §6 (FAQ markup).

## 2. Existing architecture (confirmed from code)

- **Metadata**: `buildPageMetadata()` in `src/lib/seo.ts` gives title, description, canonical, robots (index/noindex via `noIndex`), OG/Twitter, and hreflang only when `alternatePath` or `hreflangLanguages` is passed. Single-locale pages correctly emit no hreflang.
- **JSON-LD**: `JsonLd` (escapes `<`), helpers `websiteJsonLd`, `organizationJsonLd`, `breadcrumbJsonLd`, `faqJsonLd`, `articleJsonLd`, `softwareApplicationJsonLd`. `Breadcrumbs` renders a visible trail plus BreadcrumbList.
- **Articles**: `src/lib/articles.ts`, route `/articles/[slug]`; `articleJsonLd` uses an Organization author (no fabricated person). Locale prefixes (`/ur`, `/ps`, `/fa`) are rewritten by `proxy.ts`.
- **Sitemaps**: index `/sitemap.xml` → `/sitemaps/{core,surahs,content,locales,ayahs-*}.xml` generated from `src/lib/sitemap-data.ts` (static lists, `hreflang` alternates, truthful lastmod via `content-lastmod`).
- **robots.ts**: `*` allow, disallow `/admin`, `/api/`, donate checkout, `?returnUrl=`. Search/answer crawlers named explicitly; training crawlers (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot) blocked unless `ALLOW_AI_TRAINING=true`. This already separates search from training.
- **llms.txt**: `public/llms.txt` already exists (static, hand-maintained, lists the sitemap files).
- **Tests**: `test:seo-unit` (`scripts/test-seo.cjs`, loads TS through the `typescript` transpiler), `check:hreflang`, `test:content-integrity`, `scripts/test-seo-http.mjs` (live), `.github/workflows/seo-ci.yml`.
- **Locales**: `CONTENT_LOCALES` = en, ur, ps, fa. Policy comment in `content-locales.ts`: a locale gets an indexed URL only when genuinely different in that language.
- **Analytics**: `src/lib/analytics.ts`, GA4 / Plausible / Umami, Consent Mode, `sanitizeUrl`/`sanitizeText`; generic `track*` helpers.

## 3. Findings

| # | Category | Pri | Finding |
|---|---|---|---|
| F1 | CONFIRMED | P2 | `faqJsonLd` exists; FAQ rich results are deprecated per Google's changelog. FAQ markup is harmless but has no Google benefit; keep it optional and only for visible Q&A. Do not rely on it for SEO. |
| F2 | CONFIRMED | P2 | No `WebApplication` helper. Google lists "Software app" (`SoftwareApplication`/`MobileApplication`/`WebApplication` per its docs). Confirm accepted subtype before use; the existing `softwareApplicationJsonLd` is site-wide and uses fixed `offers: 0 USD`. |
| F3 | CONFIRMED | P2 | `articleJsonLd` has no `dateModified`, no `inLanguage` param (hardcoded `en`), so reviewed/updated dates cannot be expressed truthfully. Needs optional `dateModified`. |
| F4 | CONFIRMED | P3 | `robots.ts` has no rule for `OAI-AdsBot` or `Perplexity-User`; `ChatGPT-User` and `Perplexity-User` may ignore robots.txt regardless. Document, do not rely on robots.txt for those. |
| F5 | CONFIRMED | P2 | Sitemap lists are hand-built per section; new `/tools/*` entries need a new group in `sitemap-data.ts` (outside calculator files). Result/history URLs do not exist yet; none may be added. |
| F6 | NEEDS VERIFICATION | P2 | Whether `ALLOW_AI_TRAINING` is set in production and what Google-Extended/Applebot-Extended currently control. |
| F7 | NEEDS VERIFICATION | P2 | Existing `test-seo.cjs` tests cover hreflang/sitemaps for surahs; no checks for duplicate titles, JSON-LD validity or no-JS content exist. |
| F8 | PRODUCT | P1 | Calculators involve religious rulings (nisab, shares). Pages must state rules are **unreviewed by a qualified scholar** until a verified reviewer exists; no invented reviewer, authority or fatwa claim. |

## 4. Route plan and keyword-to-page mapping

Only routes with distinct value. English only at launch; no `/ur|/ps|/fa` copies until fully, naturally translated.

| Route | Intent | Primary topics (no volume claims) | Type |
|---|---|---|---|
| `/tools` | Hub of tools | Islamic calculators | CollectionPage |
| `/tools/zakat-calculator` | Calculate zakat on wealth | zakat calculator, nisab, zakat on gold/silver/savings | Calculator (client widget) + server-rendered explanation |
| `/tools/inheritance-calculator` | Estimate fixed shares | Islamic inheritance calculator, faraid | Calculator + server-rendered explanation |
| `/tools/zakat-calculator/guide` | How to use, inputs, examples | | Article/WebPage |
| `/tools/zakat-calculator/methodology` | Formulas, nisab sources, assumptions, limits, review status | | WebPage |
| `/tools/inheritance-calculator/guide` and `/methodology` | same | | |
| `/articles/...` (existing system) | Educational: what is zakat, who receives it, what is nisab; basics of faraid | | Article |

Do **not** create standalone gold/silver/business/Pakistan/Hanafi pages unless each carries unique substantive content (worked examples, differing sources, jurisprudential differences written from cited sources and flagged for human review). Default: sections on the main page.
Private result or saved-history URLs: `noindex, nofollow`, excluded from sitemaps, disallowed from nothing that hides the noindex from crawlers (disallow ≠ noindex; prefer noindex meta on a crawlable URL and avoid query-param result URLs).

## 5. Metadata and JSON-LD plan

Per page: unique title and description via `buildPageMetadata`, self-canonical, OG default image or tool image, `alternatePath` omitted (single locale). Breadcrumbs via `Breadcrumbs` (Home > Tools > Page).

| Page | JSON-LD |
|---|---|
| all | `Organization` (site-wide, already), `WebSite` (already), `BreadcrumbList` |
| `/tools` | `CollectionPage` + `ItemList` |
| calculators | `WebPage` + `WebApplication` (name, url, applicationCategory `FinanceApplication` or `UtilityApplication`, `offers` price 0 only because it is free, **no** aggregateRating/review) |
| guides/articles | `Article`/`TechArticle` with Organization author; `dateModified` only if truly modified; **no** `reviewedBy` / `Person` unless a real verified person is supplied |
| visible Q&A | `FAQPage` optional, only for questions visible verbatim (no Google rich result expected, F1) |

## 6. Robots, crawler policy and sitemap

- Keep `/tools/**` crawlable. Allow Googlebot, Bingbot, OAI-SearchBot, PerplexityBot (already named). Keep `ChatGPT-User`/`Claude-SearchBot` allowed; note robots.txt may not bind user-initiated fetchers.
- **AI training is a separate decision** controlled by `ALLOW_AI_TRAINING` (default blocked: GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot). Needs owner decision; no change proposed.
- Sitemap: add a `tools` sitemap group with the 3 hubs plus guide/methodology pages with truthful `lastmod`; update `SITEMAP_NAMES` and index; exclude result/history/query URLs.
- `llms.txt`: extend the existing file with a Tools section and a note that tool results are estimates, unreviewed by a scholar. It is a convention without any confirmed ranking or citation effect; no promises.

## 7. Multilingual

English only initially. Urdu/Pashto/Persian pages only if fully human-quality translated (religious terms reviewed). Until then no prefixed routes, no hreflang, no sitemap alternates. Existing `hreflangAlternates` handles the later case with reciprocal links and x-default.

## 8. Analytics and privacy plan

Use existing GA4 wrapper only. Allowed anonymous events: `tool_view`, `calculator_start`, `calculator_complete` (parameters: `tool`, `ui_locale`, `method` enum, e.g. hanafi/standard), `guide_click`. **Never** send amounts, asset values, currency selections combined with values, family members/relations, estate size, names, free text, or URL parameters containing inputs. Calculator state lives in client memory/local storage only; no query-string state (avoids parameter URL space and leakage). Add a unit test that scans event payload builders for forbidden keys. Search Console/Bing: verification and sitemap submission are manual, not part of code.

## 9. Performance and accessibility

Explanatory content server-rendered; widget as a client component loaded within the page (lazy for below-the-fold). Reserve widget height to avoid CLS; labelled inputs, keyboard operable, results in an `aria-live` region; RTL-ready when localized. Measure with Lighthouse after build; no claims before that.

## 10. Test plan (new, added to existing setup)

Extend `scripts/test-seo.cjs`, `check-hreflang.cjs`, or add `scripts/test-seo-tools.cjs` (registered in `package.json` and `seo-ci.yml`): required metadata per tool route, no duplicate titles/descriptions, canonical equals self, JSON-LD parses and has required keys with no forbidden types (`AggregateRating`, `Review`, `reviewedBy` without data), FAQPage questions present in rendered text, sitemap contains exactly the indexable tool URLs with no result URLs, no hreflang for single-locale pages, robots rules for named crawlers and training toggle, analytics payload privacy test, and a no-JS check (fetch built HTML: headings and body text present).

## 11. Risks and limits

- Calculation rules and nisab/share content are religious interpretation. This work will not author rulings; page text must be supplied or approved by the calculators session/owner and marked unreviewed.
- No ranking, snippet or AI-citation outcomes are promised.

## 12. Implementation order after approval

1. SEO helpers in new files (`lib/seo/tools.ts`: `webApplicationJsonLd`, tool metadata builders), `articleJsonLd` optional `dateModified`/`inLanguage`.
2. Per-route `layout.tsx`/`page.tsx` metadata and JSON-LD wrappers coordinated with the calculators session.
3. Content pages (guide, methodology, articles), `/tools` hub.
4. Sitemap group, robots review, `llms.txt`.
5. Analytics wrapper, tests, build.

## 13. Decision requested

Reply **IMPLEMENT APPROVED FIXES** to proceed, plus any exclusions. Open questions: AI-training crawler policy; whether a verified scholar reviewer exists (default: none, pages labelled unreviewed); whether the owner wants Urdu/Pashto/Persian later.

---

## 14. Implementation record (user approved "IMPLEMENT APPROVED FIXES", 2026-12-09)

Added (none of the calculator session's files were touched):
- `frontend/src/lib/seo/tools.ts`: page registry, `toolMetadata`, `toolJsonLd`, `toolPrivateMetadata` (noindex), `webApplicationJsonLd`; no reviewer/rating/Person data.
- `frontend/src/lib/seo/tools-analytics.ts`: allow-list-only anonymous events (`trackToolEvent`).
- `frontend/src/components/tools-content/ToolContentLayout.tsx`: server-rendered shell + "not reviewed by a scholar" notice.
- Pages: `/tools`, `/tools/zakat-calculator/guide`, `/tools/zakat-calculator/methodology` (text restates only rules R1-R8 from `lib/tools/zakat.ts`).
- `sitemap-data.ts`: tool URLs in the `core` sitemap (single-locale, no alternates). `public/llms.txt`: Tools section with the unreviewed caveat. `robots.ts`: comments only (policy unchanged).
- `proxy.ts`: `tools` added to `SHARED_SECTIONS` so the language banner's `/ur/tools` links do not 404 (they render the English page; canonical stays English, no hreflang).
- `scripts/test-seo-tools.cjs` + `npm run test:seo-tools` + `seo-ci.yml` step.

Hand-offs / not done:
- `/tools/zakat-calculator` and `/tools/inheritance-calculator` pages belong to the calculators session; they must use `toolMetadata(key)` + `<JsonLd data={toolJsonLd(key)} />` and `<Breadcrumbs withJsonLd={false}>`. Until they exist `test:seo-tools` fails on purpose (set `TOOLS_ALLOW_MISSING_ROUTES=1` to bypass temporarily).
- Inheritance guide/methodology pages not written (no rules source yet).
- Supporting educational articles (what is zakat/nisab/faraid) not written: they are religious content that must come from or be reviewed by a qualified human; no rulings were generated.
- No FAQPage emitted (no visible Q&A; no Google rich result per F1).
