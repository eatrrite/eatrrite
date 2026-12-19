# Eat Rrite

Client work for Mukta Patil on www.eatrrite.com: fixes, SEO, speed and automation, not a redesign.

- Client brief: `docs/blogs/eatrrite-developer-brief.pdf` (source of truth, with exact copy-paste text)
- Blog article text: `docs/blogs/Eat Rrite Blogs - Set 1.pdf` (10 articles, source of truth for blog copy)
- The Next.js app is the project root (the PHP site was removed; it lives on in git history).
- Tick items off in `docs/tasks.md` as they are done, and wait for approval between phases.
- Where we stand and the handover steps: `docs/tasks.md`. Keep docs short and current, with no temporary plan files.

## Rules

- Do not change design, fonts, colours, logo, layout or existing text, except fixes in the brief. Use the brief's wording exactly.
- Keep the ₹800 fee. Do not publish program fees. Keep "PMOS". Never mention the product line.
- Client names, photos and stories only with written consent; never WhatsApp screenshots.
- No health information or personal data in tracking events or URLs.
- Eat Rrite is online, pan-India and abroad. Pages show only "Head operations: Hyderabad, Mumbai, Dehradun" (`BRAND.headOperations`), never street addresses; the addresses (primary Sainikpuri, Secunderabad, plus Sus Road Pune and Sahastradhara Road Dehradun) go only in structured data and the Google Business Profile.
- Work on staging, keep a backup, and show Mukta before going live. Mukta owns every account.
- Every change serves Visibility, Trust or Client turnover.
- Code follows `docs/RULES.md` strictly: plain code a beginner can read and debug, one job per function, flat logic, every edge case handled.

## Docs

Code rules and folders:
@docs/RULES.md

Stack, accounts, pages, booking flow, environment and design:
@docs/requirements.md

What is done and what is left:
@docs/tasks.md

Booking times, slot rules and the booking flow in code:
@docs/appointment-rules.md

Database tables and setup:
@docs/database.md

SEO decisions and owner steps:
@docs/seo.md

Site copy in Cosmic (CMS):
@docs/cosmic.md

Every email and WhatsApp message: templates, triggers, code and edge cases (source of truth):
@docs/messages.md

WhatsApp setup: phone numbers and who holds them, Meta IDs, connecting Kapso:
@docs/meta_whatsapp_flow.md

Blog images and their licences:
@docs/blogs/image-credits.md

Next.js version notes:
@AGENTS.md
