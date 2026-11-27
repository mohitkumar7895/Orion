import { NextResponse, type NextRequest } from "next/server";
import { query } from "@/lib/db/pool";
import { requireAdmin } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin("media.manage");
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category")?.trim();
    const type = searchParams.get("type")?.trim();
    const q = searchParams.get("q")?.trim();

    const where: string[] = ["1=1"];
    const params: unknown[] = [];

    if (category && category !== "all") {
      where.push("category = ?");
      params.push(category);
    }
    if (type && type !== "all") {
      where.push("media_type = ?");
      params.push(type);
    }
    if (q) {
      where.push("(title LIKE ? OR file_name LIKE ? OR alt_text LIKE ?)");
      const like = `%${q}%`;
      params.push(like, like, like);
    }

    const items = await query<any>(
      `SELECT * FROM media_library WHERE ${where.join(" AND ")} ORDER BY created_at DESC, id DESC LIMIT 200`,
      params
    );
    return NextResponse.json({ items });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to load media library." }, { status: 500 });
  }
}
