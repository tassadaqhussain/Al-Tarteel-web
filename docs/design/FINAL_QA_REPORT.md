# Final QA report

17 December 2026, branch `ui/ux-audit`, production build.

## Coverage

| | |
|---|---|
| Routes tested | 103 |
| Public routes with screenshots at 3 sizes + axe in 2 themes | 81 |
| Blocked: sign-in required (admin, My Quran, bookmarks, profile) | 19 |
| Blocked: 404 in the build (donate) | 3 |
| Internal links crawled | 2,025 |
| Ayahs verified against source text | 6,236 / 6,236 |

## Issues

| Priority | Found and fixed |
|---|---|
| P0 | 1 |
| P1 | 7 |
| P2 | 6 |
| P3 | 3 |
| **Total** | **17** |

Open items are listed at the end of UI_UX_AUDIT.md.

## Checks run

| Check | Result |
|---|---|
| Production build | Pass |
| Type check (`tsc --noEmit`) | Pass |
| Existing test suites (8) | Pass |
| New `test:ui` | Pass |
| New `test:quran-text` | Pass, 0 differences |
| Lint | **Could not run**: the repo has no `eslint.config.*` |
| Console errors across all routes | None |
| Broken internal links | 0 (was 5) |
| Horizontal overflow, 19 sizes | None |
| axe critical | 0 (was 2 rules on 7 pages) |
| Audio: persists across navigation, single stream, no autoplay | Pass |
| Reader contrast in Light, Sepia, Dark, Kids, Easy Read | Pass |

## Not verified

- Anything behind sign-in: bookmarks, notes, synced progress, profile, admin.
- Donations and payments.
- Real devices, Safari, Firefox. Testing was Chrome on macOS.
- Screen readers with a human listener.
- Voice search and microphone-based Hifz practice.
- Offline behavior and audio downloads.
- INP and real-user performance.
- Visual review by eye covered the main templates on desktop and mobile, not every one of the 81 pages at every size (see PAGE_COVERAGE.md).
