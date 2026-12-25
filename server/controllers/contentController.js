import { COLLECTION_KEYS, PAGE_KEYS, POSTS_KEY } from "../constants/cmsKeys";
import { cosmic } from "../lib/cosmic";

// The website shows its own copy of the text when Cosmic fails, so this only needs a log line and a 502
function sendCosmicError(res, key, error) {
  // Cosmic's own error has a message; a lost connection comes without any error
  console.error(`Cosmic: could not load "${key}":`, error?.message ?? "no answer");
  res.status(502).json({ error: "The site text could not be loaded." });
}

// The text of one page
export async function getPage(req, res) {
  const { key } = req.params;
  if (!PAGE_KEYS.includes(key)) return res.status(404).json({ error: "Page not found." });
  try {
    const { object } = await cosmic().objects.findOne({ type: key, slug: key }).props("metadata");
    res.json(object.metadata);
  } catch (error) {
    sendCosmicError(res, key, error);
  }
}

// The programs or packages, in the order set in Cosmic
export async function getCollection(req, res) {
  const { key } = req.params;
  if (!COLLECTION_KEYS.includes(key)) return res.status(404).json({ error: "Collection not found." });
  try {
    const { objects } = await cosmic().objects.find({ type: key }).props("metadata").sort("order");
    res.json(objects.map((object) => object.metadata));
  } catch (error) {
    sendCosmicError(res, key, error);
  }
}

// The blog posts, in the order set in Cosmic
export async function getPosts(_req, res) {
  try {
    const { objects } = await cosmic().objects.find({ type: POSTS_KEY }).props("title,slug,metadata").sort("order");
    res.json(objects);
  } catch (error) {
    sendCosmicError(res, POSTS_KEY, error);
  }
}
