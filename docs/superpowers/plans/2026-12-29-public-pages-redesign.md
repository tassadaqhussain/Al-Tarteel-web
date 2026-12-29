# Public Pages Redesign Implementation Plan

**Goal:** Public pages share the home page's look.
**Spec:** docs/superpowers/specs/2026-12-29-public-pages-redesign-design.md

## Global Constraints
- No change to copy, hrefs, routes, metadata, JSON-LD or Quran text.
- One h1 per page; its id and text stay as they are.
- Kids, easy-read and dark modes keep working.

## Tasks
1. `app/globals.css`: home palette site-wide; deep teal `.qp-site-footer`; gold card hover.
2. `components/page/PageHeading.tsx`: {eyebrow?, title, titleId?, lang?, dir?, intro?, aside?, children?}.
3. Hero components use it: Tool, Legal, Learning, Surahs, ReadingJourney, Collection.
4. Inline headings use it: juz, search, articles, feedback, hifz, tajweed, about, contact,
   transliteration, translation hubs, locale home, quran-in-year, reciter profile, my-quran.
5. Verify: tsc, seo:test, build; screenshots desktop and 390px; h1 count 1 per page.

## Review Focus
- Long or right-to-left titles wrap without overflow.
- Dark mode text stays readable on the new band and footer.
- Phone width has no horizontal scroll.
