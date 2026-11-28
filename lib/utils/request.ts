import type { NextRequest } from "next/server";

/**
 * Parses a JSON request body safely without throwing SyntaxError on malformed input.
 */
export async function readJsonBody<T = Record<string, any>>(
  request: NextRequest
): Promise<{ ok: true; data: T } | { ok: false }> {
  try {
    const data = (await request.json()) as T;
    if (!data || typeof data !== "object") {
      return { ok: false };
    }
    return { ok: true, data };
  } catch {
    return { ok: false };
  }
}

/**
 * Parses a route parameter into a positive integer ID, returning null if invalid.
 */
export function parsePositiveId(raw: string | number | null | undefined): number | null {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) {
    return null;
  }
  return num;
}
