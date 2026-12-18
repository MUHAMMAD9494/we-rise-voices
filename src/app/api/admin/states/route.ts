import { requireApi } from "@/lib/auth";
import { readDb } from "@/lib/db/store";
import { computeStateSummaries } from "@/lib/queries";
import { fail, ok } from "@/lib/api";

export async function GET() {
  const auth = await requireApi("dashboard:view");
  if ("error" in auth) return fail(auth.error, auth.status);
  const db = await readDb();
  return ok({ states: db.states, summaries: computeStateSummaries(db) });
}
