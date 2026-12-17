# Implementation changelog

Branch `ui/ux-audit`, based on `fix/home-previews-404` (PR 36). 17 December 2026.

## Changes

- `proxy.ts`: localized topic pages and `/ur/juz` fall back to the shared route instead of 404.
- `app/feedback`, `app/profile`, `app/(auth)/*`: no raw 5xx bodies as error messages.
- `app/settings/page.tsx`: accessible names and RTL knob direction for switches.
- `app/search/page.tsx`: combobox role; larger "Clear all" target.
- `components/seo/TranslationHubPage.tsx`: per-block text direction.
- `components/SkipLink.tsx` (new), `app/layout.tsx`: skip-to-content link.
- `components/lead/DailyAyahSubscribe.tsx`, `lib/subscribe-prompt.ts` (new): prompt excluded from task pages.
- `components/ai/AskAiFab.tsx`, reading-goal and calculator action bars, `app/globals.css`: Ask AI clears fixed action bars.
- `app/globals.css`: Arabic-script letter-spacing, Urdu truncation, muted text contrast.
- `app/hifz/[number]`, `components/hifz/HifzPracticeSession.tsx`: readable error color.
- `app/not-found.tsx`, `app/error.tsx`: theme accent.
- `components/legal/LegalPrintStyles.tsx`: single h1.
- `app/articles/page.tsx`: heading order.
- `components/ReportMistakeButton.tsx`: tap target.

## Tests added

- `npm run test:ui`: regression tests for the above.
- `npm run test:quran-text -- <app url>`: all-ayah text integrity check.

No dependencies were added. No API, database, auth, calculation or Quran data changes.
