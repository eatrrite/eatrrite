import { createBucketClient } from "@cosmicjs/sdk";

// The Cosmic bucket that holds the site text, read-only
export function cosmic() {
  return createBucketClient({
    bucketSlug: process.env.COSMIC_BUCKET_SLUG,
    readKey: process.env.COSMIC_READ_KEY,
  });
}
