// Waits for several messages sent at the same time. One failing never stops the others, and an
// unexpected failure is logged.
export async function sendAll(messages: Promise<boolean>[]): Promise<void> {
  const results = await Promise.allSettled(messages);
  for (const result of results) {
    if (result.status === "rejected") console.error("Message failed unexpectedly", result.reason);
  }
}
