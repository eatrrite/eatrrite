// One-time import of the blog articles (features/blog/content) into Cosmic: creates the "posts"
// object type, uploads each featured image and publishes the posts in Set 1 order.
// Usage: bun run cms:import-posts
// It stops if the "posts" type already exists, so it never overwrites posts edited in Cosmic.
// To start over, delete the posts, then the "posts" type, in the Cosmic dashboard first.
import { createBucketClient } from "@cosmicjs/sdk";
import { CMS_POSTS } from "@/features/cms/sources";
import { isRecord } from "@/features/cms/utils/shapes";
import { POST_CATEGORIES, POST_FIELDS, toCosmicPost } from "./cms/postFields";
import { uploadImages } from "./cms/uploadImages";

const cosmic = createBucketClient({
  bucketSlug: process.env.COSMIC_BUCKET_SLUG ?? "",
  readKey: process.env.COSMIC_READ_KEY ?? "",
  writeKey: process.env.COSMIC_WRITE_KEY ?? "",
});

const ARTICLES = CMS_POSTS.fallback;

function assertKeysAreSet(): void {
  const missing = ["COSMIC_BUCKET_SLUG", "COSMIC_READ_KEY", "COSMIC_WRITE_KEY"].filter((name) => !process.env[name]);
  if (missing.length > 0) throw new Error(`Missing in .env.local: ${missing.join(", ")}. Nothing was imported.`);
}

// Every article's category must be one Cosmic offers, or the post would be saved without one.
function assertCategoriesAreKnown(): void {
  const unknown = ARTICLES.filter((article) => !POST_CATEGORIES.includes(article.category));
  if (unknown.length > 0) throw new Error(`Unknown category in: ${unknown.map((a) => a.slug).join(", ")}. Nothing was imported.`);
}

// Cosmic answers 404 when the bucket has no object types at all.
async function assertPostsTypeIsNew(): Promise<void> {
  try {
    const { object_types } = (await cosmic.objectTypes.find()) as { object_types?: { slug: string }[] };
    const exists = (object_types ?? []).some((type) => type.slug === CMS_POSTS.type);
    if (exists) throw new Error(`"${CMS_POSTS.type}" is already in Cosmic. Nothing was imported.`);
  } catch (error) {
    if (isRecord(error) && error.status === 404) return;
    throw error;
  }
}

async function createPostsType(): Promise<void> {
  const { type, title, singular, emoji } = CMS_POSTS;
  await cosmic.objectTypes.insertOne({ title, singular, slug: type, emoji, metafields: POST_FIELDS });
  console.log(`  type   ${type}`);
}

async function publishPosts(media: Map<string, string>): Promise<void> {
  for (const article of ARTICLES) {
    const imageName = media.get(article.image);
    if (!imageName) throw new Error(`No uploaded image for ${article.slug}. Posts before it were published.`);
    await cosmic.objects.insertOne(toCosmicPost(article, imageName));
    console.log(`  post   ${article.slug}`);
  }
}

function describe(error: unknown): string {
  if (error instanceof Error) return error.message;
  return JSON.stringify(error);
}

try {
  assertKeysAreSet();
  assertCategoriesAreKnown();
  await assertPostsTypeIsNew();
  // The type first: if Cosmic rejects the fields, no images are uploaded.
  await createPostsType();
  console.log(`Uploading ${ARTICLES.length} images…`);
  const media = await uploadImages(cosmic, ARTICLES.map((article) => article.image));
  console.log("Publishing posts…");
  await publishPosts(media);
  console.log("Done. Open Cosmic → Objects → Blog Posts to check.");
} catch (error) {
  console.error(`Import failed: ${describe(error)}`);
  process.exitCode = 1;
}
