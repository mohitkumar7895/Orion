import { NextResponse, type NextRequest } from "next/server";
import { getDbErrorMessage, resetDbCircuit, withTransaction } from "@/lib/db/pool";
import { checkRateLimit } from "@/lib/auth/session";
import { siteVisitSchema } from "@/lib/validations/schemas";
import { resolveLeadNotificationEmail, sendTemplateEmail } from "@/lib/services/email-service";
import { generateReferenceCode, getClientIp } from "@/lib/utils";
import { readJsonBody } from "@/lib/utils/request";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rate = checkRateLimit(`visit:${ip}`, 8, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many booking requests. Please wait a few minutes." },
      { status: 429 }
    );
  }

  const bodyResult = await readJsonBody(request);
  if (!bodyResult.ok) {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  try {
    resetDbCircuit();
    const parsed = siteVisitSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Please complete all site visit details.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const referenceCode = generateReferenceCode("VISIT");

    const { enquiryId, visitId } = await withTransaction(async (conn) => {
      const [enqRes] = await conn.execute<any>(
        `INSERT INTO enquiries
          (reference_code, category, status, full_name, phone, email, property_id,
           interested_property_type, budget_range, message, consent_accepted,
           source_page, utm_source, utm_medium, utm_campaign, ip_address, user_agent)
         VALUES (?, 'site_visit', 'site_visit_scheduled', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          referenceCode,
          data.full_name,
          data.phone,
          data.email || null,
          data.property_id || null,
          data.interested_property_type || null,
          data.budget_range || null,
          data.message || null,
          1,
          data.source_page || "/book-site-visit",
          data.utm_source || null,
          data.utm_medium || null,
          data.utm_campaign || null,
          ip,
          (request.headers.get("user-agent") || "").slice(0, 500),
        ]
      );

      const eId = enqRes.insertId as number;

      const [visitRes] = await conn.execute<any>(
        `INSERT INTO site_visits (enquiry_id, preferred_date, preferred_time, visitors_count, visit_status, notes)
         VALUES (?, ?, ?, ?, 'requested', ?)`,
        [eId, data.preferred_date, data.preferred_time, data.visitors_count, data.message || null]
      );

      await conn.execute(
        `INSERT INTO lead_status_history (enquiry_id, from_status, to_status, remark)
         VALUES (?, NULL, 'site_visit_scheduled', ?)`,
        [eId, `Site visit requested for ${data.preferred_date} (${data.preferred_time})`]
      );

      return { enquiryId: eId, visitId: visitRes.insertId as number };
    });

    const vars = {
      reference_code: referenceCode,
      category: "site_visit",
      full_name: data.full_name,
      phone: data.phone,
      email: data.email || "Not provided",
      interest: data.interested_property_type || "Private Site Visit",
      budget: data.budget_range || "Not specified",
      visit_date: data.preferred_date,
      visit_time: data.preferred_time,
      message: data.message || "—",
    };

    const adminEmail = await resolveLeadNotificationEmail();
    const adminSent = await sendTemplateEmail({
      templateKey: "admin_lead_notification",
      to: adminEmail,
      variables: vars,
      enquiryId,
      replyTo: data.email || undefined,
      fallbackSubject: `Orion One32 Site Visit Request — ${data.full_name} (${referenceCode})`,
      fallbackText: [
        `Orion One32 — Sector 132, Noida (orion132noida.in)`,
        `New site visit request routed to growthrealtechnoida@gmail.com`,
        `Reference: ${referenceCode}`,
        `Source Page: ${data.source_page || "/book-site-visit"}`,
        `Name: ${data.full_name}`,
        `Phone: ${data.phone}`,
        `Email: ${data.email || "Not provided"}`,
        `Interest: ${vars.interest}`,
        `Budget: ${vars.budget}`,
        `Preferred Date: ${data.preferred_date}`,
        `Preferred Time: ${data.preferred_time}`,
        `Message: ${vars.message}`,
      ].join("\n"),
    });

    if (data.email) {
      await sendTemplateEmail({
        templateKey: "site_visit_request",
        to: data.email,
        variables: vars,
        enquiryId,
        fallbackSubject: `Site Visit Request Received — Orion One32 [${referenceCode}]`,
        fallbackText: `Dear ${data.full_name},\n\nThank you for scheduling a site visit to Orion One32 on ${data.preferred_date} (${data.preferred_time}). Reference code: ${referenceCode}.`,
      });
    }

    return NextResponse.json(
      {
        success: true,
        enquiryId,
        visitId,
        referenceCode,
        adminEmailStatus: adminSent.status,
        message: "Your private site visit has been requested. Our concierge will confirm shortly.",
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("[POST /api/site-visits] Failed to schedule site visit:", err);
    return NextResponse.json(
      {
        error: getDbErrorMessage(err, "Unable to schedule your site visit right now."),
        code: err?.code,
      },
      { status: 500 }
    );
  }
}
