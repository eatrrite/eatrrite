# Eat Rrite

Next.js site and admin for www.eatrrite.com. What is left to do: `docs/tasks.md`.

## Setup

1. `bun install`
2. Copy `.env.example` to `.env.local` and fill it in. The notes for each name are in that file.
3. `bun run dev`

Checks: `bun run lint`, `bun test`, `bun run build`.

**Test a booking** (Razorpay test keys only): open `/book`, pay with Visa `4100 2800 0000 1007`, any future expiry, any CVV, any 4 to 10 digit OTP, then answer the questionnaire.

## Stack

| Part | Choice |
| --- | --- |
| App | Next.js 16 (App Router, `cacheComponents`), TypeScript, Bun, on Vercel |
| UI | Tailwind CSS 4, shadcn (Base UI), Framer Motion; Font Awesome on the site, Lucide in the admin |
| Database, admin sign-in | Neon Postgres, Neon Auth |
| Payments | Razorpay Standard Checkout and webhook |
| Meet links | Google Apps Script (`apps-script/Code.gs`) |
| Messages | nodemailer over Gmail SMTP; WhatsApp through Kapso (`docs/whatsapp.md`) |
| Copy and blog | Cosmic CMS |

## Accounts

Mukta's account for everything is marketing.eatrrite@gmail.com: admin login, Cosmic (bucket `eatrrite-production`), email sender and Google tools. Keys are only in `.env.local` and Vercel. The Apps Script still runs on Farhan's Google account.

**Move the Apps Script:** new project on the marketing account, paste `apps-script/Code.gs`, add the Google Calendar API service and the Script Property `SECRET`, deploy as a web app (execute as me, anyone can access). Put the new `APPS_SCRIPT_URL` and `APPS_SCRIPT_SECRET` in Vercel and `.env.local`, test one Meet link, then remove the old deployment.

**Change the admin email:** add the new one to `ADMIN_EMAILS`, sign up at `/admin/signup`, then remove the old one.

## Environment

- Set the names in `.env.example` on Vercel (Production) too, then redeploy.
- Never on Vercel: `COSMIC_WRITE_KEY` and `WHATSAPP_TOKEN`. Only scripts use them.
- Google Search Console is verified by the `google-site-verification` TXT record in DNS. Never delete that record.
- Questionnaire reminders are off by default. To turn them on, set `CRON_SECRET` and have a scheduler call `GET /api/cron/questionnaire-reminders` every 15 minutes with `Authorization: Bearer <CRON_SECRET>`.
- Razorpay webhook: `/api/payments/webhook`, events `payment.captured` and `order.paid`.
- Cosmic webhook: `/api/cms/revalidate`, header `x-webhook-secret`, resource `objects`, events created, edited and deleted, payload off.

## Database

New database: enable Auth in the Neon Console, set `DATABASE_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET` and `ADMIN_EMAILS`, run `bun run db:migrate`, then sign up at `/admin/signup`. Password reset also needs the site as a trusted domain and an email provider in Neon Auth.

- `001_initial.sql` builds everything. `002_dashboard_seed.sql` is sample data: **never run it on the live database**. `003` and `004` are only for a database made before `payment_status` existed.
- Run one file: `bun run db:migrate db/migrations/<file>`. Do not paste the files into the Neon SQL Editor.

| Table | Holds |
| --- | --- |
| `er_settings` | One row: call length, buffer, hold time, booking window, fee |
| `er_schedule_slots`, `er_hidden_slots` | Working hours per weekday; start times hidden from the website |
| `er_services`, `er_questions` | Services to book; the questionnaire, in order |
| `er_leads`, `er_appointments` | People; their consultations with payment, Meet link and answers |
| `er_slot_holds` | A slot kept during payment, with the booking details |
| `er_profiles`, `er_todos` | Admin profile (`id` is the Neon Auth user id); dashboard to-dos |

There is no admin screen for settings, services and questions: edit them in Neon.
