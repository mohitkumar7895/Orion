export interface LeadFilterQuery {
  whereSql: string;
  params: unknown[];
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Normalizes a YYYY-MM-DD date string if valid; otherwise returns null.
 */
export function normalizeIsoDate(value: string | null | undefined): string | null {
  const trimmed = value?.trim() || "";
  if (!ISO_DATE_RE.test(trimmed)) return null;
  const parsed = new Date(`${trimmed}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== trimmed) {
    return null;
  }
  return trimmed;
}

/**
 * Builds parameterized SQL WHERE clauses shared by lead listing and export routes.
 */
export function buildLeadWhereClause(searchParams: URLSearchParams): LeadFilterQuery {
  const search = searchParams.get("q")?.trim();
  const status = searchParams.get("status")?.trim();
  const category = searchParams.get("category")?.trim();
  const dateFrom = normalizeIsoDate(searchParams.get("from"));
  const dateTo = normalizeIsoDate(searchParams.get("to"));

  const where: string[] = ["1=1"];
  const params: unknown[] = [];

  if (search) {
    where.push("(e.full_name LIKE ? OR e.phone LIKE ? OR e.email LIKE ? OR e.reference_code LIKE ?)");
    const like = `%${search}%`;
    params.push(like, like, like, like);
  }
  if (status && status !== "all") {
    where.push("e.status = ?");
    params.push(status);
  }
  if (category && category !== "all") {
    where.push("e.category = ?");
    params.push(category);
  }
  if (dateFrom) {
    where.push("DATE(e.created_at) >= ?");
    params.push(dateFrom);
  }
  if (dateTo) {
    where.push("DATE(e.created_at) <= ?");
    params.push(dateTo);
  }

  return { whereSql: where.join(" AND "), params };
}
