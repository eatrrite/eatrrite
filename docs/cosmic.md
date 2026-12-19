# Cosmic (CMS)

Cosmic stores the site's words and pictures so Mukta can edit them without a developer. Next.js still draws every page. Account: marketing.eatrrite@gmail.com, bucket `eatrrite-production`.

## How it works

```
Edit in Cosmic → Publish → POST /api/cms/revalidate (header x-webhook-secret) → next visitor sees the new copy
```

- Pages read copy with `getPage("home-page")`, `getCollection("programs")` and `getPosts()` (`features/cms/services/cmsContent.ts`), on the server, cached under the tag `cms`.
- **Cosmic is the source of truth.** The JSON in `constants/` and the articles in `features/blog/content/` are only the fallback when Cosmic fails or its keys are missing.
- Without the webhook, an edit appears within about an hour.
- Webhook setup (Bucket → Settings → Webhooks): the URL above on www.eatrrite.com, resource `objects`, all types, events created, edited and deleted, payload off.

## What is in it

| Cosmic type | Used on |
| --- | --- |
| `home-page`, `about-page`, `programs-page`, `pricing-page`, `cohort-page`, `contact-page`, `privacy-page`, `booking-page` | Their pages |
| `credentials` | About, doctors, media, home strip |
| `programs` (4), `packages` (3) | Program pages, home, footer, contact, pricing |
| `posts` | Blog |

The list in code, with each fallback file: `features/cms/sources.ts`.

**Not in Cosmic, on purpose:** page SEO titles and descriptions, banner titles, the questionnaire, booking messages, the logo and banner photo.

## Add or edit a blog post

1. Cosmic → Objects → Blog Posts → Add Blog Post (or open one to edit).
2. Type the title. Check the slug: it becomes `/blog/<slug>` and should not change later.
3. Fill in the SEO title (under 60 characters), SEO description (under 155), category, Published on, featured image and its description.
4. Add the image credit and source if the photo's licence asks for them.
5. Write the article. Use Heading 2 for section headings.
6. Publish. It appears on `/blog` and in the sitemap, newest first.

A post with an empty required field is left out, with a log line. Images, tables and code inside the article text are not shown.

## For developers

- **New field:** add it to the JSON and add a metafield with the **same key** in Cosmic.
- `COSMIC_WRITE_KEY` is only for the import scripts (`cms:import`, `cms:import-posts`). Both already ran; they stop if the content exists.
- `bun run check:cms` checks that the copy survives the trip into Cosmic and back.
- A list item without an image gets the previous item's image, so send `null` for empty fields.
- Delete objects before their type; deleting a type leaves its objects behind.
- Free plan: 10,000 uncached requests a month, 1,000 objects.
