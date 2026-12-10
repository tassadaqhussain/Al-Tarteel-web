# Email Studio

The admin email workspace at `/admin/email`. It replaces the single "Users & Email" page.

## What existed before (audit)

| Area | Before |
| --- | --- |
| Page | `/admin/email` rendered `UsersEmailManager`: SMTP form, layout picker, template list, plain-text compose, recipient checkboxes (all selected by default). |
| Sending | `POST /admin/mail/send` looped over recipients inside the request. No queue, log, retry, unsubscribe link, consent or suppression. |
| Templates | `mail_templates` (layout, subject, body, button). Starters were re-created whenever the list loaded, so deleting one did not stick. Previews were a React copy of the server layouts. |
| SMTP | `mail_settings` singleton or environment variables. Password sealed with `CryptoProvider`; STARTTLS required except on localhost. |
| Other mail | Sign-in codes, feedback notices and daily-subscription confirmations use the same `MailService`. |
| Related | `campaigns` are in-app and social ads; their email channel only generated copy. `daily_subscribers` is a double opt-in list. |
| Missing data | Users have no language field and listening is not tracked on the server. |

Preserved: SMTP settings, saved templates (read as blocks; their columns are untouched until edited), the eight layouts, starter templates and the other senders.

## Architecture

- `backend/src/email-studio/`: content (design format, sanitizer, variables, renderer), audience, campaigns, delivery queue, automations, reports, settings, and a worker that runs every 15 seconds.
- Queue: one `email_messages` row per recipient. Rows are claimed before sending, retried with exponential backoff, and never auto-resent if a send was interrupted.
- Frontend: `frontend/src/components/admin/email-studio/`, API client `frontend/src/lib/email-studio-api.ts`.
- The Campaigns module can turn an ad into an email draft ("Create email from this campaign").

## Migration

`backend/prisma/migrations/20261210150000_email_studio/migration.sql` only adds columns and tables and is safe to run repeatedly. `docker-entrypoint.sh` applies it on start.

## Routes

`/admin/email` plus `/compose`, `/templates`, `/templates/[id]`, `/audience`, `/history`, `/automations`, `/analytics`, `/settings`.

## API (prefix `/api/v1`)

Admin only, under `/admin/email-studio`:

| Area | Endpoints |
| --- | --- |
| General | `GET meta`, `overview`, `analytics`, `verse`; `POST render` |
| Templates | `GET/POST templates`; `GET/PUT/DELETE templates/:id`; `POST templates/:id/duplicate` |
| Audience | `GET audience`; `POST audience/resolve`, `consent`; `GET/POST/DELETE segments`, `imports`, `suppressions` |
| Campaigns | `GET/POST campaigns`; `POST campaigns/from-ad/:adId`; `GET/PATCH/DELETE campaigns/:id`; `GET :id/review`, `:id/preview`; `POST :id/duplicate`, `test`, `send`, `schedule`, `unschedule`, `cancel`, `retry` |
| History | `GET messages`, `messages/:id`; `POST messages/:id/retry` |
| Automations | `GET automations`; `PATCH automations/:key` |
| Settings | `GET settings`, `settings/domain-check`, `settings/audit`; `PATCH settings/{smtp,sender,branding,delivery,tracking,domain}`; `POST settings/smtp/{verify,test}` |

Public, authorized by signed token or webhook signature: `GET/POST /email/unsubscribe`, `GET/POST /email/preferences`, `GET /email/open`, `GET /email/click`, `POST /email/webhooks/events`.

Removed: `/admin/mail/status`, `/admin/mail/settings`, `/admin/mail/templates*`, `/admin/mail/send`.

## Configuration

SMTP credentials are entered under Email Settings → Providers (or the existing SMTP environment variables). Optional variables, in `backend/.env`: `PUBLIC_API_URL`, `EMAIL_LINK_SECRET`, `EMAIL_WEBHOOK_SECRET`, `EMAIL_WORKER_ENABLED`, `EMAIL_WORKER_INTERVAL_MS` (see `backend/.env.example`).

| Provider | Credential needed |
| --- | --- |
| Gmail | Account address and app password (about 500 a day) |
| Amazon SES | SES SMTP username and password, verified domain |
| Resend | Username `resend`, API key |
| Brevo | SMTP login and SMTP key |
| SendGrid | Username `apikey`, API key |
| Mailgun | Domain SMTP credentials |

## Behaviour changes to know about

- Marketing email needs recorded consent by default, so **eligible recipients is zero until consent is recorded**. Record it under Audience, only for people who agreed.
- "Registered users" now includes accounts that sign in with an emailed code.
- Changing the SMTP host or username requires re-entering the password.
- Test emails go only to the signed-in admin.
- Custom HTML blocks can be added only by admins listed in `ADMIN_EMAIL` / `ADMIN_EMAILS`.
- Quran verse blocks take their text from the database; it cannot be typed over.

## Limitations

- Providers are SMTP presets; there are no provider API integrations.
- Webhooks use one generic signed format. Provider-native events need a relay. Without webhooks, "delivered" is unavailable and later bounces are not seen.
- Images are added by URL; there is no upload.
- Sign-up has no marketing opt-in checkbox. Recipients can subscribe from the preferences page linked in emails.
- "Listeners" means users with a listening goal. The language filter only has data where a language was recorded.
- Audience filtering runs in memory, which suits thousands of users, not millions.
- Rendering uses table-based inline HTML but has not been checked in real Gmail, Outlook or Apple Mail.

## Tests

`cd backend && npx jest` covers the sanitizer, personalization, rendering, eligibility, delivery rules, signed links and the CSRF check.

The screens were checked by hand in a browser against a local database and a mail sink that never relays: desktop, tablet and phone widths, keyboard block reordering, send, schedule, history, automations and "Create email from this campaign". A real mail client, a real SMTP provider and a screen reader have not been tried.
