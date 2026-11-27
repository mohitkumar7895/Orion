import { NextResponse, type NextRequest } from "next/server";
import { getProperties } from "@/lib/repositories/content-repository";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || undefined;
  const featured = searchParams.get("featured") === "true";

  const properties = await getProperties({
    categorySlug: category,
    featuredOnly: featured,
  });

  return NextResponse.json({ properties });
}
