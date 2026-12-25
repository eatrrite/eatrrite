import { cacheLife } from "next/cache";
import { ARTICLES } from "@/constants/blog";
import { CMS_COLLECTIONS, CMS_PAGES } from "@/constants/cms/cmsSources";
import { fetchCollection, fetchPage, fetchPosts } from "@/services/cms/contentService";
import { fromCosmic, fromCosmicItem } from "@/utils/cms/fromCosmic";
import { newestFirst, readPost } from "@/utils/cms/posts";
import { isRecord } from "@/utils/cms/shapes";

// Site copy from Cosmic, read through the API while a page renders on the server. Pages keep it
// and refresh it every 5 minutes, so a publish in Cosmic shows by itself. When the API or Cosmic
// fails, the page shows the JSON copy instead.
const REFRESH = { stale: 300, revalidate: 300, expire: 86400 };

export async function getPage(key) {
  "use cache";
  cacheLife(REFRESH);
  const fallback = CMS_PAGES[key];
  try {
    return fromCosmic(await fetchPage(key), fallback);
  } catch (error) {
    console.error(`Could not load "${key}", showing the JSON copy: ${error.message}`);
    return fallback;
  }
}

export async function getCollection(key) {
  "use cache";
  cacheLife(REFRESH);
  const fallback = CMS_COLLECTIONS[key];
  try {
    const items = await fetchCollection(key);
    return items.map((item) => fromCosmicItem(item, fallback));
  } catch (error) {
    console.error(`Could not load "${key}", showing the JSON copy: ${error.message}`);
    return [...fallback];
  }
}

// Every blog post, newest first. A post with an empty required field is left out with a log
// line. When the API or Cosmic fails, the article files are shown instead.
export async function getPosts() {
  "use cache";
  cacheLife(REFRESH);
  try {
    return newestFirst(readPosts(await fetchPosts()));
  } catch (error) {
    console.error(`Could not load the blog posts, showing the article files: ${error.message}`);
    return newestFirst(ARTICLES);
  }
}

function readPosts(objects) {
  const posts = [];
  for (const object of objects) {
    const post = readPost(object);
    if (!post) {
      console.error(`Cosmic: blog post "${postName(object)}" has an empty required field, so it is not shown.`);
      continue;
    }
    posts.push(post);
  }
  return posts;
}

function postName(object) {
  if (isRecord(object) && typeof object.slug === "string") return object.slug;
  return "unknown";
}
