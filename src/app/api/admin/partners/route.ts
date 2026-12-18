import { requireApi } from "@/lib/auth";
import { readDb } from "@/lib/db/store";
import { fail, ok } from "@/lib/api";
import { partnerCrud } from "@/lib/handlers/partners";

export async function GET() {
  const auth = await requireApi("dashboard:view");
  if ("error" in auth) return fail(auth.error, auth.status);
  const db = await readDb();
  return ok(db.partners);
}

export const POST = partnerCrud.POST;
