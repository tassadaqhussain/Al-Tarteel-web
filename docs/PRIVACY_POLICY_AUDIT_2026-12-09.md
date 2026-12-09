# Privacy Policy content audit — 2026-12-09

**Status: findings only. No policy wording has been changed or published.** Revised legal language needs owner and legal approval first.

Scope: the six sections of `/privacy` (last updated "November 2026") compared with what the repository actually does (`frontend/`, `backend/`). Items marked **Verify** depend on production configuration or infrastructure that is not visible in the repo.

## Summary

| # | Topic | Policy says | Code shows | Severity |
|---|-------|-------------|------------|----------|
| 1 | Account deletion | "you can [delete your data] in your Profile settings" | No self-service deletion exists. The users API only deletes single bookmarks and the daily goal. No delete-user endpoint. | **High (inaccurate)** |
| 2 | Newsletter / daily-ayah email | Not mentioned | `DailySubscriber` stores email, locale, source, status, confirm token. | **High (missing)** |
| 3 | Ask AI | Not mentioned | User prompts are sent to Google Gemini (`generativelanguage.googleapis.com`). Rate limiting keys on the client IP (`x-forwarded-for`). | **High (missing)** |
| 4 | Analytics | "No commercial ad trackers"; "aggregated HTTP status codes and error rates" | (a) First-party visit log: `/analytics/visit` stores a salted SHA-256 of IP+UA per day, landing path and referrer/`utm_source`. (b) Aggregated search-query log (emails stripped). (c) `Analytics.tsx` can load Google Analytics, Plausible or Umami when enabled in admin site settings or env. | **High (incomplete)**. **Verify** which provider is live in production. |
| 5 | Account data collected | "only your email address and an encrypted password hash" | The `User` model also has `name`. Server-side data also includes bookmarks, reading history (`ReadingHistory`), goals and refresh tokens with IP and user-agent. Passwords are bcrypt hashes (hashed, not "encrypted"). | Medium |
| 6 | Local preferences "never leave your device" | localStorage only | Also sets cookies (see 7) and sends data to the API when signed in. The sentence is true for anonymous users only. | Medium |
| 7 | Cookies | Not mentioned | Auth cookies (`httpOnly` access + refresh, `backend/src/auth/auth-cookies.ts`). Translation-preference cookie set via `document.cookie` (`lib/translation-preference.ts`, ~1 year). No consent banner or cookie policy. | Medium |
| 8 | Voice search | Not mentioned | Uses the browser Web Speech API (`lib/voice/speechRecognition.ts`, `lib/hifz/speech.ts`). In Chromium the audio is processed by the browser vendor's cloud. Requires microphone permission. | Medium |
| 9 | Donations | Not mentioned | Stripe checkout (`donations.service.ts`) plus a Google Pay button. Donor email, name and dedication pass through Stripe metadata. A DEMO mode logs the donor email when no Stripe key is set. | Medium. **Verify** what is stored in the DB and what Stripe retains. |
| 10 | Third-party content providers | Quran.com and EveryAyah | Also `audio.qurancdn.com`, `api.qurancdn.com` (word-by-word and reciter data), `api.quran.com`. | Low–Medium. Direct requests expose the visitor IP to these hosts. The policy does not say so. |
| 11 | Contact and feedback forms | Not mentioned | `Feedback` stores name, email, message, optional userId. | Medium |
| 12 | Retention | Not mentioned | No scheduled clean-up found. Refresh tokens expire but are not purged. Reading history is unbounded. Visit and search logs are daily aggregates with no expiry. | Medium |
| 13 | Children's privacy | Not mentioned | A kids/age-mode selector exists (`AgeModeSelector`). No age gate, no statement. | Medium. **Verify** against the target markets. |
| 14 | International transfers | Not mentioned | Gemini (Google), Stripe, CDNs. Hosting region unknown. | **Verify** |
| 15 | Mobile app | Terms intro says "website and mobile applications" | No mobile app exists in this repo. | Low (Terms wording). |
| 16 | Push notifications | Not mentioned | None found: no service worker, web-push or FCM. No disclosure needed today. | None |
| 17 | Dates | "Last updated: November 2026" (hard-coded string) | No effective date. | Low |

## Details

### 1. Deletion (highest priority)
Section 5 says account data can be deleted "in your Profile settings or by contacting us". The Profile page has no such control. `backend/src/users/users.controller.ts` only exposes `DELETE bookmarks/:ayahId` and `DELETE daily-goal`. Database rows cascade on user delete (`onDelete: Cascade` for bookmarks, history, tokens), so the data model supports it. The missing piece is an endpoint plus UI. The new data-control block on the page already says self-service deletion is unavailable and points to the contact email. That is honest, but it contradicts the paragraph above it.

Options: (a) build the endpoint and a confirmed "Delete account" flow, or (b) reword the paragraph to "contact us". Both need approval.

### 2. What the "Clear local reading data" button removes
`DataControlActions.tsx` clears eight persisted-store keys plus `qp-recent-searches`. It does not clear: `theme`, `quranpilot_daily_ayah_subscribed_v1`, `qp_campaign_connections`, or the translation cookie. The button label says "reading data", which fits, but "clear browser data" would be broader. Confirm the intended scope.

### 3. Analytics wording
"No commercial ad trackers" is accurate for ad networks. It is not a complete description of measurement. If Google Analytics is enabled in production it is a third-party tracker in the ordinary sense. Production state must be read from the admin site settings and environment.

### 4. IP addresses
- Visit log: IP is used only inside a salted hash (the policy could say so).
- Refresh tokens: raw IP (max 64 chars) and user-agent are stored per login session.
- AI rate limiting: client IP held in an in-memory map.
- Reverse-proxy and host logs: **Verify** (not in repo).

## What I did not find
Push notifications, ad scripts, social-pixel scripts, a mobile app, or a separate privacy contact. The existing contact address (`CONTACT_EMAIL`) is the only one and is used throughout.

## Suggested next steps (need approval)
1. Decide deletion: build or reword.
2. Add disclosures for: newsletter, Ask AI/Gemini, analytics (actual provider), cookies, voice search, donations/Stripe, forms, third-party hosts.
3. Add retention periods once decided, and implement purging for tokens and history.
4. Add a short children's statement and an international-transfer note after confirming hosting.
5. Replace the hard-coded date with a config value and add an effective date.
