import { isUuid } from "./validate";

const MAX_IDS = 1000;

// The ids of a bulk action: well formed and each once. Gives { ids }, or { error } for none or too many
export function cleanIds(ids) {
  const list = Array.isArray(ids) ? ids : [];
  const unique = [...new Set(list.filter(isUuid))];
  if (unique.length === 0) return { error: "Nothing selected." };
  if (unique.length > MAX_IDS) return { error: `Select at most ${MAX_IDS} at a time.` };
  return { ids: unique };
}
