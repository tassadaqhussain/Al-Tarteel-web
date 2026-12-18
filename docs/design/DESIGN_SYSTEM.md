# QuranPilot design system

This documents what the code uses today. Source of truth: `frontend/src/app/globals.css` and `frontend/tailwind.config.ts`. Product-level rules: `docs/DESIGN_STANDARDS.md`.

## Color tokens

Raw RGB channels in `--c-*`, consumed through Tailwind (`bg-surface`, `text-ink-muted`, `border-line`).

| Role | Token | Light | Dark |
|---|---|---|---|
| Page background | `--c-bg` | 250 247 241 | 16 27 32 |
| Surface | `--c-surface` | 255 253 250 | 24 39 44 |
| Text | `--c-ink` | 23 45 61 | 242 240 233 |
| Muted text | `--c-ink-muted` | 93 104 112 | 150 166 169 |
| Border | `--c-line` | 222 216 205 | 48 67 74 |
| Accent / primary action | `--c-accent` | 0 109 112 | 69 185 179 |
| On accent | `--c-accent-contrast` | 255 255 255 | 8 30 31 |
| Gold (ornament) | `--c-gold` | 181 139 62 | 198 163 99 |
| Errors | `--c-danger`, `--c-danger-surface` | 185 28 28 / 254 242 242 | 248 113 113 / 55 24 24 |

Kids, Easy Read and the reader's Sepia theme override these. Admin has its own palette.

## Rules

- Use semantic tokens. No raw `emerald-*`, `rose-*` or hex values for interface states.
- Primary button: `bg-[var(--accent)] text-[var(--accent-contrast)]`.
- Error text: `text-danger`, on `bg-danger-surface` if boxed.
- Muted text must hold 4.5:1 on `surface-3`, not only on white.

## Typography

- Interface: Figtree / Inter. Headings on content pages: Libre Baskerville (`font-serif`).
- Quran text: Amiri family (`font-arabic`). Never restyle for layout reasons.
- Arabic-script languages get `letter-spacing: normal` globally. Do not fight it.
- Urdu needs vertical room. Never combine Urdu text with a tight fixed height and `overflow-hidden`.

## Layout and interaction

- Spacing: Tailwind's 4px scale.
- Use logical properties (`ps-*`, `ms-*`, `start-*`); mirror transforms with `rtl:`.
- Touch targets: 44px for primary controls, never below 24px.
- A fixed mobile action bar must carry `data-mobile-action-bar` so floating buttons move out of its way.
- Pages where the email prompt must not appear: add the route to `lib/subscribe-prompt.ts` or render `data-no-subscribe-prompt`.
- Every page renders one `<main>` and one `<h1>`.
- Error messages from 5xx responses are never shown raw; use the localized fallback.
