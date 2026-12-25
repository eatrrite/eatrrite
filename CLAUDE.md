# Eat Rrite

Website and admin for www.eatrrite.com, the nutrition practice of Mukta Patil: `client/` (Next.js, port 3000) and `server/` (Express, port 4000). Client work: fixes, SEO, speed and automation, not a redesign.

## Commands

`client/`: `bun run dev` · `bun run lint` · `bun test` · `bun run build`
`server/`: `bun run dev` · `bun run test`

## Client rules

- Do not change design, fonts, colours, logo, layout or existing text, except fixes in the brief. Use the brief's wording exactly.
- Keep the ₹800 fee. Do not publish program fees. Keep "PMOS". Never mention the product line.
- Client names, photos and stories only with written consent; never WhatsApp screenshots.
- No health information or personal data in URLs, logs or tracking events.
- Eat Rrite is online, pan-India and abroad. Pages show only `BRAND.headOperations`, never a street address.
- The GitHub repo is public: no passwords, keys or private phone numbers in code or docs.
- `server/.env` may point at the live database: never run tests, seeds or write queries against it. In `server/` use `bun run test`, not `bun test`, which would load that file.
- Show Mukta before going live. Mukta owns every account.

## Docs

Code rules, always in force:
@docs/RULES.md

Read the one you need before you change that part, and update it in the same commit:

| File | Read it for |
| --- | --- |
| `README.md` | Setup, stack, accounts, environment, deployment, database |
| `docs/features.md` | How booking, questionnaire, contact, admin, copy and SEO work, with every edge case |
| `docs/whatsapp.md` | Message templates (exact wording), WhatsApp setup, error codes |
| `docs/tasks.md` | What is left; tick items off as they are done |
| `docs/blogs/eatrrite-developer-brief.pdf` | The client brief: source of truth for scope and text |
| `docs/blogs/Eat Rrite Blogs - Set 1.pdf` | Source of truth for the 10 blog articles |

Do not add a doc when a section in one of these will do. No plan files.

Next.js version notes (for `client/`):
@client/AGENTS.md
