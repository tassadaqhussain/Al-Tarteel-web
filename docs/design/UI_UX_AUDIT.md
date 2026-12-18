# UI/UX audit: findings and fixes

17 December 2026. Findings come from running the production build in a real browser (103 routes) plus scripted user journeys. All items below are fixed on branch `ui/ux-audit`. Open items are listed at the end.

| Priority | Page / section | Issue | User impact | Fix | Verification |
|---|---|---|---|---|---|
| P0 | Footer / navigation in ur, ps, fa | Links to `/ps/manzil`, `/ps/4-quls`, `/fa/manzil`, `/fa/4-quls`, `/ur/juz` returned 404 | Readers in three languages hit a dead end from every page | Locale router serves the shared page when no hand-built one exists (`proxy.ts`) | Crawl of 2,025 links: 0 failing; unit test |
| P1 | Feedback, login, register, reset password, profile | On a server error the raw response body was shown as the error message (feedback displayed `{}`) | Meaningless or technical error at the moment something went wrong | Show the existing localized message for 5xx | Reproduced and re-tested in browser; unit test |
| P1 | Reading goal, mobile | Ask AI button covered the right side of **Continue** | Tapping the primary action opened the chatbot | Ask AI lifts above any fixed mobile action bar | Hit-tested at three points; also checked both calculators |
| P1 | Settings | Three switches had no accessible name; knob direction was not mirrored for RTL | Screen-reader users heard only "switch, off" | Named from the existing row labels; RTL transforms added | axe clean; toggled and reloaded (RTL knob by code review) |
| P1 | Search (all locales) | `aria-expanded` on a plain textbox | Invalid ARIA; suggestions not announced as a combobox | `role="combobox"` | axe clean |
| P1 | Urdu / Pashto / Persian translation hubs | Whole page, including header, footer and English copy, forced to RTL | Mirrored navigation; punctuation at the wrong end of English sentences | Direction is decided per text block | Computed styles + screenshot comparison |
| P1 | All ur / ps / fa / ar pages | Latin `tracking-*` utilities applied letter-spacing to Arabic-script text | Broken or loosened letter joining in headings and labels | One `:lang()` rule in `globals.css` | Computed-style scan of 13 pages: 0 occurrences |
| P1 | Hifz, feedback (dark) | Error text was dark red on a dark red surface (about 2:1) | Error messages unreadable at night | Use the semantic `text-danger` token | axe + code review |
| P2 | Urdu pages | Truncated labels clipped Nastaliq glyphs (23px of text in a 16px box) | Cut-off Urdu characters | Clip horizontally only | Scan: 0 clipped labels |
| P2 | Email prompt | Slide-in appeared over forms, calculators, Hifz, Settings and the 404 page | Covered about a third of a phone screen mid-task | Not shown on task, legal or error pages | Screenshot comparison; unit test |
| P2 | All pages | No skip-to-content link | Keyboard users tab through the header on every page (WCAG 2.4.1) | Localized skip link in 21 languages | Keyboard test |
| P2 | Reader, light theme | Muted text on the selected surah row measured 4.41:1 | Below WCAG AA for small text | Muted token darkened | axe contrast clean in Light, Sepia, Dark, Kids, Easy Read |
| P2 | Privacy, Terms, Sources | Print-only masthead added a second `<h1>` | Ambiguous document outline | Masthead is a paragraph | One h1 on every scanned page |
| P2 | Articles | Heading level jumped from h1 to h3 | Broken outline for screen-reader navigation | Added the missing h2 (visually hidden) | axe clean |
| P3 | 404, error, search | Primary buttons still used the retired green | Off-theme next to the teal interface | Theme accent tokens | Screenshot comparison |
| P3 | Verse pages, search | "Report a mistake" and "Clear all" were 16px tall | Hard to tap | 32px minimum height | Code review + build |
| P3 | Auth pages | Logo alt text repeated the adjacent wordmark | Brand name announced twice | Logo marked decorative | axe clean |

## Checked and left alone

These were on the brief and already work well, so they were not changed:

- Layout at every tested width: no horizontal overflow on any public page.
- Quran text: all 6,236 ayahs render identical to the source (see ARABIC_TYPOGRAPHY_AUDIT.md).
- Audio: keeps playing across client-side navigation, one stream at a time, no autoplay.
- Menu drawer: traps focus, closes on Escape, returns focus to the menu button.
- Contact form: keeps the typed message and shows a clear error when sending fails.
- Zakat calculator: all inputs labelled, numeric keyboards on mobile.
- Search: results, counts, suggestions and empty state.

## Open items (not changed)

| Priority | Item | Why it was not changed |
|---|---|---|
| Decision | `/donate`, `/donate/checkout`, `/donate/success` return 404 although the pages exist in code | May be intentionally switched off; enabling payments is a product decision |
| P2 | Search finds nothing for words the translation spells with diacritics (`surah` vs `sūrah`) | Backend change (accent-insensitive search), outside a frontend UI pass |
| P2 | 23 titles over 65 characters, 16 descriptions over 165 | SEO changes need "IMPLEMENT APPROVED FIXES" per CLAUDE.md; see SEO_AUDIT.md |
| P2 | No ESLint config file, so lint cannot run | Introducing a lint config is a repo-wide decision |
| P3 | `landmark-unique` on 11 pages, `region` on 5 (axe, moderate) | Real but low impact; needs per-page landmark naming |
| P3 | Language chips on Settings are 30px tall | Passes AA (24px); below the 44px aspiration |
