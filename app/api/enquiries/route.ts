import { NextResponse, type NextRequest } from "next/server";
import { getDbErrorMessage, resetDbCircuit, withTransaction } from "@/lib/db/pool";
import { checkRateLimit } from "@/lib/auth/session";
import { enquirySchema } from "@/lib/validations/schemas";
import { resolveLeadNotificationEmail, sendTemplateEmail } from "@/lib/services/email-service";
import { generateReferenceCode, getClientIp } from "@/lib/utils";
import { readJsonBody } from "@/lib/utils/request";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rate = checkRateLimit(`enquiry:${ip}`, 12, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many enquiry submissions. Please try again shortly." },
      { status: 429 }
    );
  }

  const bodyResult = await readJsonBody(request);
  if (!bodyResult.ok) {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  try {
    resetDbCircuit();
    const parsed = enquirySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Please check all required fields.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const referenceCode = generateReferenceCode("ORION");

    const enquiryId = await withTransaction(async (conn) => {
      const [res] = await conn.execute<any>(
        `INSERT INTO enquiries
          (reference_code, category, status, full_name, phone, email, property_id,
           interested_property_type, budget_range, message, consent_accepted,
           source_page, utm_source, utm_medium, utm_campaign, utm_term, utm_content,
           ip_address, user_agent)
         VALUES (?, ?, 'new', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          referenceCode,
          data.category,
          data.full_name,
          data.phone,
          data.email || null,
          data.property_id || null,
          data.interested_property_type || null,
          data.budget_range || null,
          data.message || null,
          data.consent_accepted ? 1 : 0,
          data.source_page || null,
          data.utm_source || null,
          data.utm_medium || null,
          data.utm_campaign || null,
          data.utm_term || null,
          data.utm_content || null,
          ip,
          (request.headers.get("user-agent") || "").slice(0, 500),
        ]
      );

      await conn.execute(
        `INSERT INTO lead_status_history (enquiry_id, from_status, to_status, remark)
         VALUES (?, NULL, 'new', 'Lead submitted from website')`,
        [res.insertId]
      );

      return res.insertId as number;
    });

    const vars = {
      reference_code: referenceCode,
      category: data.category,
      full_name: data.full_name,
      phone: data.phone,
      email: data.email || "Not provided",
      interest: data.interested_property_type || "Orion One32 Commercial Spaces",
      budget: data.budget_range || "Not specified",
      message: data.message || "—",
    };

    // Trigger real SMTP notifications (logs honestly if SMTP is not configured)
    const adminEmail = await resolveLeadNotificationEmail();
    const adminSent = await sendTemplateEmail({
      templateKey: "admin_lead_notification",
      to: adminEmail,
      variables: vars,
      enquiryId,
      replyTo: data.email || undefined,
      fallbackSubject: `Orion One32 Enquiry [${data.category}] — ${data.full_name} (${referenceCode})`,
      fallbackText: [
        `Orion One32 — Sector 132, Noida (orion132noida.in)`,
        `New website enquiry routed to growthrealtechnoida@gmail.com`,
        `Reference: ${referenceCode}`,
        `Category: ${data.category}`,
        `Source Page: ${data.source_page || "/"}`,
        `Name: ${data.full_name}`,
        `Phone: ${data.phone}`,
        `Email: ${data.email || "Not provided"}`,
        `Interest: ${vars.interest}`,
        `Budget: ${vars.budget}`,
        `Message: ${vars.message}`,
      ].join("\n"),
    });

    let userEmailStatus = "not_requested";
    if (data.email) {
      const tplKey =
        data.category === "callback_request" ? "callback_request" : "enquiry_confirmation";
      const sent = await sendTemplateEmail({
        templateKey: tplKey,
        to: data.email,
        variables: vars,
        enquiryId,
        fallbackSubject: `Thank You for Your Enquiry — Orion One32 [${referenceCode}]`,
        fallbackText: `Dear ${data.full_name},\n\nThank you for contacting Orion One32 (Sector 132, Noida). Your reference code is ${referenceCode}. Our advisory team will contact you shortly.\n\nRegards,\nOrion One32 Advisory Desk`,
      });
      userEmailStatus = sent.status;
    }

    return NextResponse.json(
      {
        success: true,
        id: enquiryId,
        referenceCode,
        adminEmailStatus: adminSent.status,
        emailStatus: userEmailStatus,
        message: "Your enquiry has been recorded. Our advisory desk will contact you shortly.",
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("[POST /api/enquiries] Failed to save enquiry:", err);
    return NextResponse.json(
      {
        error: getDbErrorMessage(
          err,
          "Unable to save your enquiry right now. Please try again shortly."
        ),
        code: err?.code,
      },
      { status: 500 }
    );
  }
}
