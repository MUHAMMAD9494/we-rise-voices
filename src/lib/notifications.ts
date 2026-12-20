import "server-only";
import type { SiteSettings } from "./types";
import { siteUrl } from "./utils";

export interface NotificationPayload {
  kind: "enquiry" | "application" | "event_rsvp" | "test";
  title: string;
  lines: string[];
  adminTab?: string;
}

export interface NotificationResult {
  sentEmail: boolean;
  sentWebhook: boolean;
  errors: string[];
}

/**
 * Dispatches instant alerts on enquiries, advocate applications, and event RSVPs.
 * Supports:
 *  - Email via Resend REST API (when RESEND_API_KEY env var is configured)
 *  - Webhook (Slack / Discord / Zapier / Make / n8n / Telegram relay) via settings.notifications.webhook_url
 * Never throws so public form submissions always succeed even if an alert channel is unreachable.
 */
export async function dispatchAdminNotification(
  settings: SiteSettings,
  payload: NotificationPayload,
  opts: { force?: boolean } = {}
): Promise<NotificationResult> {
  const cfg = settings.notifications;
  const result: NotificationResult = { sentEmail: false, sentWebhook: false, errors: [] };

  if (!cfg && !opts.force) return result;
  if (!opts.force) {
    if (!cfg?.enabled) return result;
    if (payload.kind === "enquiry" && !cfg.notify_on_enquiries) return result;
    if (payload.kind === "application" && !cfg.notify_on_applications) return result;
    if (payload.kind === "event_rsvp" && !cfg.notify_on_event_rsvps) return result;
  }

  const recipient = (cfg?.recipient_email || settings.contact.general_email || "").trim();
  const webhookUrl = (cfg?.webhook_url || "").trim();
  const adminLink = siteUrl("/admin");

  // 1. Optional Email via Resend API
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.WRV_FROM_EMAIL?.trim() || "WE RISE VOICES <onboarding@resend.dev>";

  if (resendKey && recipient) {
    try {
      const htmlLines = payload.lines
        .map((line) => `<p style="margin:0 0 8px 0;color:#11284a;font-size:14px;line-height:1.5;">${escapeHtml(line)}</p>`)
        .join("");
      const html = `
        <div style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;margin:0 auto;border:1px solid #d9e4f2;border-radius:16px;overflow:hidden;">
          <div style="background:#024A86;padding:20px 24px;color:#ffffff;">
            <p style="margin:0;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#F4C430;font-weight:700;">WE RISE VOICES · Admin Alert</p>
            <h1 style="margin:6px 0 0 0;font-size:20px;font-weight:800;">${escapeHtml(payload.title)}</h1>
          </div>
          <div style="padding:24px;background:#ffffff;">
            ${htmlLines}
            <p style="margin:20px 0 0 0;">
              <a href="${adminLink}" style="display:inline-block;background:#024A86;color:#ffffff;text-decoration:none;padding:10px 20px;border-radius:999px;font-weight:700;font-size:13px;">Open Admin Dashboard</a>
            </p>
          </div>
        </div>
      `;
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [recipient],
          subject: `[WE RISE VOICES] ${payload.title}`,
          html,
          text: `${payload.title}\n\n${payload.lines.join("\n")}\n\nAdmin Dashboard: ${adminLink}`,
        }),
      });
      if (res.ok) {
        result.sentEmail = true;
      } else {
        result.errors.push(`Email API returned ${res.status}`);
      }
    } catch (e) {
      result.errors.push(`Email error: ${String(e)}`);
    }
  } else if (opts.force && recipient && !resendKey) {
    result.errors.push("RESEND_API_KEY environment variable is not set yet (webhook alerts still work without it).");
  }

  // 2. Optional Webhook (compatible with Slack, Discord, Zapier, Make, n8n, custom HTTP)
  if (webhookUrl && /^https:\/\//i.test(webhookUrl)) {
    try {
      const textBody = `**WE RISE VOICES — ${payload.title}**\n${payload.lines.join("\n")}\nAdmin: ${adminLink}`;
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: `wrv.${payload.kind}`,
          title: payload.title,
          lines: payload.lines,
          admin_url: adminLink,
          text: textBody, // Slack / Zapier
          content: textBody, // Discord
          timestamp: new Date().toISOString(),
        }),
      });
      if (res.ok) {
        result.sentWebhook = true;
      } else {
        result.errors.push(`Webhook returned HTTP ${res.status}`);
      }
    } catch (e) {
      result.errors.push(`Webhook error: ${String(e)}`);
    }
  }

  return result;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
