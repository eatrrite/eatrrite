// What a server action returns: the result, or a message the page can show.
// Server actions return errors instead of throwing, because thrown messages are hidden in production.
export type ActionResult<T extends object = object> = ({ ok: true } & T) | { ok: false; error: string };

/** An error written for the person using the page. Any other error shows the fallback text instead. */
export class UserError extends Error {}

export async function attempt<T extends object>(work: () => Promise<T>, fallback: string): Promise<ActionResult<T>> {
  try {
    return { ok: true, ...(await work()) };
  } catch (error) {
    if (error instanceof UserError) return { ok: false, error: error.message };
    console.error(fallback, error);
    return { ok: false, error: fallback };
  }
}
