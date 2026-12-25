# Eat Rrite

Website and admin for www.eatrrite.com. What is left to do: `docs/tasks.md`.

| Folder | What it is | Runs on |
| --- | --- | --- |
| `client/` | Next.js website and admin, port 3000 | Vercel |
| `server/` | Express API, port 4000. The only part that talks to the database, Razorpay, WhatsApp, Google Meet and Cosmic | Render |

## Setup

In two terminals:

1. `cd server`, `bun install`, copy `.env.example` to `.env` and fill it in, `bun run dev`
2. `cd client`, `bun install`, copy `.env.example` to `.env` and fill it in, `bun run dev`

Checks: `bun run lint`, `bun test` and `bun run build` in `client/`; `bun run test` in `server/`.

**Test a booking** (Razorpay test keys only): open `/book`, pay with Visa `4100 2800 0000 1007`, any future expiry, any CVV, any 4 to 10 digit OTP, then answer the questionnaire.

## Stack

| Part | Choice |
| --- | --- |
| Client | Next.js 16 (App Router, `cacheComponents`), JavaScript, axios, TanStack Query |
| UI | Tailwind CSS 4, shadcn (Base UI), Framer Motion; Font Awesome on the site, Lucide in the admin |
| Server | Express 5 on Bun, JavaScript, plain SQL with `pg` |
| Database, admin sign-in | Neon Postgres, Neon Auth |
| Payments | Razorpay Standard Checkout and webhook |
| Meet links | Google Apps Script (`server/apps-script/Code.gs`) |
| Messages | Email: written by the server, sent by the client's `/api/send-email` with nodemailer over Gmail SMTP; WhatsApp through Kapso (`docs/whatsapp.md`) |
| Copy and blog | Cosmic CMS |

## Accounts

Every account uses the same login email: **marketing.eatrrite@gmail.com**. Passwords and keys are never in the docs: keys are only in the git-ignored env files, on Render and on Vercel.

| Account | Used for |
| --- | --- |
| GitHub | The code: `eatrrite/eatrrite` |
| Vercel | Hosts `client/`, the website |
| Render | Hosts `server/`, the API |
| Neon | Database and admin sign-in |
| Cosmic | Site copy and blog, bucket `eatrrite-production` |
| Google Search Console, Bing Webmaster Tools | Search results |
| Razorpay | The consultation payment |
| Google Apps Script | Google Meet links |
| Kapso | WhatsApp messages |
| Eat Rrite admin | `/admin/login` on the website |

The site's emails are sent from this Gmail address too.

**Set up the Apps Script again:** new project on this account, paste `server/apps-script/Code.gs`, add the Google Calendar API service and the Script Property `SECRET`, deploy as a web app (execute as me, anyone can access). Put the new `APPS_SCRIPT_URL` and `APPS_SCRIPT_SECRET` on Render and in `server/.env`, test one Meet link, then remove the old deployment.

**Change the admin email:** add the new one to `ADMIN_EMAILS`, sign up at `/admin/signup`, then remove the old one.

## Environment

First deployment, step by step: `docs/tasks.md`. After that, every push to `main` deploys both parts.

- **Vercel** has the names in `client/.env.example`: `NEXT_PUBLIC_API_URL` (the server's address without a slash at the end), and `EMAIL_SECRET`, `SMTP_` and `MAIL_` for the email route. Redeploy after changing one.
- `EMAIL_SECRET` has the same value on Vercel and Render.
- **Render** has every name in `server/.env.example` except the "Script only" one. Never set `PORT` there.
- `CLIENT_ORIGIN` lists the website addresses that may call the server. The first one is used in email links, and Neon Auth must trust it.
- Google Search Console is verified by the `google-site-verification` TXT record in DNS. Never delete that record.
- Questionnaire reminders are off by default. To turn them on, set `CRON_SECRET` and have a scheduler call `GET <server>/reminders/questionnaire` every 15 minutes with `Authorization: Bearer <CRON_SECRET>`.
- Razorpay webhook: `<server>/payments/webhook`, events `payment.captured` and `order.paid`.
- Uptime check: `<server>/health`.

## Database

New database: enable Auth in the Neon Console, set `DATABASE_URL`, `NEON_AUTH_BASE_URL` and `ADMIN_EMAILS`, run `bun run db:migrate` in `server/`, then sign up at `/admin/signup`. Password reset also needs the site as a trusted domain and an email provider in Neon Auth.

- `001_initial.sql` builds everything. `002_dashboard_seed.sql` is sample data: **never run it on the live database**. `003` and `004` are only for a database made before `payment_status` existed.
- Run one file: `bun run db:migrate scripts/migrations/<file>`. Do not paste the files into the Neon SQL Editor.

| Table | Holds |
| --- | --- |
| `er_settings` | One row: call length, buffer, hold time, booking window, fee |
| `er_schedule_slots`, `er_hidden_slots` | Working hours per weekday; start times hidden from the website |
| `er_services`, `er_questions` | Services to book; the questionnaire, in order |
| `er_leads`, `er_appointments` | People; their consultations with payment, Meet link and answers |
| `er_slot_holds` | A slot kept during payment, with the booking details |
| `er_profiles`, `er_todos` | Admin profile (`id` is the Neon Auth user id); dashboard to-dos |

There is no admin screen for settings, services and questions: edit them in Neon.
