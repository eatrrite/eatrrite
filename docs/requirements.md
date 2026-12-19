# Eat Rrite: Requirements

The site of Mukta Patil's nutrition practice, www.eatrrite.com: a Next.js rebuild of her old PHP site (still in git history). Source of truth: `blogs/eatrrite-developer-brief.pdf`. Work list: `tasks.md`. Client rules: `CLAUDE.md`.

## Stack

| Part | Choice |
| --- | --- |
| App | Next.js 16 (App Router, `cacheComponents` on), TypeScript, Bun |
| Hosting | Vercel |
| UI | Tailwind CSS 4, shadcn (`base-nova`, Base UI), Framer Motion |
| Icons | Font Awesome on the site, Lucide in the admin |
| Fonts | Libre Baskerville (headings), Merriweather (body), Caveat (accents) |
| Database and admin sign-in | Neon Postgres and Neon Auth (`database.md`) |
| Payments | Razorpay Standard Checkout and webhook |
| Meet links | Google Apps Script (`apps-script/Code.gs`) |
| Email | nodemailer over Gmail SMTP |
| WhatsApp | Kapso (`meta_whatsapp_flow.md`) |
| Site copy and blog | Cosmic CMS (`cosmic.md`) |

## Accounts

No passwords or keys are written in the docs. Keys are in `.env.local` and Vercel.

| What | Account |
| --- | --- |
| Admin panel | `https://www.eatrrite.com/admin/login`, email marketing.eatrrite@gmail.com. Forgotten password: `/admin/forgot-password` |
| Neon, Razorpay, Vercel | Project dashboards; keys in `.env.local` |
| Cosmic | marketing.eatrrite@gmail.com, bucket `eatrrite-production` |
| Email sender | marketing.eatrrite@gmail.com (Gmail app password in `SMTP_PASS`) |
| Team emails | `ADMIN_NOTIFY_EMAIL`: Farhan and marketing.eatrrite@gmail.com |
| Apps Script | Farhan's Google account today; moves to marketing.eatrrite@gmail.com at handover |
| Google tools | marketing.eatrrite@gmail.com (Search Console, Analytics, Business Profile) |
| Meta and Kapso | IDs and phone numbers in `meta_whatsapp_flow.md` |
| Public contact | +91 96398 77483, info@eatrrite.com (`constants/brand.ts`) |

**Moving the Apps Script:** new project on the marketing account, paste `apps-script/Code.gs`, turn on the Calendar advanced service, add the Script Property `SECRET`, deploy as a web app (execute as me, anyone can access). Put the new `APPS_SCRIPT_URL` and `APPS_SCRIPT_SECRET` in Vercel and `.env.local`, test a Meet link from the admin and from a booking, then remove the old deployment.

## Admin profile

The Account page edits name, mobile and address. The email is the login and must be in `ADMIN_EMAILS`. To change it: add the new email there, sign up once at `/admin/signup`, then remove the old one. Password reset needs the site as a trusted domain and an email provider in Neon Auth.

## Pages

| Route | Page |
| --- | --- |
| `/`, `/about`, `/about/doctors`, `/programs`, `/pricing`, `/contact`, `/media`, `/privacy-policy` | Main pages |
| `/programs/weight-loss-indian-food`, `/diabetes-diet-plan`, `/gut-health-diet`, `/female-hormone-health` | The 4 programs |
| `/blog`, `/blog/<slug>` | Blog |
| `/book`, `/appointment-confirmed?appointmentId=…` | Booking form; confirmation and questionnaire |
| `/cohort` | Not in the menu |
| `/admin/…` | Admin panel |

Old addresses redirect in `config/redirects.ts`.

## Booking flow

The order never changes. Rules: `appointment-rules.md`. Messages: `messages.md`.

1. The visitor picks a service and slot; the slot is held for 15 minutes.
2. Razorpay takes ₹800. The server checks the signature; the webhook confirms the booking if the tab closed.
3. The customer gets the questionnaire link, then reminders until it is filled in.
4. After the questionnaire, the Apps Script creates the calendar event with a Meet link.
5. The customer gets the Meet link; the team gets the booking, without health answers.

## Environment

Names and notes are in `.env.example`. Copy it to `.env.local` and set the same names in Vercel (Production), then redeploy.

- Never on Vercel: `COSMIC_WRITE_KEY`, `WHATSAPP_TOKEN` (used only by scripts).
- Optional: the WhatsApp names (messages are skipped without them), and the Google and Bing names.
- `SITE_URL` is `https://www.eatrrite.com`.
- `CRON_SECRET` protects `GET /api/cron/questionnaire-reminders`, to be called every 15 minutes with `Authorization: Bearer <CRON_SECRET>`.

## Design

- Every colour, radius and shadow is a token in `app/globals.css`: teal `#014e4e`, gold `#e5b858`, dark gold text `#9a6f1e`, beige `#f8f2e7` and `#efe5d2`, ink `#1c2029`, text `#595b62`.
- `er-container` is 1200px; breakpoints `er-lg` 1100, `er-md` 980, `er-sm` 640, `er-xs` 520; works down to 310px.
- A `transition-[...]` list must name `translate`, `scale` and `rotate`, or Tailwind 4 movement jumps.
- The layout follows the Deccan Dentics site in Eat Rrite colours. Mukta still has to approve it.
- The admin theme applies only inside `.admin-shell`.
