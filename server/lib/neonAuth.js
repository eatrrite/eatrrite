import { SITE_URL } from "./clientOrigins";

// Calls Neon Auth, which keeps the accounts and passwords. A refusal, such as a wrong password, comes back
// as `error`. A fault on their side throws
export async function callNeonAuth(path, body) {
  const response = await fetch(`${process.env.NEON_AUTH_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: SITE_URL }, // it accepts only websites it trusts
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  if (response.status >= 500) throw new Error(`Neon Auth answered ${response.status} on ${path}`);

  const data = await response.json().catch(() => null);
  if (!response.ok) return { error: data?.message || "Neon Auth refused the request." };
  return { data };
}
