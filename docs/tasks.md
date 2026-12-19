# Eat Rrite: Tasks

Where we stand on 19 Dec 2026. "§" numbers point to Mukta's brief (`blogs/eatrrite-developer-brief.pdf`), which holds the exact text and details. Keep the ticks in step with the Notion checklist.

**In short:** the new site is live on Vercel at www.eatrrite.com. The website, booking, admin, emails and blog are built. WhatsApp is built but cannot send until Kapso is connected. Razorpay is in test mode locally; check what Vercel uses.

## 1. WhatsApp (current work)

Setup details, IDs and numbers: `meta_whatsapp_flow.md`. Wording: `messages.md`.

### Done

- [x] Site sends through Kapso (`services/whatsapp.ts`): 10-second timeout, error logs, skipped safely when not set up
- [x] All 6 messages built and connected, each with an email twin; a WhatsApp failure never blocks a booking
- [x] Customer messages: booking confirmed, questionnaire reminder (3 h and 24 h), Meet link, enquiry received
- [x] Team messages: new booking, new enquiry
- [x] All 6 templates approved on Meta's **test** account (14 Dec 2026)
- [x] Booking confirmed, Meet link and team booking alert worked on the test number (5 Dec 2026, before Kapso)
- [x] Script to copy the templates to the live account (`bun run whatsapp:templates`)

### Left, in this order

- [ ] Meta: add the business contact details
- [ ] Meta: add a payment method
- [ ] Meta: confirm INR billing **before 31 Dec 2026** (messages stop on 1 Jan 2027 otherwise)
- [ ] Kapso: create the project and the API key
- [ ] Kapso: connect +91 96398 77483 by QR scan (do **not** delete the WhatsApp Business app)
- [ ] Copy the 6 templates to the live Messaging account and wait until all are Active
- [ ] Set `KAPSO_API_KEY`, the new `WHATSAPP_PHONE_NUMBER_ID` and `WHATSAPP_ADMIN_NUMBERS` in `.env.local` and Vercel, then redeploy
- [ ] Invite Mukta to the Kapso inbox
- [ ] Schedule the reminder route every 15 minutes (nothing in the repo does this; it also sends the reminder emails)
- [ ] Test: one full booking, including the "View appointment" button
- [ ] Test: contact form (customer and team messages)
- [ ] Test: one questionnaire reminder
- [ ] Test: the chat shows in the phone app and the Kapso inbox, and Mukta can reply
- [ ] Privacy policy in Cosmic: add Kapso, and WhatsApp for enquiries (it names only Meta, for consultations); lawyer checks

### Later

- [ ] Reminders 24 hours and 1 hour before the consultation
- [ ] Google review request when a program ends
- [ ] Numbers outside India (today they get email only)

## 2. Website: done

- [x] Next.js site with every page, the old `.php` addresses redirected, HTTPS and one main address (www)
- [x] Booking: slots, 15-minute hold, ₹800 Razorpay payment, questionnaire, Google Meet link
- [x] Emails: questionnaire link, reminders, Meet link, team booking, contact form
- [x] Admin: sign-in, dashboard, leads, appointments, calendar, schedule, to-dos, settings, account
- [x] Site copy and blog posts in Cosmic, with a copy in the code as fallback
- [x] 10 blog articles (Set 1), with written consent for the client stories
- [x] SEO basics, structured data, sitemap, Search Console (19 Nov 2026), Google Business Profile, GA4 tag
- [x] Contact form blocks sales pitches (19 Dec 2026)
- [x] 24×7 support and program-length copy (6 Dec 2026)

## 3. Before handover, in this order

- [ ] Full test booking with a Razorpay test card; then a failed payment, a cancelled checkout and a Meet link failure
- [ ] Check every email on a phone and a desktop, including one reminder
- [ ] Admin: signed-out visitors reach nothing; add a lead and an appointment; change the schedule
- [ ] Password reset email on the live site (Neon Auth email provider and trusted domain)
- [ ] Cosmic: edit one page and publish one new post from the dashboard, check both live
- [ ] Replace the Cosmic write key and webhook secret (they were pasted in a chat)
- [ ] Mukta approves the new design and colours (the brief asked for no redesign)
- [ ] Mukta approves the 24×7 support and program-length copy (she said 30, 60 and 90 days; the site sells 30, 90 and 180)
- [ ] Mukta checks the blog articles, the photos of people and the PMOS image (`blogs/image-credits.md`)
- [ ] Every name in `.env.example` is set on Vercel
- [ ] Apps Script moved to marketing.eatrrite@gmail.com (`requirements.md`, Accounts), old deployment removed
- [ ] Razorpay live keys on Vercel, and the live webhook `https://www.eatrrite.com/api/payments/webhook` (`payment.captured`, `order.paid`)
- [ ] One real ₹800 booking with Mukta's agreement, checked end to end; refund if she wants
- [ ] Show Mukta how to edit and publish in Cosmic; confirm the Cosmic plan limits
- [ ] Keep a backup of the old PHP site until the new one is stable
- [ ] **Mukta approves the live site**

## 4. Needed from Mukta

- [ ] Access to hosting and DNS, Search Console, Analytics, Tag Manager, Ads, Business Profile and Meta
- [ ] Link to the Google reviews profile; links to the YouTube testimonial videos
- [ ] Written testimonial consent (Anju, and the names and photos already shown)
- [ ] Certificate images, the Global Sustainability Award, event photo captions
- [ ] OK to reprint the 2019 newspaper columns in full, and the dates of the 4 undated ones
- [ ] Optional: cut-out food images instead of the floating icons

## 5. Left from the brief

### Pages and SEO

- [ ] Redirect every remaining old address, including old program pages (§3)
- [ ] Home: latest 3 articles, and the 4.7★ stat linked to the reviews page (§5.1)
- [ ] About: event photos with captions (§5.1)
- [ ] Media page: the 8 newspaper columns, "In the news" and the online articles list (§5.3)
- [ ] Reviews widget, testimonial videos, Instagram feed, social links with UTM tags (§5.4, §5.5)
- [ ] Program pages: FAQ data, and links to 2–3 related articles; articles link to their program (§6)
- [ ] Bing Webmaster Tools (§6.1); remaining owner clicks in `seo.md`
- [ ] Blog: related program card, reel, share buttons (§11.1)

### Speed and mobile (§7)

- [ ] Mobile PageSpeed 80+ on Home, one program page and Booking (local Home runs on 6 Dec 2026 gave 83)
- [ ] Test menu, dates and slots on iPhone Safari and Android Chrome
- [ ] Tap targets 48px, text 16px on mobile, contrast 4.5:1 (muted text is about 3.3:1)

### Booking (§9)

- [ ] Country code picker, slots in the visitor's own time zone with IST beside them
- [ ] `/thank-you` page with "Add to calendar"
- [ ] UTM source, medium and campaign saved with each booking
- [ ] "Not ready yet?" guides: `/guides/diwali`, `/guides/sugar-sense`, `/guides/midlife`

### Legal and consent (§8, lawyer checks the wording)

- [ ] Privacy policy checked; Terms, Cancellation & Reschedule and Disclaimer pages added and linked
- [ ] DPDP notice at every form (main duties from May 2027)
- [ ] Cookie banner with equal "Accept" and "Reject", controlling every tag (Consent Mode v2)

### Ads and tracking (§10, after the cookie banner)

- [ ] Tag Manager, Google Ads tag, Meta Pixel and Conversions API; GA4 linked to Search Console and Ads
- [ ] Events from §10.2, never with health or personal data
- [ ] Landing pages (noindex): `/start/weight-loss`, `/start/diabetes`, `/start/pmos-perimenopause`, `/start/midlife-reset`, `/start/nri`
- [ ] UTM names for every campaign (§10.5), never describing a person's condition

### After launch

- [ ] After four weeks, redirect leftover 404s from Search Console
- [ ] Monthly one-page report (§11.2)
