# Tasks

What is left, as of 25 Dec 2026. "§" points to Mukta's brief (`blogs/eatrrite-developer-brief.pdf`). Keep in step with the Notion checklist, and delete a section when all of it is done.

**Done:** the site is live on Vercel at www.eatrrite.com with booking, payment, questionnaire, Meet links, emails, admin, Cosmic copy, 10 articles, redirects, Search Console, Business Profile and GA4. WhatsApp is built, but cannot send until Kapso is connected.

## 1. WhatsApp (steps in `whatsapp.md`)

- [ ] Meta: business contact details and a payment method
- [ ] Meta: INR billing **before 31 Dec 2026** (messages stop on 1 Jan 2027 otherwise)
- [ ] Kapso: project, API key, connect the live number, copy the 6 templates, set the names on Vercel, invite Mukta
- [ ] Call the reminder route every 15 minutes (`README.md`, Environment). **Until then no reminder goes out, by email either**
- [ ] Test on the live number: a full booking with "View appointment", the contact form, one reminder, and a reply from Mukta
- [ ] Privacy policy: name Kapso, and WhatsApp for enquiries; lawyer checks

## 2. Before handover

- [ ] Check which Razorpay keys Vercel uses; set the live keys and the live webhook
- [ ] One real ₹800 booking with Mukta's agreement, checked end to end
- [ ] Every email checked on a phone and a desktop
- [ ] Password reset email on the live site
- [ ] Cosmic: edit a page and publish a post, check both live; show Mukta how; confirm the plan limits
- [ ] Cosmic: fix "Our Storyy" on the About page
- [ ] Replace the Cosmic write key and webhook secret (they were pasted in a chat)
- [ ] Every name in `.env.example` set on Vercel
- [ ] Move the Apps Script to Mukta's account (`README.md`, Accounts)
- [ ] Keep a backup of the old PHP site until the new one is stable
- [ ] **Mukta approves:** the design and colours (the brief asked for no redesign), the 24×7 support and program-length copy (she said 30, 60 and 90 days; the site sells 30, 90 and 180), the articles and their photos of people (no model release), the PMOS image (it looks rendered), and the live site

## 3. Needed from Mukta

- [ ] Access to hosting and DNS, Tag Manager, Ads and Meta
- [ ] The real Google rating (`HeroTrustBadge` always shows five stars), the reviews link and the YouTube testimonial links
- [ ] Written consent for testimonials, names and photos already shown
- [ ] Certificate images, the Global Sustainability Award, event photo captions
- [ ] OK to reprint the 2019 newspaper columns, and the dates of the 4 undated ones

## 4. Left from the brief

- [ ] **Pages (§3, §5):** remaining old addresses redirected; latest 3 articles on Home; About event photos; Media newspaper columns and article list; reviews widget, testimonial videos, Instagram feed, social links with UTM tags
- [ ] **SEO (§6):** FAQ data and related articles on program pages; request indexing; link GA4 to Search Console; Bing Webmaster Tools (import from Search Console, no key needed); Google Alerts; profile links back to the site
- [ ] **Speed and mobile (§7):** PageSpeed 80+ on Home, one program page and Booking; test on iPhone Safari and Android Chrome; tap targets 48px; contrast 4.5:1 (muted text is about 3.3:1)
- [ ] **Booking (§9):** country code picker and the visitor's own time zone (numbers outside India get email only); `/thank-you` with "Add to calendar"; UTM values saved; guides `/guides/diwali`, `/guides/sugar-sense`, `/guides/midlife`
- [ ] **Legal (§8, lawyer checks):** privacy policy; Terms, Cancellation & Reschedule and Disclaimer pages; DPDP notice at every form (main duties from May 2027); cookie banner with equal Accept and Reject (Consent Mode v2)
- [ ] **Ads and tracking (§10, after the cookie banner):** Tag Manager, Google Ads, Meta Pixel, events without personal data; noindex pages `/start/weight-loss`, `/start/diabetes`, `/start/pmos-perimenopause`, `/start/midlife-reset`, `/start/nri`
- [ ] **Blog (§11.1):** related program card, reel, share buttons
- [ ] **After launch:** redirect leftover 404s after four weeks; monthly one-page report (§11.2)

## 5. Later

- [ ] Reminders 24 hours and 1 hour before the consultation; Google review request when a program ends
- [ ] Cosmic structure: an `icon` field instead of picking icons by words in the text; credentials as lists instead of text split by symbols; move the headings still typed in components
- [ ] Replace GSAP (one section uses it) with the shared scroll reveal, if Mukta accepts the small change in movement
