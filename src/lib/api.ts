import "server-only";
import { NextResponse } from "next/server";
import type { ZodType, ZodTypeDef } from "zod";
import { zodMessage } from "./validators";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export function fail(error: string, status = 400) {
  return NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function parseJson<T>(
  req: Request,
  schema: ZodType<T, ZodTypeDef, unknown>
): Promise<{ data: T } | { error: string }> {
  let body: unknown;
  try {
    const text = await req.text();
    if (text.length > 512_000) return { error: "Request body too large." };
    body = JSON.parse(text);
  } catch {
    return { error: "Invalid JSON body." };
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return { error: zodMessage(parsed.error) };
  return { data: parsed.data };
}

export function uniqueSlug(base: string, taken: Iterable<string>): string {
  const set = new Set(taken);
  const root = base || "item";
  if (!set.has(root)) return root;
  let i = 2;
  while (set.has(`${root}-${i}`)) i++;
  return `${root}-${i}`;
}
