import { requireApi } from "@/lib/auth";
import { audit, mutateDb, readDb } from "@/lib/db/store";
import { userCreateSchema } from "@/lib/validators";
import { hashPassword, passwordPolicyError } from "@/lib/password";
import { fail, ok, parseJson } from "@/lib/api";
import { uid } from "@/lib/utils";
import type { User } from "@/lib/types";

export async function GET() {
  const auth = await requireApi("users:manage");
  if ("error" in auth) return fail(auth.error, auth.status);
  const db = await readDb();
  return ok(db.users.map(({ password_hash: _ph, ...u }) => u));
}

export async function POST(req: Request) {
  const auth = await requireApi("users:manage", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);

  const parsed = await parseJson(req, userCreateSchema);
  if ("error" in parsed) return fail(parsed.error, 422);

  const pwErr = passwordPolicyError(parsed.data.password);
  if (pwErr) return fail(pwErr, 422);

  const password_hash = await hashPassword(parsed.data.password);
  let dup = false;

  const created = await mutateDb((db) => {
    if (db.users.some((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase())) {
      dup = true;
      return null;
    }
    const user: User = {
      id: uid("usr"),
      email: parsed.data.email.toLowerCase(),
      full_name: parsed.data.full_name,
      role: parsed.data.role,
      password_hash,
      is_active: true,
      created_at: new Date().toISOString(),
      last_login_at: null,
    };
    db.users.push(user);
    audit(db, auth.session, {
      action: "CREATE",
      entity: "user",
      entity_id: user.id,
      summary: `Created admin account ${user.email} (${user.role}).`,
    });
    const { password_hash: _ph, ...pub } = user;
    return pub;
  });

  if (dup) return fail("An account with this email already exists.", 409);
  return ok(created, 201);
}
