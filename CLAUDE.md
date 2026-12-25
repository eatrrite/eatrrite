# Eat Rrite

Next.js site and admin for www.eatrrite.com, the nutrition practice of Mukta Patil. Client work: fixes, SEO, speed and automation, not a redesign.

## Commands

`bun run dev` · `bun run lint` · `bun test` · `bun run build`

## Client rules

- Do not change design, fonts, colours, logo, layout or existing text, except fixes in the brief. Use the brief's wording exactly.
- Keep the ₹800 fee. Do not publish program fees. Keep "PMOS". Never mention the product line.
- Client names, photos and stories only with written consent; never WhatsApp screenshots.
- No health information or personal data in URLs, logs or tracking events.
- Eat Rrite is online, pan-India and abroad. Pages show only `BRAND.headOperations`, never a street address.
- The GitHub repo is public: no passwords, keys or private phone numbers in code or docs.
- `.env.local` may point at the live database: never run tests, seeds or write queries against it.
- Show Mukta before going live. Mukta owns every account.

## Docs

Code rules, always in force:
@docs/RULES.md

Read the one you need before you change that part, and update it in the same commit:

| File | Read it for |
| --- | --- |
| `README.md` | Setup, stack, accounts, environment, database |
| `docs/features.md` | How booking, questionnaire, contact, admin, copy and SEO work, with every edge case |
| `docs/whatsapp.md` | Message templates (exact wording), WhatsApp setup, error codes |
| `docs/tasks.md` | What is left; tick items off as they are done |
| `docs/blogs/eatrrite-developer-brief.pdf` | The client brief: source of truth for scope and text |
| `docs/blogs/Eat Rrite Blogs - Set 1.pdf` | Source of truth for the 10 blog articles |

Do not add a doc when a section in one of these will do. No plan files.

Next.js version notes:
@AGENTS.md
