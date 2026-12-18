import { requireApi } from "@/lib/auth";
import { readDb } from "@/lib/db/store";
import { computeLgaSummaries } from "@/lib/queries";
import { fail, ok } from "@/lib/api";

export async function GET() {
  const auth = await requireApi("dashboard:view");
  if ("error" in auth) return fail(auth.error, auth.status);
  const db = await readDb();
  return ok({ lgas: db.lgas, summaries: computeLgaSummaries(db) });
}
