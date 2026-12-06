# Cosmic (CMS)

How the site's text and images are edited in Cosmic, and how the code reads them.

## What Cosmic is, and why we use it

Cosmic is a **headless CMS**: a dashboard to edit content, plus an API that hands that content to your own site. It does not build or host pages; our Next.js site still draws every page, and Cosmic only stores the words and pictures. It gives us a dashboard Mukta can use without a developer or a deploy, image storage on a CDN, an API (`@cosmicjs/sdk`) and webhooks that call our site when content changes.

Before Cosmic, all copy lived in JSON files (`constants/<page>/content.json`), so changing a sentence meant a code change and a deploy. Now the copy lives in Cosmic; the JSON files stay as the starting data and the backup.

| Word | Meaning here |
| --- | --- |
| Bucket | One content store: `eatrrite-production` (project "Eatrrite") |
| Object type / object | A kind of content and one entry of it, like a table and a row. "Home Page" is one object |
| Singleton | A type that holds exactly one object. Every page type is one |
| Metafield | One field: `text`, `textarea`, `switch`, `file` (image), `parent` (a group), `repeater` (a list, such as FAQs) |
| Read key / write key | API passwords: read gets content, write changes it |
| Webhook | A URL Cosmic calls after a change |

## 1. Account setup (done once)

1. The project lives on the client account (marketing.eatrrite@gmail.com), bucket `eatrrite-production`.
2. Cosmic's "migrate from URL" tool had scraped the old site into one `Pages` type. It only saw what showed at page load (one program, no hero slides), so we deleted it.
3. Bucket → Settings → **API keys** gives the slug and keys; they go in `.env.local` and Vercel (see Environment).

## 2. Write: the one-time import

`bun run cms:import` (`scripts/cms-import.ts`) copies the JSON files into Cosmic, on your computer, with the write key:

1. It stops if any of our object types exist, so it never overwrites edits made in Cosmic.
2. It uploads every image the JSON names (`/images/...` in `public/`) to Cosmic Media.
3. It builds each content model from the JSON (`scripts/cms/metafields.ts`): a group becomes a `parent`, a list a `repeater` (plain text lists get one `item` field), an image path a `file`, `true`/`false` a `switch`, long text a `textarea`. Keys stay the JSON keys.
4. It publishes one object per page and one per program and package, in site order (`scripts/cms/toCosmic.ts`). Code only the import uses lives in `scripts/cms/`; the site itself needs only `features/cms/sources.ts`, `services/cmsContent.ts` and `utils/fromCosmic.ts` with `utils/shapes.ts`.

| Cosmic type | JSON file | Used on |
| --- | --- | --- |
| `home-page` | `constants/home/content.json` | `/`, quote on `/about` and program pages |
| `about-page`, `credentials` | `constants/about/content.json`, `credentials.json` | `/about`, `/about/doctors`, `/media`, home strip |
| `programs-page` | `constants/programs/content.json` | `/programs`, program pages |
| `pricing-page`, `cohort-page`, `contact-page`, `privacy-page` | `constants/pricing/`, `cohort/`, `contact/` `content.json`; `constants/legal/privacy.json` | Their pages |
| `booking-page` | `features/appointment/constants/content.json` | `/book` |
| `programs` (4), `packages` (3) | `constants/programs/programs.json`, `packages.json` | Program pages, home, footer, contact, pricing |

The list is `features/cms/sources.ts`. `bun run check:cms` proves the round trip: JSON → Cosmic format → back must come out identical.

## 3. Read: how a page gets its content

```ts
const home = await getPage("home-page");          // one page object
const programs = await getCollection("programs"); // a list, in Cosmic order
```

Both live in `features/cms/services/cmsContent.ts`. Each call:

1. Asks Cosmic with the **read key**, on the server only; the key never reaches the browser.
2. Turns the answer back into the exact shape of the JSON file (`features/cms/utils/fromCosmic.ts`), so components keep their types: images become their URL, empty list fields are left out.
3. **Falls back to the JSON file** if Cosmic fails (one `try/catch`, logged).
4. Is cached (`"use cache"`, tag `cms`, life `hours`); Cosmic is asked again after the webhook or when the cache runs out.

Client components cannot fetch, so their server parent passes the data as props (the layout gives program names to the WhatsApp button). Helpers take copy as an argument: `whatsappMessageFor(pathname, programs)`, `personData(articles)`. Images come from `cdn.cosmicjs.com`, allowed in `next.config.ts`, so `next/image` still resizes them.

## 4. Webhook: how an edit reaches the live site

```
Mukta edits in Cosmic → Publish
  → Cosmic calls POST https://www.eatrrite.com/api/cms/revalidate (header x-webhook-secret)
  → the route checks the secret, then revalidateTag("cms")
  → the next visitor gets fresh content from Cosmic
```

Route: `app/api/cms/revalidate/route.ts` (a wrong secret gets `401`). Cosmic setup (Bucket → Settings → Webhooks): that URL, resource `objects`, all types, events created, edited and deleted, payload off, header `x-webhook-secret`. Without the webhook, edits appear within about an hour.

## Environment

| Name | `.env.local` | Vercel |
| --- | --- | --- |
| `COSMIC_BUCKET_SLUG`, `COSMIC_READ_KEY`, `COSMIC_WEBHOOK_SECRET` | yes | yes |
| `COSMIC_WRITE_KEY` | yes | **never**: only the import script writes |

Without the slug and read key, every page shows the JSON copy.

## Things to know

- **Cosmic is the source of truth.** Editing a page's JSON changes only the fallback.
- **New field:** add it to the JSON and a metafield with the **same key** in Cosmic; until then the page shows the JSON value.
- **Quirk:** a list item without an image gets the previous item's image, so the import sends every field, `null` when empty.
- **Quirk:** deleting an object type through the API left its objects behind; delete objects first, then types and media.
- **Free plan:** 10,000 uncached requests a month, 1,000 objects, 50 types; the cache keeps us far below.
- **Not in Cosmic, on purpose:** page SEO titles and descriptions (in each `page.tsx`, as the brief words them; blog posts have their own in Cosmic), banner titles, the questionnaire questions, booking messages, the logo and banner photo.

## Blog posts

Each article is one object of the list type `posts` ("Blog Posts"). Mukta writes, edits and publishes them in Cosmic (also from her iPhone); no deploy is needed.

| Field | Type | Holds |
| --- | --- | --- |
| Title, Slug | Cosmic's own | The H1 and card title; the address `/blog/<slug>` |
| `seoTitle`, `seoDescription` | text, textarea (required) | Browser tab title (under 60 characters), search description (under 155) |
| `category` | select (required) | Weight, Diabetes, Gut Health, PMOS & Hormones, Perimenopause & Menopause, Mind & Lifestyle, Yoga |
| `publishedAt` | date (required) | Date on the card, author box and Article data; newest first |
| `image`, `imageAlt` | image, text (required) | Featured image and its alt text |
| `imageCredit`, `imageSource` | text | Credit line and photo page, when the licence asks for one |
| `body` | rich text (required) | The article, a markdown string |

**To add a post:** Cosmic → Objects → Blog Posts → Add Blog Post. Type the title; check the slug (lowercase words joined with hyphens, it becomes the address and should not change later). Fill in the SEO title and description, the category, Published on, the featured image and its description, and the credit if the photo's licence asks for one. Write the article; use Heading 2 for section headings. Publish. The post is on `/blog`, at its address and in the sitemap from the next visit. To change a post, edit and Publish again.

- **Read:** `getPosts()` in `features/cms/services/cmsContent.ts` (same cache tag and webhook as the pages) turns each object into an `Article` (`features/cms/utils/posts.ts`), newest first; posts with the same date keep the dashboard order. A post with an empty required field or a bad date is left out with a log line.
- **Draw:** `ArticleMarkdown` draws the body with `react-markdown`: paragraphs, headings (`#` and `##` as H2, `###` as H3), lists, bold, italics and links. Images, code, tables and raw HTML keep only their text. The first paragraph is the card excerpt.
- **Fallback:** if Cosmic fails, or has no `posts` type yet, the ten Set 1 articles in `features/blog/content/` are shown. A post that exists only in Cosmic has no fallback.
- **New post:** it opens at its address on the first visit and is in the sitemap. An unknown slug shows the 404 page.
- **Import, once (done 6 Dec 2026):** `bun run cms:import-posts` (`scripts/cms-import-posts.ts`, fields in `scripts/cms/postFields.ts`) stops if `posts` exists, creates the type (before any upload, so a rejected field changes nothing), uploads the ten images from `public/images/blog/` and publishes the ten posts. It writes to the live bucket. `bun run check:cms` checks each article survives the trip into Cosmic and back.
- **Later:** if the rich-text editor is awkward on her iPhone, the `markdown` field type returns the same string, with no code change. Still open from task 2.11: the related program card, reels and share buttons.
