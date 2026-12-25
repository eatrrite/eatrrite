import { timingSafeEqual } from "node:crypto";

// Compares a secret or signature without giving away, through the time it takes, how much of it was right.
export function isSameSecret(given, expected) {
  const givenBytes = Buffer.from(given);
  const expectedBytes = Buffer.from(expected);
  return givenBytes.length === expectedBytes.length && timingSafeEqual(givenBytes, expectedBytes);
}
