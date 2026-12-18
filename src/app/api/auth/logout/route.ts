import { clearSessionCookie, getSession, isSameOrigin } from "@/lib/auth";
import { audit, mutateDb } from "@/lib/db/store";
import { fail, ok } from "@/lib/api";

export async function POST() {
  if (!(await isSameOrigin())) return fail("Cross-origin request rejected.", 403);
  const session = await getSession();
  await clearSessionCookie();
  if (session) {
    await mutateDb((db) => {
      audit(db, session, {
        action: "LOGOUT",
        entity: "auth",
        entity_id: session.userId,
        summary: `${session.email} signed out.`,
      });
    });
  }
  return ok({ ok: true });
}
