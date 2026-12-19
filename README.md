# Eat Rrite

Next.js site and admin for www.eatrrite.com. Start with `docs/tasks.md` (what is done and what is left) and `docs/requirements.md` (stack, accounts, pages).

## Setup

1. `bun install`
2. Copy `.env.example` to `.env.local` and fill it in.
3. New database only: follow `docs/database.md`.
4. `bun run dev`

## Test a booking (Razorpay test mode)

1. Open `/book`, fill in the form, tick the consent box, pick a slot and press Pay.
2. Pay with the test card Visa `4100 2800 0000 1007`, any future expiry, any CVV, any 4 to 10 digit OTP.
3. On `/appointment-confirmed`, answer the questionnaire to get the Meet link and the messages.

## Checks

`bun run lint`, `bun run check:rules`, `bun run check:booking`, `bun run check:cms`, `bun run check:enquiry`, `bun run build`

## Docs

| File | Holds |
| --- | --- |
| `docs/tasks.md` | What is done and what is left |
| `docs/requirements.md` | Stack, accounts, pages, booking flow, environment, design |
| `docs/RULES.md` | Code rules and folders |
| `docs/meta_whatsapp_flow.md` | WhatsApp setup, phone numbers, Meta IDs |
| `docs/messages.md` | Every email and WhatsApp message |
| `docs/appointment-rules.md` | Booking times and steps |
| `docs/database.md` | Tables and setup |
| `docs/cosmic.md` | Editing the site copy and blog |
| `docs/seo.md` | SEO decisions and owner steps |
| `docs/blogs/` | Client brief, blog articles (PDF), image credits |
