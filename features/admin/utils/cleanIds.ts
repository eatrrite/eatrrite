import { UserError } from "@/utils/actionResult";
import { isUuid } from "@/utils/validate";

const MAX_IDS = 1000;

// The ids a server action may work on: well formed, each once, and not too many at a time.
export function cleanIds(ids: unknown): string[] {
  const list = Array.isArray(ids) ? ids : [];
  const unique = [...new Set(list.filter(isUuid))];
  if (unique.length === 0) throw new UserError("Nothing selected.");
  if (unique.length > MAX_IDS) throw new UserError(`Select at most ${MAX_IDS} at a time.`);
  return unique;
}
