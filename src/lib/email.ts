import { BRAND, SITE_URL } from "./site";

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function cleanHeader(input: string): string {
  return input.replace(/[\r\n]+/g, " ").trim();
}

interface ResendSendParams {
  apiKey: string;
  from: string;
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

async function sendViaResend(params: ResendSendParams): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: params.from,
        to: Array.isArray(params.to) ? params.to : [params.to],
        subject: cleanHeader(params.subject),
        html: params.html,
        text: params.text,
        ...(params.replyTo ? { reply_to: params.replyTo } : {}),
      }),
    });
    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      return { ok: false, error: errBody || `Resend HTTP ${res.status}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Network error" };
  }
}

export interface EnquiryEmailPayload {
  id: string;
  name: string;
  email: string;
  organization: string;
  enquiryType: string;
  message: string;
}

export interface EnquiryEmailResult {
  configured: boolean;
  adminSent: boolean;
  autoReplySent: boolean;
}

/**
 * Sends both an instant 24-hour confirmation auto-reply to the sender and an
 * enquiry notification email to Mendez's Private Office inbox via Resend.
 */
export async function sendEnquiryEmails(
  payload: EnquiryEmailPayload
): Promise<EnquiryEmailResult> {
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  if (!apiKey) {
    return { configured: false, adminSent: false, autoReplySent: false };
  }

  const fromAddress =
    (process.env.RESEND_FROM_EMAIL || "").trim() ||
    `${BRAND.name} ${BRAND.officeLabel} <${BRAND.generalEmail}>`;
  const notifyTo =
    (process.env.RESEND_NOTIFY_EMAIL || "").trim() || BRAND.email;

  const firstName = cleanHeader(payload.name).split(/\s+/)[0] || "there";
  const safeFirstName = escapeHtml(firstName);
  const safeName = escapeHtml(payload.name);
  const safeEmail = escapeHtml(payload.email);
  const safeOrg = escapeHtml(payload.organization || "—");
  const safeType = escapeHtml(payload.enquiryType);
  const safeId = escapeHtml(payload.id);
  const safeMessage = escapeHtml(payload.message).replace(/\n/g, "<br/>");

  // 1) Sender Confirmation / 24h Auto-Reply
  const autoReplyHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Enquiry Received — ${BRAND.name}</title>
</head>
<body style="margin:0;padding:32px 16px;background:#f6f5f2;color:#0b0b0c;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #0b0b0c;">
    <tr>
      <td style="padding:28px 32px;background:#0b0b0c;color:#f6f5f2;">
        <p style="margin:0;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#a8a7a2;">
          ${BRAND.name} · ${BRAND.officeLabel}
        </p>
        <h1 style="margin:12px 0 0;font-family:Georgia,'Times New Roman',serif;font-style:italic;font-weight:400;font-size:32px;line-height:1.15;color:#f6f5f2;">
          We received your enquiry.
        </h1>
      </td>
    </tr>
    <tr>
      <td style="padding:32px;font-size:15px;line-height:1.7;color:#1f1f22;">
        <p style="margin:0 0 16px;">Hi ${safeFirstName},</p>
        <p style="margin:0 0 16px;">
          Thanks for reaching out. Your message has landed directly in my inbox — you will hear back from me within the <strong>next 24 hours</strong>.
        </p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0;border:1px solid #e5e3dc;background:#f6f5f2;">
          <tr>
            <td style="padding:16px 20px;font-size:13px;line-height:1.65;color:#3a3936;">
              <p style="margin:0 0 6px;font-family:'SFMono-Regular',Consolas,monospace;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#686763;">
                Reference · ${safeId}
              </p>
              <p style="margin:0 0 4px;"><strong>Type:</strong> ${safeType}</p>
              ${payload.organization ? `<p style="margin:0 0 8px;"><strong>Company / Brand:</strong> ${safeOrg}</p>` : ""}
              <p style="margin:10px 0 0;padding-top:10px;border-top:1px solid #d9d7cf;color:#0b0b0c;">${safeMessage}</p>
            </td>
          </tr>
        </table>
        <p style="margin:0 0 24px;">
          If you have extra screenshots, links, or notes to add, just reply straight to this email.
        </p>
        <p style="margin:0;">
          Best,<br/>
          <strong>${BRAND.name}</strong><br/>
          <span style="color:#686763;font-size:13px;">${BRAND.tagline}</span>
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:18px 32px;border-top:1px solid #e5e3dc;background:#f6f5f2;font-family:'SFMono-Regular',Consolas,monospace;font-size:11px;color:#686763;letter-spacing:0.06em;">
        <a href="${SITE_URL}/services" style="color:#0b0b0c;text-decoration:underline;">mendezbuilds.xyz/services</a>
        &nbsp;·&nbsp;
        <a href="mailto:${BRAND.email}" style="color:#0b0b0c;text-decoration:none;">${BRAND.email}</a>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const autoReplyText = [
    `Hi ${firstName},`,
    "",
    "Thanks for reaching out. Your enquiry has been received by the Mendez Private Office — you will hear back from me within the next 24 hours.",
    "",
    `Reference: ${payload.id}`,
    `Type: ${payload.enquiryType}`,
    payload.organization ? `Company / Brand: ${payload.organization}` : "",
    "",
    "Your message:",
    payload.message,
    "",
    "If you want to add screenshots, links, or extra context, just reply directly to this email.",
    "",
    "Best,",
    "Mendez",
    BRAND.tagline,
    `${SITE_URL}/services | ${BRAND.email}`,
  ]
    .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
    .join("\n");

  // 2) Internal Admin Notification (Reply-To goes straight to the prospect)
  const adminHtml = `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px 16px;background:#f6f5f2;color:#0b0b0c;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #0b0b0c;">
    <tr>
      <td style="padding:20px 24px;background:#0b0b0c;color:#f6f5f2;font-family:'SFMono-Regular',Consolas,monospace;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;">
        New Enquiry · ${safeType} · ${safeId}
      </td>
    </tr>
    <tr>
      <td style="padding:24px;font-size:14px;line-height:1.65;">
        <p style="margin:0 0 6px;"><strong>From:</strong> ${safeName} (&lt;<a href="mailto:${safeEmail}" style="color:#0b0b0c;">${safeEmail}</a>&gt;)</p>
        <p style="margin:0 0 6px;"><strong>Company / Brand:</strong> ${safeOrg}</p>
        <p style="margin:0 0 16px;"><strong>Type:</strong> ${safeType}</p>
        <div style="padding:16px;background:#f6f5f2;border:1px solid #e5e3dc;white-space:normal;">${safeMessage}</div>
        <p style="margin:18px 0 0;font-size:12px;color:#686763;">
          Hit <strong>Reply</strong> to answer ${safeFirstName} directly. An automatic 24-hour confirmation was queued to their email.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const adminText = [
    `New Enquiry (${payload.id})`,
    `Type: ${payload.enquiryType}`,
    `From: ${payload.name} <${payload.email}>`,
    `Company / Brand: ${payload.organization || "—"}`,
    "",
    payload.message,
  ].join("\n");

  const [autoRes, adminRes] = await Promise.all([
    sendViaResend({
      apiKey,
      from: fromAddress,
      to: payload.email,
      replyTo: BRAND.email,
      subject: `We received your enquiry — ${BRAND.name} (${payload.id})`,
      html: autoReplyHtml,
      text: autoReplyText,
    }),
    sendViaResend({
      apiKey,
      from: fromAddress,
      to: notifyTo,
      replyTo: payload.email,
      subject: `[MENDEZ · ${cleanHeader(payload.enquiryType)}] ${cleanHeader(payload.organization || payload.name)}`,
      html: adminHtml,
      text: adminText,
    }),
  ]);

  if (!autoRes.ok) {
    console.error("[resend] auto-reply failed:", autoRes.error);
  }
  if (!adminRes.ok) {
    console.error("[resend] admin notify failed:", adminRes.error);
  }

  return {
    configured: true,
    adminSent: adminRes.ok,
    autoReplySent: autoRes.ok,
  };
}
