import { requireApi } from "@/lib/auth";
import { audit, mutateDb, readDb } from "@/lib/db/store";
import { dispatchAdminNotification } from "@/lib/notifications";
import { fail, ok } from "@/lib/api";

export async function POST() {
  const auth = await requireApi("content:write", { mutation: true });
  if ("error" in auth) return fail(auth.error, auth.status);

  const db = await readDb();
  const result = await dispatchAdminNotification(
    db.settings,
    {
      kind: "test",
      title: "Test Notification from WE RISE VOICES Admin",
      lines: [
        `Triggered by: ${auth.session.fullName} (${auth.session.email})`,
        "Your instant notification channel is configured and working properly.",
      ],
    },
    { force: true }
  );

  await mutateDb((draft) => {
    audit(draft, auth.session, {
      action: "NOTIFY_TEST",
      entity: "settings",
      entity_id: "notifications",
      summary: `Tested notification alerts (email=${result.sentEmail}, webhook=${result.sentWebhook}).`,
    });
  });

  return ok(result);
}
