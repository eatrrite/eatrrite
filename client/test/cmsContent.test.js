// Checks how site copy from Cosmic is read back into the shape of the JSON files.
import { expect, test } from "bun:test";
import { ARTICLES } from "@/constants/blog";
import { CMS_COLLECTIONS, CMS_PAGES } from "@/constants/cms/cmsSources";
import { fromCosmic, fromCosmicItem } from "@/utils/cms/fromCosmic";
import { newestFirst, readPost } from "@/utils/cms/posts";
import { isImagePath, isRecord, ITEM_KEY } from "@/utils/cms/shapes";

// JSON copy as Cosmic returns it: an image is { url }, a list of plain values is [{ item }].
function asCosmic(value) {
  if (Array.isArray(value)) return value.map((item) => (isRecord(item) ? asCosmic(item) : { [ITEM_KEY]: asCosmic(item) }));
  if (isRecord(value)) return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, asCosmic(inner)]));
  return isImagePath(value) ? { url: value } : value;
}

function postFromCosmic({ slug, title, ...metadata }) {
  return { slug, title, metadata: { ...metadata, image: { url: metadata.image } } };
}

test.each(Object.entries(CMS_PAGES))("page %s", (_key, content) => {
  expect(fromCosmic(asCosmic(content), content)).toEqual(content);
});

test.each(Object.entries(CMS_COLLECTIONS))("collection %s", (_key, items) => {
  expect(items.map((item) => fromCosmicItem(asCosmic(item), items))).toEqual(items);
});

test("a list item field the editor left empty is left out, never filled from the JSON", () => {
  const template = { items: [{ name: "A", image: "/images/a.jpg" }, { name: "B" }] };
  const emptied = fromCosmic({ items: [{ name: "C", image: null }, { name: "D", image: "" }] }, template);
  expect(emptied).toStrictEqual({ items: [{ name: "C" }, { name: "D" }] });
});

test("a page field Cosmic does not return keeps the JSON value", () => {
  expect(fromCosmic({}, { title: "Hi" })).toEqual({ title: "Hi" });
});

test("each article is read back unchanged", () => {
  for (const article of ARTICLES) expect(readPost(postFromCosmic(article))).toEqual(article);
});

test("a post with an empty required field or a bad date is left out; a select read as { value } works", () => {
  const readWith = (changes) => readPost(postFromCosmic({ ...ARTICLES[0], ...changes }));
  expect(readWith({ body: "" })).toBeNull();
  expect(readWith({ publishedAt: "28 Nov" })).toBeNull();
  expect(readWith({ category: { value: "Yoga" } })?.category).toBe("Yoga");
});

test("newest first; the same date keeps the order", () => {
  const dated = (slug, publishedAt) => ({ ...ARTICLES[0], slug, publishedAt });
  const posts = newestFirst([dated("a", "2026-01-01"), dated("b", "2026-02-01"), dated("c", "2026-01-01")]);
  expect(posts.map((post) => post.slug)).toEqual(["b", "a", "c"]);
});
