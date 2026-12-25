# Tasks

What is left, as of 25 Dec 2026. "§" points to Mukta's brief (`blogs/eatrrite-developer-brief.pdf`). Keep in step with the Notion checklist, and delete a section when all of it is done.

**Done:** the site is live on Vercel at www.eatrrite.com with booking, payment, questionnaire, Meet links, emails, admin, Cosmic copy, 10 articles, redirects, Search Console, Business Profile and GA4. WhatsApp is built, but cannot send until Kapso is connected.

## 1. Deploy the new client and server

The code is now `client/` (Next.js, stays on Vercel) and `server/` (Express, goes on Render). Nothing is pushed yet. The live site keeps running on the old version until the push.

Before the push:

- [x] Render plan: Free, in Eat Rrite's own workspace
- [x] Emails go out through the website's `/api/send-email`, because Render's free plan blocks email ports
- [ ] Mukta sees and approves the new version running locally

Render (Mukta's own account):

- [x] Web Service `eatrrite-api`: branch `main`, Root Directory `server`, region Singapore, build `bun install --frozen-lockfile`, start `bun run start`, Health Check Path `/health`. Its first deploy failed because `server/` was not on GitHub yet
- [x] `CLIENT_ORIGIN` and `BUN_VERSION`
- [ ] Add the other names: Environment → Edit → Add from .env → paste `server/.env.render` (a local file, never committed). Fill in the three `RAZORPAY_` values the live site uses, because `server/.env` holds test keys. Leave out the WhatsApp names until section 2 is done. Never add `PORT`, `COSMIC_WRITE_KEY` or `WHATSAPP_TOKEN`
- [ ] Push to `main`, only after the names are set on Render **and** Vercel. Both deploy by themselves, and the live site changes over
- [ ] Open `https://eatrrite-api.onrender.com/health`: it answers `{"status":"ok"}`

Vercel (the existing project):

- [x] Root Directory: `client`
- [x] `NEXT_PUBLIC_API_URL` = `https://eatrrite-api.onrender.com`
- [ ] Add `EMAIL_SECRET` with the value in `client/.env.vercel`: the same as on Render
- [ ] After the push, check the site, a booking up to the payment window, and the admin login, and that the contact form's emails arrive. Everyone in the admin signs in again once
- [ ] When all of it works, keep `NEXT_PUBLIC_API_URL`, `EMAIL_SECRET` and all that start with `SMTP_` and `MAIL_`, and delete the rest: `SITE_URL`, `DATABASE_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET`, `ADMIN_EMAILS`, `CRON_SECRET`, `GA_MEASUREMENT_ID`, and all that start with `RAZORPAY_`, `APPS_SCRIPT_`, `ADMIN_NOTIFY_`, `KAPSO_`, `WHATSAPP_` and `COSMIC_`

Right after the new site is live:

- [ ] Razorpay → Webhooks: change the address to `https://eatrrite-api.onrender.com/payments/webhook` (same secret and events)
- [ ] Cosmic → Webhooks: delete the old webhook. Edits now show within about 5 minutes without it
- [x] UptimeRobot: HTTP(s) monitor on `https://eatrrite-api.onrender.com/health`, every 5 minutes. It keeps a free server awake, and warns when any server is down
- [ ] cron-job.org: `GET https://eatrrite-api.onrender.com/reminders/questionnaire` every 15 minutes with the header `Authorization: Bearer <CRON_SECRET>`. UptimeRobot's free plan is only for the health check

## 2. WhatsApp (steps in `whatsapp.md`)

In this order:

- [x] Meta: business details filled in, and the Eat Rrite Facebook Page is in the "Mukta Patil" portfolio
- [x] Meta: the account "Eat Rrite - Nutrition And Wellness" holds +91 96398 77483 and shows its balance in ₹
- [x] Kapso: account on marketing.eatrrite@gmail.com (Free plan), and a working API key in `server/.env`
- [ ] **Next:** connect the live number by QR code, on a video call with Mukta (laptop to see the code, phone to scan it). She decides first whether to share old chats; it cannot be changed later
- [ ] Meta: check that the connected account shows ₹. Pick INR if asked, because the currency cannot be changed later, and Meta stops delivering for Indian accounts not in INR from 1 Jan 2027
- [ ] Meta: add a card to that account, never to the test account
- [ ] Meta: give the system user `eatrrite-api` full control of that account
- [ ] Copy the 6 templates to it and wait until all are Active. Best before 31 Dec 2026: the test account is in $
- [ ] Set the live `WHATSAPP_PHONE_NUMBER_ID` in `server/.env` (it still holds the test number), and set all three names on Render
- [ ] Kapso: invite Mukta to the inbox
- [ ] Turn on the reminder cron job (section 1, last step). **Until then no reminder goes out, by email either**
- [ ] Test on the live number: a full booking with "View appointment", the contact form, one reminder, and a reply from Mukta
- [ ] Privacy policy: name Kapso, and WhatsApp for enquiries; lawyer checks

## 3. Before handover

- [ ] Check which Razorpay keys the live site used; set the live keys and the live webhook secret on Render
- [ ] One real ₹800 booking with Mukta's agreement, checked end to end
- [ ] Every email checked on a phone and a desktop
- [ ] Password reset email on the live site
- [ ] Cosmic: edit a page and publish a post, check both live; show Mukta how; confirm the plan limits
- [ ] Cosmic: fix "Our Storyy" on the About page
- [ ] Replace the Cosmic write key (it was pasted in a chat)
- [ ] Move the Apps Script to Mukta's account (`README.md`, Accounts)
- [ ] Keep a backup of the old PHP site until the new one is stable
- [ ] **Mukta approves:** the design and colours (the brief asked for no redesign), the 24×7 support and program-length copy (she said 30, 60 and 90 days; the site sells 30, 90 and 180), the articles and their photos of people (no model release), the PMOS image (it looks rendered), and the live site

## 4. Needed from Mukta

- [ ] Access to hosting and DNS, Tag Manager, Ads and Meta
- [ ] The real Google rating (`HeroTrustBadge` always shows five stars), the reviews link and the YouTube testimonial links
- [ ] Written consent for testimonials, names and photos already shown
- [ ] Certificate images, the Global Sustainability Award, event photo captions
- [ ] OK to reprint the 2019 newspaper columns, and the dates of the 4 undated ones

## 5. Left from the brief

- [ ] **Pages (§3, §5):** remaining old addresses redirected; latest 3 articles on Home; About event photos; Media newspaper columns and article list; reviews widget, testimonial videos, Instagram feed, social links with UTM tags
- [ ] **SEO (§6):** FAQ data and related articles on program pages; request indexing; link GA4 to Search Console; Bing Webmaster Tools (import from Search Console, no key needed); Google Alerts; profile links back to the site
- [ ] **Speed and mobile (§7):** PageSpeed 80+ on Home, one program page and Booking; test on iPhone Safari and Android Chrome; tap targets 48px; contrast 4.5:1 (muted text is about 3.3:1)
- [ ] **Booking (§9):** country code picker and the visitor's own time zone (numbers outside India get email only); `/thank-you` with "Add to calendar"; UTM values saved; guides `/guides/diwali`, `/guides/sugar-sense`, `/guides/midlife`
- [ ] **Legal (§8, lawyer checks):** privacy policy; Terms, Cancellation & Reschedule and Disclaimer pages; DPDP notice at every form (main duties from May 2027); cookie banner with equal Accept and Reject (Consent Mode v2)
- [ ] **Ads and tracking (§10, after the cookie banner):** Tag Manager, Google Ads, Meta Pixel, events without personal data; noindex pages `/start/weight-loss`, `/start/diabetes`, `/start/pmos-perimenopause`, `/start/midlife-reset`, `/start/nri`
- [ ] **Blog (§11.1):** related program card, reel, share buttons
- [ ] **After launch:** redirect leftover 404s after four weeks; monthly one-page report (§11.2)

## 6. Later

- [ ] Reminders 24 hours and 1 hour before the consultation; Google review request when a program ends
- [ ] Cosmic structure: an `icon` field instead of picking icons by words in the text; credentials as lists instead of text split by symbols; move the headings still typed in components
- [ ] Replace GSAP (one section uses it) with the shared scroll reveal, if Mukta accepts the small change in movement
