import { releaseHold } from "@/features/appointment/services/bookingDb";
import { fail, ok, readJson } from "@/utils/apiResponse";
import { isUuid } from "@/utils/validate";

// POST /api/appointments/release → frees a held slot when the customer closes or fails the payment.
export async function POST(request: Request) {
  const { holdId } = await readJson(request);
  if (!isUuid(holdId)) return fail("Unknown hold.");
  try {
    await releaseHold(holdId);
    return ok({ released: true });
  } catch (error) {
    console.error("Release hold failed", error);
    return fail("Could not free the slot.", 500);
  }
}
