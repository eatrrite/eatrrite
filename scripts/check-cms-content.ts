// Checks that site copy survives the trip into Cosmic and back unchanged: every page and
// collection is converted to Cosmic metadata, read back as Cosmic returns it (a media field
// becomes { url }), and must equal its JSON file. Run: bun run check:cms
import assert from "node:assert/strict";
import { CMS_COLLECTIONS, CMS_PAGES, CMS_POSTS } from "@/features/cms/sources";
import { fromCosmic, fromCosmicItem } from "@/features/cms/utils/fromCosmic";
import { newestFirst, readPost } from "@/features/cms/utils/posts";
import { isImagePath, isRecord } from "@/features/cms/utils/shapes";
import { POST_CATEGORIES, toCosmicPost } from "./cms/postFields";
import { toCosmic, toCosmicItem } from "./cms/toCosmic";
import { collectImagePaths } from "./cms/uploadImages";

function asCosmicRead(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(asCosmicRead);
  if (isRecord(value)) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, asCosmicRead(v)]));
  return isImagePath(value) ? { url: value } : value;
}

// Each image "uploads" under its own path, so a read-back URL equals the original path.
function roundTrip(content: unknown): unknown {
  const media = new Map(collectImagePaths(content).map((path) => [path, path]));
  return asCosmicRead(toCosmic(content, media));
}

function roundTripItem(item: unknown, items: readonly unknown[]): unknown {
  const media = new Map(collectImagePaths(items).map((path) => [path, path]));
  return asCosmicRead(toCosmicItem(item, items, media));
}

for (const [key, page] of Object.entries(CMS_PAGES)) {
  assert.deepEqual(fromCosmic(roundTrip(page.content), page.content), page.content, `page ${key}`);
}

for (const [key, collection] of Object.entries(CMS_COLLECTIONS)) {
  const read = collection.items.map((item) => fromCosmicItem(roundTripItem(item, collection.items), collection.items));
  assert.deepEqual(read, [...collection.items], `collection ${key}`);
}

// A list item field the editor left empty is left out, never filled from the JSON.
const template = { items: [{ name: "A", image: "/images/a.jpg" }, { name: "B" }] };
const emptied = fromCosmic({ items: [{ name: "C", image: null }, { name: "D", image: "" }] }, template);
assert.deepEqual(emptied, { items: [{ name: "C" }, { name: "D" }] }, "empty list item fields");

// A page field Cosmic does not return keeps the JSON value.
assert.deepEqual(fromCosmic({}, { title: "Hi" }), { title: "Hi" }, "missing page field");

// Each article survives the trip into Cosmic and back: the image is read back as { url }.
for (const article of CMS_POSTS.fallback) {
  const { metadata, ...object } = toCosmicPost(article, article.image);
  const read = readPost({ ...object, metadata: { ...metadata, image: { url: metadata.image } } });
  assert.deepEqual(read, article, `post ${article.slug}`);
  assert.ok(POST_CATEGORIES.includes(article.category), `category of ${article.slug}`);
}

// A post with an empty required field or a bad date is left out; a select read as { value } works.
const sample = toCosmicPost(CMS_POSTS.fallback[0], "/images/a.webp");
assert.equal(readPost({ ...sample, metadata: { ...sample.metadata, body: "" } }), null, "post without body");
assert.equal(readPost({ ...sample, metadata: { ...sample.metadata, publishedAt: "28 Nov" } }), null, "post with bad date");
assert.equal(readPost({ ...sample, metadata: { ...sample.metadata, category: { value: "Yoga" } } })?.category, "Yoga", "select as object");

// Newest first; the same date keeps the order.
const dated = (slug: string, publishedAt: string) => ({ ...CMS_POSTS.fallback[0], slug, publishedAt });
const order = newestFirst([dated("a", "2026-01-01"), dated("b", "2026-02-01"), dated("c", "2026-01-01")]).map((post) => post.slug);
assert.deepEqual(order, ["b", "a", "c"], "posts newest first");

console.log("CMS content checks passed.");
