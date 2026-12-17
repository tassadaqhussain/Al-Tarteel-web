# Accessibility audit

Target: WCAG 2.2 AA. Automated: axe-core with `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa, best-practice` on every accessible route, in light and dark. Manual (scripted keyboard and hit tests): skip link, menu drawer focus management, Settings switches, form failure states.

## Fixed

- Unnamed switches on Settings (critical)
- Invalid ARIA on the search field, all locales (critical)
- Unreadable error text in dark mode on Hifz and Feedback (serious)
- 4.41:1 muted text on the selected surah row (serious)
- Missing skip link
- Heading level skip on Articles; duplicate h1 on legal pages
- Redundant logo alt text on auth pages

## Remaining (axe, moderate)

- `landmark-unique` on 11 pages
- `region` (content outside a landmark) on 5 pages

## Not verified

Automated checks find a minority of accessibility problems. **No claim of WCAG conformance is made.** Not done: VoiceOver / NVDA / TalkBack sessions, Quran recitation pronunciation by screen readers, 200% text-only zoom, testing with disabled users, signed-in screens.
