import nodemailer from "nodemailer";
import { execute, queryOne } from "@/lib/db/pool";

interface SendTemplateEmailParams {
  templateKey: string;
  to: string;
  variables: Record<string, string>;
  enquiryId?: number | null;
  replyTo?: string;
  fallbackSubject?: string;
  fallbackText?: string;
  fallbackHtml?: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  general_enquiry: "General Enquiry",
  property_enquiry: "Property Enquiry",
  brochure_request: "Brochure & Price Download",
  site_visit: "Private Site Visit",
  callback_request: "Callback Request",
  investment_enquiry: "Investment Enquiry",
  contact_form: "Contact Us Form",
};

function escapeEmailHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export const DEFAULT_LEAD_NOTIFICATION_EMAIL = "growthrealtechnoida@gmail.com";

export function isLegacyPlaceholderEmail(email: string | null | undefined): boolean {
  if (!email) return true;
  const trimmed = email.trim().toLowerCase();
  return !trimmed || trimmed.endsWith("@orionone32.com");
}

export async function resolveLeadNotificationEmail(): Promise<string> {
  try {
    const row = await queryOne<{ setting_value: string | null }>(
      "SELECT setting_value FROM website_settings WHERE setting_key = 'email_redirect' LIMIT 1"
    );
    if (!isLegacyPlaceholderEmail(row?.setting_value)) {
      return row!.setting_value!.trim();
    }
  } catch {
    // Fall back to env or default target email
  }
  const envEmail = process.env.ADMIN_NOTIFICATION_EMAIL?.trim();
  if (!isLegacyPlaceholderEmail(envEmail)) return envEmail!;
  return DEFAULT_LEAD_NOTIFICATION_EMAIL;
}

function interpolate(template: string, variables: Record<string, string>): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key: string) => {
    return escapeEmailHtml(variables[key] ?? "");
  });
}

export function buildLeadNotificationEmail(variables: Record<string, string>): {
  subject: string;
  html: string;
  text: string;
} {
  const ref = variables.reference_code || "ORION-LEAD";
  const categoryKey = variables.category || "general_enquiry";
  const categoryLabel = CATEGORY_LABELS[categoryKey] || categoryKey;
  const fullName = variables.full_name || "Prospective Client";
  const rawPhone = variables.phone || "";
  const phoneDigits = rawPhone.replace(/\D/g, "");
  const whatsappDigits =
    phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits;
  const rawEmail =
    variables.email && variables.email !== "Not provided" ? variables.email.trim() : "";
  const interest = variables.interest || "Orion One32 Commercial Spaces";
  const budget = variables.budget || "Not specified";
  const sourcePage = variables.source_page || "/";
  const message = variables.message || "—";
  const visitSchedule =
    variables.visit_date && variables.visit_time
      ? `${variables.visit_date} · ${variables.visit_time}`
      : "";
  const timestampIst = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const subject = `Orion One32 ${categoryLabel} — ${fullName} (${ref})`;

  const detailRow = (label: string, valueHtml: string) => `
    <tr>
      <td style="padding:11px 0;border-bottom:1px solid #EFE9DC;font-size:12px;font-weight:bold;text-transform:uppercase;letter-spacing:1.2px;color:#8E6A34;width:36%;vertical-align:top;">
        ${escapeEmailHtml(label)}
      </td>
      <td style="padding:11px 0;border-bottom:1px solid #EFE9DC;font-size:14px;color:#16202C;vertical-align:top;">
        ${valueHtml}
      </td>
    </tr>`;

  const phoneHtml = rawPhone
    ? `<a href="tel:${escapeEmailHtml(rawPhone.replace(/\s+/g, ""))}" style="color:#0F243E;text-decoration:none;font-weight:bold;">${escapeEmailHtml(rawPhone)}</a>`
    : "Not provided";
  const emailHtml = rawEmail
    ? `<a href="mailto:${escapeEmailHtml(rawEmail)}" style="color:#0F243E;text-decoration:underline;">${escapeEmailHtml(rawEmail)}</a>`
    : '<span style="color:#64748B;">Not provided</span>';

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background-color:#F4F1EA;font-family:Arial,'Helvetica Neue',Helvetica,sans-serif;color:#16202C;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F4F1EA;padding:28px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="620" cellpadding="0" cellspacing="0" style="max-width:620px;width:100%;background-color:#FFFFFF;border:1px solid #E5DEC9;border-top:4px solid #B88E4A;">
          <!-- Luxury Header -->
          <tr>
            <td style="background-color:#0F243E;padding:28px 32px 24px;">
              <p style="margin:0 0 8px;font-size:11px;font-weight:bold;letter-spacing:2.4px;text-transform:uppercase;color:#D4B275;">
                ORION ONE32 &middot; SECTOR 132, NOIDA EXPRESSWAY
              </p>
              <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:normal;line-height:1.25;color:#FFFFFF;">
                New ${escapeEmailHtml(categoryLabel)} Received
              </h1>
              <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:14px;">
                <tr>
                  <td style="background-color:#193556;border:1px solid #B88E4A;padding:5px 12px;font-size:11px;font-weight:bold;letter-spacing:1.4px;text-transform:uppercase;color:#F3DFB8;">
                    REF: ${escapeEmailHtml(ref)}
                  </td>
                  <td style="width:10px;"></td>
                  <td style="background-color:#B88E4A;padding:5px 12px;font-size:11px;font-weight:bold;letter-spacing:1.2px;text-transform:uppercase;color:#FFFFFF;">
                    ${escapeEmailHtml(categoryLabel)}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Quick Client Summary + Action Buttons -->
          <tr>
            <td style="padding:26px 32px 10px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F8F6F2;border:1px solid #EAE2D0;padding:18px 20px;">
                <tr>
                  <td>
                    <p style="margin:0 0 4px;font-size:10px;font-weight:bold;letter-spacing:1.8px;text-transform:uppercase;color:#8E6A34;">
                      Prospective Investor / Client
                    </p>
                    <p style="margin:0 0 6px;font-family:Georgia,'Times New Roman',serif;font-size:22px;color:#0F243E;">
                      ${escapeEmailHtml(fullName)}
                    </p>
                    <p style="margin:0;font-size:14px;color:#334155;">
                      Mobile: ${phoneHtml}
                      ${rawEmail ? ` &nbsp;&bull;&nbsp; Email: ${emailHtml}` : ""}
                    </p>
                    <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:14px;">
                      <tr>
                        ${
                          rawPhone
                            ? `<td style="padding-right:10px;">
                                <a href="tel:${escapeEmailHtml(rawPhone.replace(/\s+/g, ""))}" style="display:inline-block;background-color:#0F243E;color:#FFFFFF;text-decoration:none;font-size:11px;font-weight:bold;letter-spacing:1.4px;text-transform:uppercase;padding:10px 18px;">
                                  Call Client
                                </a>
                              </td>`
                            : ""
                        }
                        ${
                          whatsappDigits.length >= 10
                            ? `<td style="padding-right:10px;">
                                <a href="https://wa.me/${escapeEmailHtml(whatsappDigits)}" style="display:inline-block;background-color:#15803D;color:#FFFFFF;text-decoration:none;font-size:11px;font-weight:bold;letter-spacing:1.4px;text-transform:uppercase;padding:10px 18px;">
                                  WhatsApp
                                </a>
                              </td>`
                            : ""
                        }
                        ${
                          rawEmail
                            ? `<td>
                                <a href="mailto:${escapeEmailHtml(rawEmail)}" style="display:inline-block;background-color:#FFFFFF;border:1px solid #B88E4A;color:#0F243E;text-decoration:none;font-size:11px;font-weight:bold;letter-spacing:1.4px;text-transform:uppercase;padding:9px 16px;">
                                  Reply Email
                                </a>
                              </td>`
                            : ""
                        }
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Structured Lead Details -->
          <tr>
            <td style="padding:14px 32px 10px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                ${detailRow("Reference Code", `<strong style="color:#0F243E;">${escapeEmailHtml(ref)}</strong>`)}
                ${detailRow("Lead Source", escapeEmailHtml(categoryLabel))}
                ${detailRow("Interested Space", `<strong>${escapeEmailHtml(interest)}</strong>`)}
                ${detailRow("Budget Range", escapeEmailHtml(budget))}
                ${visitSchedule ? detailRow("Preferred Visit", `<strong style="color:#0F243E;">${escapeEmailHtml(visitSchedule)}</strong>`) : ""}
                ${detailRow("Page URL", escapeEmailHtml(sourcePage))}
                ${detailRow("Received (IST)", escapeEmailHtml(timestampIst))}
              </table>
            </td>
          </tr>

          <!-- Requirement Message Box -->
          <tr>
            <td style="padding:14px 32px 26px;">
              <p style="margin:0 0 8px;font-size:11px;font-weight:bold;letter-spacing:1.6px;text-transform:uppercase;color:#8E6A34;">
                Client Message / Requirement
              </p>
              <div style="background-color:#FBF9F4;border-left:3px solid #B88E4A;padding:14px 16px;font-size:14px;line-height:1.6;color:#1E293B;">
                ${escapeEmailHtml(message).replace(/\n/g, "<br/>")}
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#0F243E;padding:18px 32px;text-align:center;">
              <p style="margin:0 0 4px;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#D4B275;">
                Orion One32 &middot; Plot No. A-9, Sector 132, Noida &middot; UP RERA: UPRERAPRJ960554
              </p>
              <p style="margin:0;font-size:11px;color:#CBD5E1;">
                Official Website Notification (orion132noida.in) &middot; Routed from enquiry@orion132noida.in to growthrealtechnoida@gmail.com
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    `ORION ONE32 — SECTOR 132, NOIDA (orion132noida.in)`,
    `${categoryLabel} Received [Ref: ${ref}]`,
    `----------------------------------------`,
    `Name: ${fullName}`,
    `Phone: ${rawPhone || "Not provided"}`,
    `Email: ${rawEmail || "Not provided"}`,
    `Interested Space: ${interest}`,
    `Budget: ${budget}`,
    ...(visitSchedule ? [`Preferred Visit: ${visitSchedule}`] : []),
    `Source Page: ${sourcePage}`,
    `Received (IST): ${timestampIst}`,
    `Message: ${message}`,
    `----------------------------------------`,
    `Routed from enquiry@orion132noida.in to growthrealtechnoida@gmail.com`,
  ].join("\n");

  return { subject, html, text };
}

function getSmtpPass(): string {
  return (process.env.SMTP_PASSWORD || process.env.SMTP_PASS || "").trim();
}

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      getSmtpPass()
  );
}

export function resolveSmtpFrom(): string {
  const explicitFrom = process.env.SMTP_FROM?.trim();
  if (explicitFrom) return explicitFrom;
  const fromName = process.env.SMTP_FROM_NAME?.trim() || "Orion One32 Concierge";
  const fromEmail = process.env.SMTP_FROM_EMAIL?.trim() || process.env.SMTP_USER?.trim() || DEFAULT_LEAD_NOTIFICATION_EMAIL;
  return `"${fromName}" <${fromEmail}>`;
}

export async function sendTemplateEmail(
  params: SendTemplateEmailParams
): Promise<{ status: "sent" | "failed" | "skipped_unconfigured"; messageId?: string; error?: string }> {
  let subject = params.fallbackSubject || "Orion One32 Notification";
  let bodyText = params.fallbackText || "Thank you for contacting Orion One32.";
  let bodyHtml =
    params.fallbackHtml ||
    `<p>${escapeEmailHtml(bodyText).replace(/\n/g, "<br/>")}</p>`;

  try {
    const tpl = await queryOne<{
      subject: string;
      body_html: string;
      body_text: string | null;
      is_active: number;
    }>("SELECT subject, body_html, body_text, is_active FROM email_templates WHERE template_key = ? LIMIT 1", [
      params.templateKey,
    ]);

    const isLegacyAdminTpl =
      params.templateKey === "admin_lead_notification" &&
      Boolean(params.fallbackHtml) &&
      (!tpl?.body_html || !tpl.body_html.includes("Prospective Investor / Client"));

    if (tpl && tpl.is_active === 1 && !isLegacyAdminTpl) {
      subject = interpolate(tpl.subject, params.variables);
      bodyHtml = interpolate(tpl.body_html, params.variables);
      bodyText = tpl.body_text ? interpolate(tpl.body_text, params.variables) : bodyText;
    }
  } catch {
    // Use fallback copy if template table unreachable
  }

  // Never simulate successful email delivery when SMTP is unconfigured.
  if (!isSmtpConfigured()) {
    console.warn(`[EmailService] SMTP not configured; skipped ${params.templateKey} to ${params.to}`);
    await logEmailResult({
      enquiryId: params.enquiryId ?? null,
      templateKey: params.templateKey,
      recipientEmail: params.to,
      subject,
      status: "skipped_unconfigured",
      errorMessage: "SMTP environment variables are not configured.",
    });
    return { status: "skipped_unconfigured", error: "SMTP not configured" };
  }

  try {
    const port = Number(process.env.SMTP_PORT || 587);
    const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465;
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST?.trim(),
      port,
      secure,
      auth: {
        user: process.env.SMTP_USER?.trim(),
        pass: getSmtpPass(),
      },
    });

    const info = await transporter.sendMail({
      from: resolveSmtpFrom(),
      to: params.to,
      replyTo: params.replyTo || undefined,
      subject,
      text: bodyText,
      html: bodyHtml,
    });

    await logEmailResult({
      enquiryId: params.enquiryId ?? null,
      templateKey: params.templateKey,
      recipientEmail: params.to,
      subject,
      status: "sent",
      providerMessageId: info.messageId,
    });

    return { status: "sent", messageId: info.messageId };
  } catch (err: any) {
    const errorMessage = err?.message || "SMTP send error";
    await logEmailResult({
      enquiryId: params.enquiryId ?? null,
      templateKey: params.templateKey,
      recipientEmail: params.to,
      subject,
      status: "failed",
      errorMessage,
    });
    return { status: "failed", error: errorMessage };
  }
}

export async function sendAdminLeadNotification(params: {
  enquiryId: number;
  replyTo?: string;
  variables: Record<string, string>;
}) {
  const adminEmail = await resolveLeadNotificationEmail();
  const rendered = buildLeadNotificationEmail(params.variables);
  return sendTemplateEmail({
    templateKey: "admin_lead_notification",
    to: adminEmail,
    variables: params.variables,
    enquiryId: params.enquiryId,
    replyTo: params.replyTo,
    fallbackSubject: rendered.subject,
    fallbackText: rendered.text,
    fallbackHtml: rendered.html,
  });
}

async function logEmailResult(entry: {
  enquiryId: number | null;
  templateKey: string;
  recipientEmail: string;
  subject: string;
  status: "sent" | "failed" | "skipped_unconfigured";
  providerMessageId?: string;
  errorMessage?: string;
}) {
  try {
    await execute(
      `INSERT INTO email_logs (enquiry_id, template_key, recipient_email, subject, status, provider_message_id, error_message)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        entry.enquiryId,
        entry.templateKey,
        entry.recipientEmail,
        entry.subject,
        entry.status,
        entry.providerMessageId ?? null,
        entry.errorMessage ?? null,
      ]
    );
  } catch {
    // Non-blocking log
  }
}
