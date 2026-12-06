# Refactor plan: Simplicity-First (KISS + YAGNI)

Rewrite the app's logic so anyone, a beginner included, can open the project, find where something happens, and read it from top to bottom. The site behaves and looks exactly the same afterwards: no new features, no UI changes, no wording changes.

## The five principles

| Principle | What it means here |
| --- | --- |
| KISS | The straightforward version wins, even when it repeats a few lines |
| YAGNI | No layer, option, generic type or "for later" code that today's site does not use |
| Occam's Razor | Of two working solutions, keep the one with fewer files and fewer steps |
| Readable code | A beginner can follow a function without opening three other files |
| Pragmatic engineering | Every real edge case still has a clear outcome: loading, empty, invalid, error, timeout, not set up |

## Rules for every phase

1. **One root map per kind of thing.** Anything another file needs to find lives in one object or array at a known address (table below). Nothing types a page address, API route, template name or environment variable by hand.
2. **A file holds one topic.** Small functions about the same thing sit together in one file, named after the topic (`slots.ts`, not `blocksOverlap.ts`). Files stay under 120 lines (`RULES.md`); a topic that grows past that splits by sub-topic.
3. **No wrapper for one caller.** A helper, hook or type used in one place is written in that place. A shared one stays only if two or more callers use it and it makes them easier to read.
4. **One function, one job,** named after the job. Flat logic with early returns. No chained ternaries or clever one-liners.
5. **Folders keep their jobs:** `types/` (shapes), `constants/` (fixed values and root maps), `hooks/` (React state), `services/` (talks to the database, SMTP, Meta, Razorpay, Cosmic or our API), `utils/` (pure functions, no I/O), `components/` (UI). Feature code lives in `features/<feature>/` with the same folders.
6. **Proper types.** Strict TypeScript, no `any`. Types come from the root maps (`as const`) where they can, so a wrong name fails the type check.
7. **Behaviour is frozen.** `bun run check:rules`, `check:booking` and `check:cms` pass unchanged (only their import lines may move). Every toast, message, redirect and error text stays the same. The one planned change is Phase 7: the blog's text moves into Cosmic, and the pages look the same.

## Root maps

| What | File | Used as |
| --- | --- | --- |
| Public page addresses | `constants/routes.ts` | `ROUTES.about`, `programPath(slug)`, `confirmedPath(id)` |
| Admin page addresses | `constants/routes.ts` | `ADMIN_ROUTES.login`, `ADMIN_ROUTES.leads`, `adminAppointmentPath(id)` |
| Admin sidebar | `constants/admin/nav.ts` | `ADMIN_NAV`: label, `ADMIN_ROUTES` address and icon per item |
| API routes | `constants/api.ts` | `API_URL.slots.url`, `API_URL.slots.method` |
| Every email and WhatsApp message | `constants/messages.ts` | `MESSAGES.bookingConfirmed.whatsappTemplate`, `.to`, `.when` |
| Environment variables | `config/env.ts` | `env.siteUrl()` (unchanged) |
| Old addresses (301) | `config/redirects.ts` | unchanged |
| Brand, contact details | `constants/brand.ts` | `BRAND.phone` (unchanged) |
| Site copy and blog posts in Cosmic | `features/cms/sources.ts` | `CMS_PAGES`, `CMS_COLLECTIONS`, `CMS_POSTS` (the `posts` type) |

`API_URL` lists every route under `app/api/`, with who calls it:

```ts
export const API_URL = {
  slots: { url: "/api/slots", method: "GET" },                         // booking form
  startBooking: { url: "/api/appointments", method: "POST" },          // booking form
  releaseHold: { url: "/api/appointments/release", method: "POST" },   // booking form
  verifyPayment: { url: "/api/payments/verify", method: "POST" },      // booking form
  paymentWebhook: { url: "/api/payments/webhook", method: "POST" },    // Razorpay
  questionnaireReminders: { url: "/api/cron/questionnaire-reminders", method: "GET" }, // cron
  cmsRevalidate: { url: "/api/cms/revalidate", method: "POST" },       // Cosmic
} as const;
```

Admin sign-in, sign-out and every admin change are **server actions** (functions called from forms), not API routes, so they are not in `API_URL`. They are found by name instead: every server action file ends in `Actions.ts` and sits in its feature's `services/`. Neon Auth's own routes (`/api/auth/…`) are handled by the library and stay out of the map.

## Where we start (6 Dec 2026)

About 19,900 lines in 444 files (without `components/ui`). Function by function the code is plain; the problem is spread:

- **Addresses:** admin page addresses typed in about 10 files, admin routes defined twice (`features/auth/utils/routes.ts`, `constants/admin/admin.ts`), and the sidebar icons in a third map keyed by address. API paths in `features/appointment/constants/api.ts`; the webhook and cron paths only in the docs.
- **Auth:** 15 files for sign-in, 4 of them under 11 lines, one used only by `proxy.ts`.
- **Messages:** one booking WhatsApp passes through 5 files: the template name (`constants/whatsappTemplates.ts`), its variables (`whatsapp/templates.ts`), the send function (`services/bookingWhatsApp.ts`), the data (`services/bookingMessageData.ts`) and Meta (`services/whatsapp.ts`). Emails do the same.
- **Booking:** the slot rules spread over 11 files in `features/appointment/utils/`; Razorpay over two.
- **Blog:** the 10 articles are TypeScript files in `features/blog/content/`, so changing a word needs a developer and a deploy. Every other page's text is already in Cosmic.
- **Admin:** logic in five places for one feature: `utils/admin` (38 files, many under 15 lines), `hooks/admin` (15), `stores` (6), `features/admin/services` (9), plus `types/admin` and `constants/admin` (29).

## Phases

Each phase: read the files first and list every move; make the change; run lint, type check, the three checks and the build; test that area in the browser; update the docs it touched; then stop for approval (CLAUDE.md). Nothing is committed unless asked.

### Phase 1: root maps

- Write `constants/routes.ts` (`ROUTES`, `ADMIN_ROUTES`, the path helpers) and `constants/api.ts` (`API_URL`).
- `ADMIN_NAV` moves to `constants/admin/nav.ts`, built from `ADMIN_ROUTES`, with each item's icon; the icon map in `AdminSidebarNav` goes.
- Replace every hand-typed page or API address in components, pages, `robots.ts`, `redirects.ts`, `whatsapp.ts` and `structuredData.ts`. Only Next's `proxy` matcher keeps a literal (Next requires it).
- Delete `features/auth/utils/routes.ts` and `features/appointment/constants/api.ts`.
- **Done when** a search for `"/admin` and `"/api` finds only the two map files and the matcher, and every admin and public link works.

### Phase 2: auth

- `proxy.ts` reads top to bottom: Neon Auth's check, then the requested page added as `?next=` (the 19-line `rememberRequestedPage.ts` is folded in, its only caller).
- `features/auth/services/`: `authActions.ts` (sign in, sign up, sign out), `passwordActions.ts` (forgot, reset), `session.ts` (current session, admin check), `profiles.ts`, `neonAuth.ts`. `utils/adminEmails.ts` stays: three actions use it.
- `features/auth/utils/nextPath.ts` stays: one pure function, where to go after sign-in.
- Components: `AuthForm` keeps the hidden `next` field in place of the separate 10-line `NextPageField` if that reads more simply; nothing visible changes.
- **Done when** signed out, any admin address goes to login and back to that page after sign-in; sign-up, sign-out and password reset work as before.

### Phase 3: email and WhatsApp messages

- `constants/messages.ts`: one `MESSAGES` object, one entry per message, holding when it is sent, to whom, and the WhatsApp template name (replaces `constants/whatsappTemplates.ts`). Reading it answers "what does the site send, and when".
- Each feature gets a `messages/` folder with one file per channel, where each send function builds its own wording and sends it, so one message is one function:
  - `features/appointment/messages/bookingEmails.ts`, `bookingWhatsApp.ts`, `bookingMessageData.ts` (the one query)
  - `features/contact/messages/enquiryEmails.ts`, `enquiryWhatsApp.ts`
  - The old `emails/templates.ts`, `whatsapp/templates.ts` and send files fold into these.
- Unchanged: `services/mailer.ts` and `services/whatsapp.ts` (the only code talking to SMTP and Meta), the shared email look in `emails/`, every `after()` trigger, every word of every message.
- **Done when** a test booking and a contact form send the same emails and WhatsApp messages as today; `messages.md` points to the new files.

### Phase 4: booking and slots

- `features/appointment/utils/` goes from 11 files to about 3, each one topic:
  - `time.ts`: India date and clock maths (`istTime`, `clock`)
  - `slots.ts`: open start times from the working hours (`hours`, `slots`, `blocks`, `customerSlots`, `scheduleWeekly`)
  - `bookingRules.ts`: the checks in `appointment-rules.md` (`bookable`, `appointmentSlots`, `validateBooking`)
- `services/razorpay.ts` holds the order and both signature checks.
- `services/bookingApi.ts` calls the API through `API_URL`.
- Hooks (`useBooking`, `useRazorpayCheckout`, `useAvailability`) and `appointmentSlotActions` are read for wrappers with one caller.
- **Done when** `check:rules` and `check:booking` pass unchanged and a full test booking works (slot, payment, questionnaire, Meet link).

### Phase 5: admin

- All admin logic moves under `features/admin/`, in the usual folders, with files named by screen: `utils/dashboard.ts`, `utils/calendar.ts`, `utils/leads.ts`, `utils/appointments.ts`, `utils/schedule.ts`, `hooks/…`, `stores/useAdminStore.ts`, `types/…`, `constants/…`. `utils/admin`, `hooks/admin`, `stores/`, `types/admin` and the screen parts of `constants/admin` go away.
- Tiny files (`id.ts`, `plural.ts`, `initials.ts`, `generateMeetLink.ts`, `dataTableWidths.ts`) fold into their only caller or into one shared file.
- Hooks that only pass store calls and a toast through are written in the component that uses them.
- `components/admin/<screen>/` stays the UI; components import logic from `features/admin/`.
- **Done when** every admin screen (dashboard, leads, appointments, calendar, schedule, account, settings) works as before, with the same toasts, filters and bulk actions.

### Phase 6: public site and CMS

- Every page reads copy the same way (`getPage`, `getCollection`); no component imports page JSON.
- `features/cms/utils`: code used only by the import script moves next to it in `scripts/cms/`; what the site uses at runtime stays in one or two files.
- `types/<page>/` and shared hooks are checked for one-caller types and hooks.
- Unused files, exports and dependencies are removed.
- **Done when** every public page renders the same and Lighthouse on the home page stays at 100.

### Phase 7: blog posts in Cosmic

Goal: Mukta writes, edits and publishes blog posts in Cosmic, from her iPhone too, the same way she edits every other page. No deploy is needed.

**What Cosmic holds today** (read on 6 Dec 2026, bucket `eatrrite-production`): 9 singleton page types (`home-page`, `about-page`, `credentials`, `programs-page`, `pricing-page`, `cohort-page`, `contact-page`, `booking-page`, `privacy-page`) and two lists, `programs` (4) and `packages` (3). Lists use camelCase metafield keys matching the code's types (`seoTitle`, `imageAlt`), images are `file` fields, and the list order is the dashboard order. There is no blog type yet, and 20 media files.

**Decision:** one new list type, `posts` ("Blog Posts", singular "Blog Post"), one object per article. It follows the `programs` pattern so the code reads the same way, with two differences: the object's own **title** and **slug** are the article's title and address, so Mukta never types them twice; and the fields are written out by hand, because a date, a category list and a long text editor cannot be guessed from the JSON the way `cms:import` does.

| Field | Cosmic type | Holds |
| --- | --- | --- |
| Title (built in) | object title | H1 and card title |
| Slug (built in) | object slug | `/blog/<slug>` |
| `seoTitle` | text, required | Browser tab title, under about 60 characters |
| `seoDescription` | textarea, required | Search description, under about 155 characters |
| `category` | select: Weight, Diabetes, Gut Health, PMOS & Hormones, Perimenopause & Menopause, Mind & Lifestyle, Yoga (brief §11) | Card label, related posts |
| `publishedAt` | date (YYYY-MM-DD) | Date on the card and in Article data |
| `image` | file (image) | Featured image, from Cosmic's CDN |
| `imageAlt`, `imageCredit`, `imageSource` | text | Alt text, the credit line and its link (the licences need them) |
| `body` | rich-text (a markdown string) | The article: paragraphs, `##` headings, lists, bold and links |

- **Body:** today each article is a list of blocks (paragraph, H2, list). In Cosmic it becomes one rich-text field, which Cosmic returns as a markdown string. The page draws it with `react-markdown` (one well-known dependency, no raw HTML, so nothing unsafe can be pasted in), limited to headings, paragraphs, lists, bold, italics and links, each styled exactly like today's blocks. The 10 articles convert one to one. If the rich-text editor proves awkward on her iPhone, the `markdown` field type returns the same string and needs no code change.
- **Order:** newest first by `publishedAt`; posts with the same date keep the dashboard order. Done in code after one fetch, so no sortable-field setup is needed in Cosmic.
- **Reading:** `getPosts()` and `getPost(slug)` in `features/cms/services/cmsContent.ts`, beside `getPage` and `getCollection`: same cache tag `cms`, same webhook refresh, same fallback. An unknown slug shows the not-found page. A post published in Cosmic opens at its address on the first visit, then stays cached until the next publish.
- **Fallback:** the 10 article files stay in `features/blog/content/`, converted to the same shape (markdown `body`), as the copy shown if Cosmic cannot be reached. A post that exists only in Cosmic has no fallback; `/blog` then shows the others or its empty state.
- **Import, once:** `bun run cms:import-posts` (`scripts/cms-import-posts.ts`, beside `cms-import.ts`, with the write key from `.env.local`) stops if `posts` already exists, creates the type with the fields above, uploads the 10 images from `public/images/blog/`, and publishes the 10 posts in Set 1 order. `check:cms` gains one check: an article converted to Cosmic's shape and back comes out identical.
- **Callers:** `/blog`, `/blog/[slug]` and `app/sitemap.ts` read `getPosts()`; card text, related posts and Article data keep their logic.
- **Not in this phase:** the related program card and reels (task 2.11), share buttons, and moving the posts to `main` (written consent for the client stories first).
- **Done when** an edit to one post in Cosmic shows on `/blog` and the article page after Publish; a new post published in Cosmic appears at the top of `/blog` and in the sitemap; with Cosmic unreachable, the 10 articles still show; every article looks exactly as it does now.

### Phase 8: docs

- `RULES.md` (folder table, root maps), `README.md`, `requirements.md`, `appointment-rules.md` ("Where the rules live"), `messages.md` (code table), `database.md` and `cosmic.md` (the `posts` type and how Mukta adds a post, in place of "Adding a blog later") describe only what exists.
- This plan is ticked off.

## Progress

- [x] Phase 1: root maps (6 Dec 2026). Written out on purpose: Next's `proxy` matcher and the Vercel-host pattern in `redirects.ts` (Next needs literal patterns), the old addresses in `redirects.ts`, and `/thank-you` in `robots.ts` (a planned page, task 2.3)
- [x] Phase 2: auth (6 Dec 2026). `proxy.ts` now remembers the requested page itself (`rememberRequestedPage.ts` gone); `AuthForm` (one form switching on `mode`) split into `LoginForm` and `SignupForm` on the shared `AuthCard`, with `NextPageField` folded into `LoginForm`; unused `getProfile` removed. 15 auth files down to 13
- [x] Phase 3: email and WhatsApp messages (6 Dec 2026). `MESSAGES` in `constants/messages.ts` replaces `constants/whatsappTemplates.ts` and also holds the reminder hours; each send function now writes its own wording (`features/appointment/messages/`, `features/contact/messages/`), so 8 template and send files became 4; the reminder job moved beside them. Every payload checked byte-identical against the old code (24 outcomes, 17 messages)
- [x] Phase 4: booking and slots (6 Dec 2026). `features/appointment/utils/` went from 11 files to 5 (`time`, `hours`, `slots`, `bookingRules`, `appointmentSlots`): 3 would break the 120-line rule. `razorpaySignature.ts` folded into `services/razorpay.ts`; `useRazorpayCheckout` was a hook with no state, so it became `services/razorpayCheckout.ts`; the unused types barrel, `slotIso`, `slotIsoPlus` and two unused settings removed. One fix: a date like `2026-13-01` made `isValidDate` throw (a 500), now it is a 400. Old and new code compared on 2654 inputs, all identical; a test checkout opened and cancelled in the browser freed its slot
- [x] Phase 5: admin (6 Dec 2026). 89 files in seven folders became 64: all admin logic in `features/admin/` (`utils/` 14 files named by screen, `hooks/` 13, `stores/` 7, `types/` 8, `constants/` 7); `constants/admin/nav.ts` stays as the root map. Record types the booking and admin features share (`Appointment`, `Lead`, the schedule) moved to root `types/`; questionnaire helpers to `features/appointment/utils/questionnaire.ts`, so booking no longer imports admin. `id.ts` became `crypto.randomUUID()`; `plural`, `initials` and column widths share `utils/display.ts`; `generateMeetLink` folded into `meetLink.ts`; `useQueryId` into `useSelectedRow`; `useAppointmentBulkActions` into `AppointmentBulkBar`; a shared `useAppointmentSave` replaced two copies of the save toast. Old and new utils compared on 2594 inputs, all identical after two fixes in the new code (an empty time showed `12:undefined AM`). The four admin components over 120 lines and `components/shared/DateFilter` were split into child components (form header, footer and body; lead and service fields; one question and the choice question; `LeadBulkBar`; the date filter's preset menu), so every file outside `components/ui` is now under 120 lines except the questionnaire's starting data. Tested in Chrome on every admin screen. One older bug fixed: in the new-appointment form, Continue on the questionnaire step created the appointment at once, skipping the Meet link step (the Continue and Create buttons shared one element)
- [x] Phase 6: public site and CMS (6 Dec 2026). Every page reads copy with `getPage`/`getCollection`; the one component that imported JSON (`QuestionnaireForm`, `questionnaire.json`) now reads a 4-line constant, `questionnaireIntro.ts` (the other 5 fields were unused; the questionnaire stays out of Cosmic on purpose). `toCosmic.ts` and `metafields.ts`, used only by the import, moved to `scripts/cms/`. Removed: the home `ProgramsSection` and `ProgramTabs` (off the page since an earlier redesign, the last lint warning), `lib/data/slots.ts` (an old preview), `hooks/useHydrated`, the empty `types/<page>/` folders, `@gsap/react`, two unused exports and the `export` on 37 names used only in their own file. The three one-caller hooks stay: each is a small browser hook, and `useProgressToast` is a named UI rule. All 19 public addresses (pages, 404, sitemap, robots) render the same HTML as before, checked against a build of the last commit. Lighthouse on the local production build is unchanged: mobile 83 on three runs (83 before), desktop 97 to 99; both builds load the same 981 KB. The 100 in `tasks.md` was not reproduced locally
- [x] Phase 7: blog posts in Cosmic (6 Dec 2026). The 10 articles now hold one markdown `body` (each checked to draw the same HTML as its old blocks) and are the fallback; `getPosts()` reads the `posts` type, newest first, leaving out a post with an empty required field; `ArticleMarkdown` draws the body with `react-markdown` (the only new dependency) in place of `ArticleBlock`. No separate `getPost(slug)`: pages find the post in the one cached `getPosts()`, which related posts need anyway. `bun run cms:import-posts` created the type, 10 images and 10 posts in the live bucket; they read back identical. `/blog`, the 10 articles and the sitemap render the same HTML as the last commit, from the files and from Cosmic (only the image addresses change, to the Cosmic CDN). Still to test on the live site: an edit and a new post published in the dashboard
- [x] Phase 8: docs (6 Dec 2026). Every file path and code name in the docs checked against the code. `messages.md` names the email send functions (the separate email templates went in Phase 3); `RULES.md` and `README.md` list `features/blog/` and `scripts/`; `cosmic.md` has the `posts` type and how to add a post in place of "Adding a blog later"; `requirements.md` and `tasks.md` match
