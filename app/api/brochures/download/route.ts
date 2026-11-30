import { NextResponse, type NextRequest } from "next/server";
import { getDbErrorMessage, queryOne, resetDbCircuit, withTransaction } from "@/lib/db/pool";
import { checkRateLimit } from "@/lib/auth/session";
import { brochureDownloadSchema } from "@/lib/validations/schemas";
import { resolveLeadNotificationEmail, sendTemplateEmail } from "@/lib/services/email-service";
import { generateReferenceCode, getClientIp } from "@/lib/utils";
import { readJsonBody } from "@/lib/utils/request";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rate = checkRateLimit(`brochure:${ip}`, 15, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded. Try again shortly." }, { status: 429 });
  }

  const bodyResult = await readJsonBody(request);
  if (!bodyResult.ok) {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  try {
    resetDbCircuit();
    const parsed = brochureDownloadSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please fill out all required fields." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const brochure = await queryOne<{ id: number; title: string; file_url: string }>(
      "SELECT id, title, file_url FROM brochures WHERE id = ? AND is_active = 1 LIMIT 1",
      [data.brochure_id]
    );

    if (!brochure) {
      return NextResponse.json({ error: "Requested document not found." }, { status: 404 });
    }

    const referenceCode = generateReferenceCode("DOC");

    const enquiryId = await withTransaction(async (conn) => {
      const [enqRes] = await conn.execute<any>(
        `INSERT INTO enquiries
          (reference_code, category, status, full_name, phone, email, interested_property_type,
           message, consent_accepted, source_page, ip_address, user_agent)
         VALUES (?, 'brochure_request', 'new', ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
        [
          referenceCode,
          data.full_name,
          data.phone,
          data.email || null,
          brochure.title,
          `Requested download: ${brochure.title}`,
          data.source_page || "/download-brochure",
          ip,
          (request.headers.get("user-agent") || "").slice(0, 500),
        ]
      );

      const eId = enqRes.insertId as number;

      await conn.execute(
        `INSERT INTO brochure_downloads (brochure_id, enquiry_id, full_name, phone, email, ip_address)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [brochure.id, eId, data.full_name, data.phone, data.email || null, ip]
      );

      await conn.execute(
        "UPDATE brochures SET download_count = download_count + 1 WHERE id = ?",
        [brochure.id]
      );

      return eId;
    });

    const adminEmail = await resolveLeadNotificationEmail();
    const adminSent = await sendTemplateEmail({
      templateKey: "admin_lead_notification",
      to: adminEmail,
      variables: {
        reference_code: referenceCode,
        category: "brochure_request",
        full_name: data.full_name,
        phone: data.phone,
        email: data.email || "Not provided",
        interest: brochure.title,
        budget: "Not specified",
        message: `Requested document download: ${brochure.title}`,
      },
      enquiryId,
      replyTo: data.email || undefined,
      fallbackSubject: `Orion One32 Brochure/Price Request — ${data.full_name} (${referenceCode})`,
      fallbackText: [
        `Orion One32 — Sector 132, Noida (orion132noida.in)`,
        `New brochure / price list download registration routed to growthrealtechnoida@gmail.com`,
        `Reference: ${referenceCode}`,
        `Source Page: ${data.source_page || "/download-brochure"}`,
        `Document: ${brochure.title}`,
        `Name: ${data.full_name}`,
        `Phone: ${data.phone}`,
        `Email: ${data.email || "Not provided"}`,
      ].join("\n"),
    });

    if (data.email) {
      await sendTemplateEmail({
        templateKey: "brochure_request",
        to: data.email,
        variables: {
          full_name: data.full_name,
          document_title: brochure.title,
          reference_code: referenceCode,
        },
        enquiryId,
        fallbackSubject: `Your Orion One32 Document Request [${referenceCode}]`,
        fallbackText: `Dear ${data.full_name},\n\nThank you for registering to access ${brochure.title}. Your reference code is ${referenceCode}.`,
      });
    }

    return NextResponse.json({
      success: true,
      referenceCode,
      adminEmailStatus: adminSent.status,
      downloadUrl: brochure.file_url,
      documentTitle: brochure.title,
    });
  } catch (err: any) {
    console.error("[POST /api/brochures/download] Failed to process brochure download:", err);
    return NextResponse.json(
      {
        error: getDbErrorMessage(err, "Unable to process document download right now."),
        code: err?.code,
      },
      { status: 500 }
    );
  }
}
