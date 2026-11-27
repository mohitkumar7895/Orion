import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { invalidateContentCache } from "@/lib/cache/content-cache";
import { execute, query } from "@/lib/db/pool";
import { hashPassword, logAuditEvent, requireAdmin } from "@/lib/auth/session";
import { ADMIN_RESOURCES } from "@/lib/services/admin-resource-registry";
import { getClientIp, sanitizeRichHtml, slugify } from "@/lib/utils";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ resource: string }> }
) {
  const { resource } = await params;
  const config = ADMIN_RESOURCES[resource];
  if (!config) return NextResponse.json({ error: "Unknown resource." }, { status: 404 });

  try {
    await requireAdmin(config.permission);
    const selectClause =
      resource === "admin_users"
        ? "id, full_name, email, phone, status, last_login_at, created_at"
        : "*";
    const rows = await query<any>(
      `SELECT ${selectClause} FROM \`${config.table}\` ORDER BY ${config.orderBy} LIMIT 300`
    );
    return NextResponse.json({ config, rows });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: `Failed to fetch ${config.label}.` }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ resource: string }> }
) {
  const { resource } = await params;
  const config = ADMIN_RESOURCES[resource];
  if (!config) return NextResponse.json({ error: "Unknown resource." }, { status: 404 });
  if (config.readOnly) return NextResponse.json({ error: "Resource is read-only." }, { status: 405 });

  try {
    const admin = await requireAdmin(config.permission);
    const body = await request.json();

    const cols: string[] = [];
    const vals: unknown[] = [];

    for (const col of config.allowedColumns) {
      if (body[col] === undefined) continue;
      let val = body[col];
      if (col === "slug" && typeof val === "string") val = slugify(val);
      if (col === "content_html" || col === "body_html") val = sanitizeRichHtml(String(val));
      if (col.endsWith("_json") && typeof val === "object" && val !== null) val = JSON.stringify(val);
      if (val === "") val = null;
      cols.push(`\`${col}\``);
      vals.push(val);
    }

    if (resource === "admin_users") {
      if (!body.password || String(body.password).length < 10) {
        return NextResponse.json({ error: "Password must be at least 10 characters." }, { status: 400 });
      }
      cols.push("`password_hash`");
      vals.push(await hashPassword(String(body.password)));
    }

    if (cols.length === 0) {
      return NextResponse.json({ error: "No valid fields provided." }, { status: 400 });
    }

    const placeholders = cols.map(() => "?").join(", ");
    const res = await execute(
      `INSERT INTO \`${config.table}\` (${cols.join(", ")}) VALUES (${placeholders})`,
      vals
    );

    if (resource === "admin_users") {
      await execute(
        `INSERT IGNORE INTO user_roles (user_id, role_id)
         SELECT ?, id FROM roles WHERE slug = 'admin' LIMIT 1`,
        [res.insertId]
      );
    }

    await logAuditEvent({
      user: admin,
      action: "create",
      module: resource,
      entityId: res.insertId,
      ipAddress: getClientIp(request.headers),
    });

    invalidateContentCache();
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true, id: res.insertId }, { status: 201 });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    if (err.code === "ER_DUP_ENTRY") return NextResponse.json({ error: "A record with this unique value already exists." }, { status: 409 });
    return NextResponse.json({ error: err?.message || "Failed to create record." }, { status: 500 });
  }
}
