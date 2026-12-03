import { describe, expect, it } from "vitest";
import {
  brochureDownloadSchema,
  enquirySchema,
  loginSchema,
  propertyMutationSchema,
  siteVisitSchema,
} from "@/lib/validations/schemas";
import {
  escapeCsvCell,
  generateReferenceCode,
  sanitizeRichHtml,
  slugify,
} from "@/lib/utils";
import {
  checkRateLimit,
  hashPassword,
  hashSessionToken,
  verifyPassword,
} from "@/lib/auth/session";
import {
  buildFaqJsonLd,
  buildOrganizationJsonLd,
  buildPropertyJsonLd,
} from "@/lib/seo/metadata";
import { ADMIN_RESOURCES } from "@/lib/services/admin-resource-registry";
import { getDbErrorMessage, resolveDbConfig } from "@/lib/db/pool";
import { parsePositiveId } from "@/lib/utils/request";
import {
  buildLeadNotificationEmail,
  DEFAULT_LEAD_NOTIFICATION_EMAIL,
  isLegacyPlaceholderEmail,
  isSmtpConfigured,
  resolveSmtpFrom,
} from "@/lib/services/email-service";
import { buildLeadWhereClause, normalizeIsoDate } from "@/lib/leads/lead-filters";
import { buildXlsxWorkbook } from "@/lib/leads/xlsx-export";
import { inflateRawSync } from "node:zlib";

describe("Zod Validation Schemas", () => {
  it("validates a proper commercial enquiry", () => {
    const res = enquirySchema.safeParse({
      full_name: "Vikram Malhotra",
      phone: "+91 98111 22334",
      email: "vikram@enterprise.in",
      category: "property_enquiry",
      interested_property_type: "Grade-A Office Spaces",
      consent_accepted: true,
      website_url: "",
    });
    expect(res.success).toBe(true);
  });

  it("rejects spam submissions that fill the honeypot field", () => {
    const res = enquirySchema.safeParse({
      full_name: "Bot User",
      phone: "+91 98111 22334",
      consent_accepted: true,
      website_url: "https://spam.example",
    });
    expect(res.success).toBe(false);
  });

  it("validates site visit scheduling with date and time", () => {
    const res = siteVisitSchema.safeParse({
      full_name: "Neha Kapoor",
      phone: "9810012345",
      email: "neha@corp.com",
      preferred_date: "2026-12-15",
      preferred_time: "11:00 AM – 12:30 PM",
      visitors_count: 2,
      consent_accepted: true,
    });
    expect(res.success).toBe(true);
  });

  it("requires consent for brochure download requests", () => {
    const res = brochureDownloadSchema.safeParse({
      brochure_id: 1,
      full_name: "Rohan Verma",
      phone: "9899001122",
      consent_accepted: false,
    });
    expect(res.success).toBe(false);
  });

  it("validates admin login and property mutations", () => {
    expect(loginSchema.safeParse({ email: "admin@orionone32.com", password: "StrongPassword123!" }).success).toBe(true);
    expect(
      propertyMutationSchema.safeParse({
        category_id: 1,
        title: "Tower A Office Suite",
        slug: "tower-a-office-suite",
      }).success
    ).toBe(true);
  });
});

describe("Security, Sanitization & Auth Utilities", () => {
  it("strips dangerous XSS scripts and event handlers from rich HTML", () => {
    const dirty = `<p>Safe copy</p><script>alert(1)</script><img src="x" onerror="alert(2)" /><a href="javascript:alert(3)">Bad</a>`;
    const clean = sanitizeRichHtml(dirty);
    expect(clean).toContain("<p>Safe copy</p>");
    expect(clean).not.toContain("<script>");
    expect(clean).not.toContain("onerror");
    expect(clean).not.toContain("javascript:");
  });

  it("neutralizes CSV formula injection cells", () => {
    expect(escapeCsvCell("=CMD|' /C calc'!A0")).toBe("'=CMD|' /C calc'!A0");
    expect(escapeCsvCell("Normal, Name")).toBe('"Normal, Name"');
  });

  it("hashes and verifies passwords with bcryptjs and generates deterministic HMAC session hashes", async () => {
    const hash = await hashPassword("OrionSuperSecret!2026");
    expect(await verifyPassword("OrionSuperSecret!2026", hash)).toBe(true);
    expect(await verifyPassword("WrongPassword", hash)).toBe(false);

    const t1 = hashSessionToken("sample-token");
    const t2 = hashSessionToken("sample-token");
    expect(t1).toHaveLength(64);
    expect(t1).toBe(t2);
  });

  it("enforces rate limiting windows accurately", () => {
    const key = `test-limit-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60000).allowed).toBe(false);
  });

  it("generates clean URL slugs and unique reference codes", () => {
    expect(slugify("Grade-A IT/ITeS Office Spaces!")).toBe("grade-a-it-ites-office-spaces");
    expect(generateReferenceCode("ORION")).toMatch(/^ORION-\d{6}-[A-F0-9]{6}$/);
  });
});

describe("Dynamic SEO & Admin Registry Integrity", () => {
  it("builds valid Schema.org JSON-LD payloads", () => {
    const org = buildOrganizationJsonLd({ site_name: "Orion One32", rera_number: "UPRERAPRJ960554" });
    expect(org["@type"]).toBe("RealEstateAgent");
    expect(org.identifier).toBe("UPRERAPRJ960554");

    const faq = buildFaqJsonLd([
      { id: 1, category: "RERA", question: "What is RERA?", answer: "UPRERAPRJ960554", show_on_home: 1, is_active: 1, sort_order: 1 },
    ]);
    expect(faq["@type"]).toBe("FAQPage");
    expect(faq.mainEntity).toHaveLength(1);

    const prop = buildPropertyJsonLd({
      id: 1,
      category_id: 1,
      title: "Office Suite",
      slug: "office-suite",
      short_description: "Grade-A Office",
      full_description: null,
      unit_size_label: "535 Sq. Ft.",
      min_area_sqft: 535,
      max_area_sqft: 5000,
      starting_price_label: "Price on Request",
      price_numeric: null,
      floor_level: null,
      tower_block: null,
      possession_status: null,
      availability_status: "available",
      featured_image_url: "/images/office/grade-a-office.svg",
      floor_plan_url: null,
      brochure_url: null,
      rera_number: "UPRERAPRJ960554",
      is_featured: 1,
      is_published: 1,
      sort_order: 1,
      meta_title: null,
      meta_description: null,
    });
    expect(prop["@type"]).toBe("RealEstateListing");
  });

  it("registers all required dynamic admin CMS resources safely", () => {
    const requiredKeys = [
      "amenities",
      "project_highlights",
      "gallery_categories",
      "gallery_images",
      "master_plans",
      "floor_plans",
      "payment_plans",
      "brochures",
      "construction_updates",
      "location_landmarks",
      "blogs",
      "faqs",
      "testimonials",
      "navigation_items",
      "seo_metadata",
      "seo_redirects",
      "email_templates",
      "popup_settings",
      "theme_settings",
      "animation_settings",
      "website_settings",
      "social_links",
      "admin_users",
      "roles",
      "audit_logs",
    ];
    for (const k of requiredKeys) {
      expect(ADMIN_RESOURCES[k]).toBeDefined();
    }
  });

  it("validates positive integer route IDs and translates DB errors cleanly", () => {
    expect(parsePositiveId("12")).toBe(12);
    expect(parsePositiveId(5)).toBe(5);
    expect(parsePositiveId("abc")).toBeNull();
    expect(parsePositiveId("0")).toBeNull();
    expect(parsePositiveId("-3")).toBeNull();

    expect(getDbErrorMessage({ code: "ER_ACCESS_DENIED_ERROR" }, "Fallback")).toContain("DB_USER");
    expect(getDbErrorMessage({ code: "ER_NO_SUCH_TABLE" }, "Fallback")).toContain("db:setup");
    expect(getDbErrorMessage({ message: "DB_CIRCUIT_OPEN" }, "Fallback")).toContain("temporarily unavailable");

    const prevUser = process.env.DB_USER;
    const prevUsername = process.env.DB_USERNAME;
    try {
      delete process.env.DB_USER;
      process.env.DB_USERNAME = "u123_orion";
      expect(resolveDbConfig().user).toBe("u123_orion");
    } finally {
      if (prevUser !== undefined) process.env.DB_USER = prevUser;
      else delete process.env.DB_USER;
      if (prevUsername !== undefined) process.env.DB_USERNAME = prevUsername;
      else delete process.env.DB_USERNAME;
    }
  });

  it("identifies legacy @orionone32.com placeholders and enforces growthrealtechnoida@gmail.com default", () => {
    expect(DEFAULT_LEAD_NOTIFICATION_EMAIL).toBe("growthrealtechnoida@gmail.com");
    expect(isLegacyPlaceholderEmail("concierge@orionone32.com")).toBe(true);
    expect(isLegacyPlaceholderEmail("sales@orionone32.com")).toBe(true);
    expect(isLegacyPlaceholderEmail("   ")).toBe(true);
    expect(isLegacyPlaceholderEmail(null)).toBe(true);
    expect(isLegacyPlaceholderEmail("growthrealtechnoida@gmail.com")).toBe(false);
  });

  it("supports SMTP_PASS and SMTP_FROM alongside legacy SMTP env names", () => {
    const prev = {
      host: process.env.SMTP_HOST,
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
      password: process.env.SMTP_PASSWORD,
      from: process.env.SMTP_FROM,
    };
    try {
      process.env.SMTP_HOST = "smtp.gmail.com";
      process.env.SMTP_USER = "growthrealtechnoida@gmail.com";
      delete process.env.SMTP_PASSWORD;
      process.env.SMTP_PASS = "app-pass-value";
      process.env.SMTP_FROM = "Growth Realtech Website <growthrealtechnoida@gmail.com>";
      expect(isSmtpConfigured()).toBe(true);
      expect(resolveSmtpFrom()).toBe("Growth Realtech Website <growthrealtechnoida@gmail.com>");
    } finally {
      if (prev.host !== undefined) process.env.SMTP_HOST = prev.host;
      else delete process.env.SMTP_HOST;
      if (prev.user !== undefined) process.env.SMTP_USER = prev.user;
      else delete process.env.SMTP_USER;
      if (prev.pass !== undefined) process.env.SMTP_PASS = prev.pass;
      else delete process.env.SMTP_PASS;
      if (prev.password !== undefined) process.env.SMTP_PASSWORD = prev.password;
      else delete process.env.SMTP_PASSWORD;
      if (prev.from !== undefined) process.env.SMTP_FROM = prev.from;
      else delete process.env.SMTP_FROM;
    }
  });

  it("renders luxury Orion One32 HTML lead notification email with XSS escaping and action links", () => {
    const rendered = buildLeadNotificationEmail({
      reference_code: "ORION-261130-ABCD12",
      category: "site_visit",
      full_name: "Aarav <script>alert(1)</script>",
      phone: "9811122334",
      email: "aarav@corp.in",
      interest: "High-Street Retail Shops",
      budget: "₹1 Cr – ₹3 Cr",
      visit_date: "2026-12-05",
      visit_time: "11:00 AM – 12:30 PM",
      source_page: "/retail-shops",
      message: "Need floor plan & pricing",
    });

    expect(rendered.subject).toBe("Orion One32 Private Site Visit — Aarav <script>alert(1)</script> (ORION-261130-ABCD12)");
    expect(rendered.html).toContain("ORION ONE32");
    expect(rendered.html).toContain("#0F243E");
    expect(rendered.html).toContain("#B88E4A");
    expect(rendered.html).toContain("https://wa.me/919811122334");
    expect(rendered.html).toContain("tel:9811122334");
    expect(rendered.html).toContain("mailto:aarav@corp.in");
    expect(rendered.html).toContain("2026-12-05");
    expect(rendered.html).not.toContain("<script>");
    expect(rendered.text).toContain("growthrealtechnoida@gmail.com");
  });
});

describe("Lead CRM Filters & Excel (.xlsx) Export", () => {
  it("validates ISO calendar dates and builds parameterized date range filters", () => {
    expect(normalizeIsoDate("2026-12-03")).toBe("2026-12-03");
    expect(normalizeIsoDate("2026-02-30")).toBeNull();
    expect(normalizeIsoDate("not-a-date")).toBeNull();

    const params = new URLSearchParams({
      q: "Vikram",
      status: "new",
      category: "site_visit",
      from: "2026-12-01",
      to: "2026-12-03",
    });
    const filter = buildLeadWhereClause(params);
    expect(filter.whereSql).toContain("DATE(e.created_at) >= ?");
    expect(filter.whereSql).toContain("DATE(e.created_at) <= ?");
    expect(filter.params).toContain("2026-12-01");
    expect(filter.params).toContain("2026-12-03");
  });

  it("builds a valid OOXML .xlsx ZIP workbook and protects against formula injection", () => {
    const buf = buildXlsxWorkbook({
      sheetName: "Orion Leads",
      headers: ["Reference", "Name", "Notes"],
      rows: [["ORION-001", "=SUM(A1:A2)", "Test & <script>"]],
    });

    // ZIP local file header magic bytes PK\x03\x04 and End of Central Directory signature
    expect(buf.subarray(0, 4)).toEqual(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
    expect(buf.includes(Buffer.from("xl/worksheets/sheet1.xml"))).toBe(true);
    expect(buf.includes(Buffer.from("[Content_Types].xml"))).toBe(true);

    // Inflate the last file entry (xl/worksheets/sheet1.xml) and verify neutralized XML payload
    const entryOffset = buf.lastIndexOf(Buffer.from("xl/worksheets/sheet1.xml"));
    const localHeaderOffset = buf.indexOf(Buffer.from("xl/worksheets/sheet1.xml")) - 30;
    const compSize = buf.readUInt32LE(localHeaderOffset + 18);
    const nameLen = buf.readUInt16LE(localHeaderOffset + 26);
    const dataStart = localHeaderOffset + 30 + nameLen;
    const sheetXml = inflateRawSync(buf.subarray(dataStart, dataStart + compSize)).toString("utf8");

    expect(entryOffset).toBeGreaterThan(0);
    expect(sheetXml).toContain("&apos;=SUM(A1:A2)");
    expect(sheetXml).toContain("Test &amp; &lt;script&gt;");
  });
});
