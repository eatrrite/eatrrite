// Checks that site copy survives the trip into Cosmic and back unchanged: every page and
// collection is converted to Cosmic metadata, read back as Cosmic returns it (a media field
// becomes { url }), and must equal its JSON file.
import { expect, test } from "bun:test";
import { CMS_COLLECTIONS, CMS_PAGES, CMS_POSTS } from "@/features/cms/sources";
import { fromCosmic, fromCosmicItem } from "@/features/cms/utils/fromCosmic";
import { newestFirst, readPost } from "@/features/cms/utils/posts";
import { isImagePath, isRecord } from "@/features/cms/utils/shapes";
import { POST_CATEGORIES, toCosmicPost } from "@/scripts/cms/postFields";
import { toCosmic, toCosmicItem } from "@/scripts/cms/toCosmic";
import { collectImagePaths } from "@/scripts/cms/uploadImages";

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

test.each(Object.entries(CMS_PAGES))("page %s", (_key, page) => {
  expect(fromCosmic(roundTrip(page.content), page.content)).toEqual(page.content);
});

test.each(Object.entries(CMS_COLLECTIONS))("collection %s", (_key, collection) => {
  const read = collection.items.map((item) => fromCosmicItem(roundTripItem(item, collection.items), collection.items));
  expect(read).toEqual([...collection.items]);
});

test("a list item field the editor left empty is left out, never filled from the JSON", () => {
  const template = { items: [{ name: "A", image: "/images/a.jpg" }, { name: "B" }] };
  const emptied: unknown = fromCosmic({ items: [{ name: "C", image: null }, { name: "D", image: "" }] }, template);
  expect(emptied).toStrictEqual({ items: [{ name: "C" }, { name: "D" }] });
});

test("a page field Cosmic does not return keeps the JSON value", () => {
  expect(fromCosmic({}, { title: "Hi" })).toEqual({ title: "Hi" });
});

test("each article survives the trip", () => {
  for (const article of CMS_POSTS.fallback) {
    const { metadata, ...object } = toCosmicPost(article, article.image);
    expect(readPost({ ...object, metadata: { ...metadata, image: { url: metadata.image } } })).toEqual(article);
    expect(POST_CATEGORIES).toContain(article.category);
  }
});

test("a post with an empty required field or a bad date is left out; a select read as { value } works", () => {
  const sample = toCosmicPost(CMS_POSTS.fallback[0], "/images/a.webp");
  const readWith = (changes: Record<string, unknown>) => readPost({ ...sample, metadata: { ...sample.metadata, ...changes } });
  expect(readWith({ body: "" })).toBeNull();
  expect(readWith({ publishedAt: "28 Nov" })).toBeNull();
  expect(readWith({ category: { value: "Yoga" } })?.category).toBe("Yoga");
});

test("newest first; the same date keeps the order", () => {
  const dated = (slug: string, publishedAt: string) => ({ ...CMS_POSTS.fallback[0], slug, publishedAt });
  const posts = newestFirst([dated("a", "2026-01-01"), dated("b", "2026-02-01"), dated("c", "2026-01-01")]);
  expect(posts.map((post) => post.slug)).toEqual(["b", "a", "c"]);
});
