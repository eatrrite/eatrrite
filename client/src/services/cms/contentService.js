import axios from "axios";
import { API_URL } from "@/constants/API";

// Pages show the JSON copy when the API takes longer than this, for example while it wakes up
const TIMEOUT_MS = 5000;

// One page's copy, as Cosmic stores it
export async function fetchPage(key) {
  const res = await axios({ url: `${API_URL.GET_PAGE.url}/${key}`, method: API_URL.GET_PAGE.type, timeout: TIMEOUT_MS });
  return res.data;
}

// Every item of a collection (programs, packages), in site order
export async function fetchCollection(key) {
  const res = await axios({ url: `${API_URL.GET_COLLECTION.url}/${key}`, method: API_URL.GET_COLLECTION.type, timeout: TIMEOUT_MS });
  return res.data;
}

// Every blog post
export async function fetchPosts() {
  const res = await axios({ url: API_URL.GET_POSTS.url, method: API_URL.GET_POSTS.type, timeout: TIMEOUT_MS });
  return res.data;
}
