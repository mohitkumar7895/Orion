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
    const val = variables[key] ?? "";
    return val
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  });
}

function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_PORT &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASSWORD
  );
}

export async function sendTemplateEmail(
  params: SendTemplateEmailParams
): Promise<{ status: "sent" | "failed" | "skipped_unconfigured"; messageId?: string; error?: string }> {
  let subject = params.fallbackSubject || "Orion One32 Notification";
  let bodyHtml = `<p>${params.fallbackText || "Thank you for contacting Orion One32."}</p>`;
  let bodyText = params.fallbackText || "Thank you for contacting Orion One32.";

  try {
    const tpl = await queryOne<{
      subject: string;
      body_html: string;
      body_text: string | null;
      is_active: number;
    }>("SELECT subject, body_html, body_text, is_active FROM email_templates WHERE template_key = ? LIMIT 1", [
      params.templateKey,
    ]);

    if (tpl && tpl.is_active === 1) {
      subject = interpolate(tpl.subject, params.variables);
      bodyHtml = interpolate(tpl.body_html, params.variables);
      bodyText = tpl.body_text ? interpolate(tpl.body_text, params.variables) : bodyText;
    }
  } catch {
    // Use fallback copy if template table unreachable
  }

  // Never simulate successful email delivery when SMTP is unconfigured.
  if (!isSmtpConfigured()) {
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
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });

    const fromName = process.env.SMTP_FROM_NAME || "Orion One32 Concierge";
    const fromEmail = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER!;

    const info = await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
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
