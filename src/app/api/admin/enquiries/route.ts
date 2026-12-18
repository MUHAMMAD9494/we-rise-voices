import { requireApi } from "@/lib/auth";
import { readDb } from "@/lib/db/store";
import { fail, ok } from "@/lib/api";

export async function GET() {
  const auth = await requireApi("enquiries:read");
  if ("error" in auth) return fail(auth.error, auth.status);
  const db = await readDb();
  return ok(db.enquiries);
}
