import { NextResponse } from "next/server";

// Short helpers so every API route reads and answers in the same shape.
export const ok = <T extends object>(data: T) => NextResponse.json({ ok: true, ...data });

export const fail = (message: string, status = 400) =>
  NextResponse.json({ ok: false, error: message }, { status });

// The JSON object in a request body. Broken JSON, null and lists become an empty object.
export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const body: unknown = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null || Array.isArray(body)) return {};
  return body as Record<string, unknown>;
}
