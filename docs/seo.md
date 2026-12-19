# SEO

Goal: www.eatrrite.com is the first result for "Eat Rrite" and "eatrrite".

## Decisions

- **Main address:** `https://www.eatrrite.com`. eatrrite.com and the public pages of eatrrite.vercel.app redirect to it.
- **Brand name:** Eat Rrite, always with the space. Joined spellings appear only in structured data (`alternateName`).
- **Presence:** online, across India and abroad. No city names in titles or descriptions. Pages show only the head operations line.
- **Addresses** (`BRAND.addresses`) go only in structured data and the Google Business Profile: Sainikpuri, Secunderabad (primary); Sus Road, Pune; Sahastradhara Road, Dehradun.
- **No bought links, link swaps, mass directories, Product Hunt or footer badges.**

## In the code

- Titles, descriptions, canonicals and share previews: `pageMetadata()` in `utils/seo.ts`.
- Structured data: `utils/structuredData.ts`. Sitemap and robots: `app/sitemap.ts`, `app/robots.ts`.
- Search Console, Bing and GA4 values come from `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION` and `GA_MEASUREMENT_ID`.

## Owner steps (marketing.eatrrite@gmail.com)

- [x] Search Console verified, sitemap submitted (19 Nov 2026)
- [x] Google Business Profile: Nutritionist, Sainikpuri address shown, service area India
- [x] GA4 tag live on the site
- [ ] Search Console: request indexing for Home, About, Programs and each program page
- [ ] GA4: link it to Search Console (Admin → Product links)
- [ ] Bing Webmaster Tools: import from Search Console
- [ ] Google Alerts for "Eat Rrite", "eatrrite.com" and "Mukta Patil"
- [ ] Links back to the site: Instagram, YouTube, Facebook, LinkedIn, Medium, newspaper author bios, event hosts, Bing Places, Apple Business Connect, Justdial, Practo
- [ ] Recheck the Pages report and `site:eatrrite.com`

No one can promise a ranking. Brand searches usually move in weeks; searches like "diabetes diet plan Indian food" take months and depend on articles and links.
