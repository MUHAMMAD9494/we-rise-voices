import { requireApi } from "@/lib/auth";
import { readDb } from "@/lib/db/store";
import { fail, ok } from "@/lib/api";
import { programmeCrud } from "@/lib/handlers/programmes";

export async function GET() {
  const auth = await requireApi("dashboard:view");
  if ("error" in auth) return fail(auth.error, auth.status);
  const db = await readDb();
  return ok(db.programmes);
}

export const POST = programmeCrud.POST;
