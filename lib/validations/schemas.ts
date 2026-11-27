import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password is required."),
});

export const enquirySchema = z.object({
  full_name: z.string().trim().min(2, "Please enter your full name.").max(140),
  phone: z
    .string()
    .trim()
    .min(8, "Please enter a valid phone number.")
    .max(25)
    .regex(/^[+0-9()\-\s]{8,25}$/, "Enter a valid mobile or telephone number."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address in the format you@example.com.")
    .optional()
    .or(z.literal("")),
  category: z
    .enum([
      "general_enquiry",
      "property_enquiry",
      "brochure_request",
      "site_visit",
      "callback_request",
      "investment_enquiry",
      "contact_form",
    ])
    .default("general_enquiry"),
  property_id: z.coerce.number().int().positive().optional().nullable(),
  interested_property_type: z.string().trim().max(120).optional().or(z.literal("")),
  budget_range: z.string().trim().max(100).optional().or(z.literal("")),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
  consent_accepted: z.boolean().refine((v) => v === true, {
    message: "Please confirm your consent to be contacted regarding Orion One32.",
  }),
  source_page: z.string().trim().max(255).optional(),
  utm_source: z.string().trim().max(120).optional(),
  utm_medium: z.string().trim().max(120).optional(),
  utm_campaign: z.string().trim().max(120).optional(),
  utm_term: z.string().trim().max(120).optional(),
  utm_content: z.string().trim().max(120).optional(),
  // Honeypot anti-spam field — must stay empty
  website_url: z.string().max(0).optional().or(z.literal("")),
});

export const siteVisitSchema = enquirySchema.extend({
  category: z.literal("site_visit").default("site_visit"),
  preferred_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a preferred visit date."),
  preferred_time: z.string().trim().min(2, "Please select a preferred time slot.").max(40),
  visitors_count: z.coerce.number().int().min(1).max(12).default(1),
});

export const brochureDownloadSchema = z.object({
  brochure_id: z.coerce.number().int().positive(),
  full_name: z.string().trim().min(2, "Please enter your full name.").max(140),
  phone: z
    .string()
    .trim()
    .min(8, "Please enter a valid mobile number.")
    .max(25)
    .regex(/^[+0-9()\-\s]{8,25}$/, "Enter a valid mobile number."),
  email: z.string().trim().email("Enter a valid email address.").optional().or(z.literal("")),
  consent_accepted: z.boolean().refine((v) => v === true, {
    message: "Consent is required to download official documentation.",
  }),
  source_page: z.string().trim().max(255).optional(),
  website_url: z.string().max(0).optional().or(z.literal("")),
});

export const propertyMutationSchema = z.object({
  category_id: z.coerce.number().int().positive(),
  title: z.string().trim().min(3).max(200),
  slug: z.string().trim().min(2).max(200),
  short_description: z.string().trim().max(1000).optional().nullable(),
  full_description: z.string().optional().nullable(),
  unit_size_label: z.string().trim().max(120).optional().nullable(),
  min_area_sqft: z.coerce.number().int().nonnegative().optional().nullable(),
  max_area_sqft: z.coerce.number().int().nonnegative().optional().nullable(),
  starting_price_label: z.string().trim().max(120).default("Price on Request"),
  price_numeric: z.coerce.number().nonnegative().optional().nullable(),
  floor_level: z.string().trim().max(100).optional().nullable(),
  tower_block: z.string().trim().max(80).optional().nullable(),
  possession_status: z.string().trim().max(120).optional().nullable(),
  availability_status: z
    .enum(["available", "limited", "enquire_only", "sold_out", "upcoming"])
    .default("available"),
  featured_image_url: z.string().trim().max(500).optional().nullable(),
  floor_plan_url: z.string().trim().max(500).optional().nullable(),
  brochure_url: z.string().trim().max(500).optional().nullable(),
  rera_number: z.string().trim().max(80).optional().nullable(),
  is_featured: z.coerce.number().int().min(0).max(1).default(0),
  is_published: z.coerce.number().int().min(0).max(1).default(1),
  sort_order: z.coerce.number().int().default(0),
  meta_title: z.string().trim().max(255).optional().nullable(),
  meta_description: z.string().trim().max(500).optional().nullable(),
  features: z.array(z.string().trim().min(1)).optional(),
  specifications: z
    .array(
      z.object({
        spec_group: z.string().trim().min(1).default("General"),
        spec_label: z.string().trim().min(1),
        spec_value: z.string().trim().min(1),
      })
    )
    .optional(),
  gallery_urls: z.array(z.string().trim().min(1)).optional(),
});

export const pageMutationSchema = z.object({
  title: z.string().trim().min(2).max(200),
  slug: z.string().trim().min(1).max(180),
  page_type: z.enum(["system", "custom", "legal", "landing"]).default("custom"),
  template: z.string().trim().max(80).default("default"),
  hero_title: z.string().trim().max(255).optional().nullable(),
  hero_subtitle: z.string().trim().max(1000).optional().nullable(),
  hero_image_url: z.string().trim().max(500).optional().nullable(),
  excerpt: z.string().trim().max(1000).optional().nullable(),
  content_html: z.string().optional().nullable(),
  status: z.enum(["draft", "published", "archived"]).default("published"),
  show_in_sitemap: z.coerce.number().int().min(0).max(1).default(1),
});

export const pageSectionMutationSchema = z.object({
  section_key: z.string().trim().min(2).max(80),
  section_type: z.string().trim().min(2).max(80),
  title: z.string().trim().max(255).optional().nullable(),
  subtitle: z.string().trim().max(255).optional().nullable(),
  eyebrow: z.string().trim().max(120).optional().nullable(),
  description: z.string().optional().nullable(),
  background_image_url: z.string().trim().max(500).optional().nullable(),
  background_color: z.string().trim().max(30).optional().nullable(),
  text_theme: z.enum(["dark", "light"]).default("dark"),
  layout_variant: z.string().trim().max(60).default("default"),
  padding_top: z.string().trim().max(30).default("lg"),
  padding_bottom: z.string().trim().max(30).default("lg"),
  animation_style: z.string().trim().max(60).default("fade-up"),
  animations_enabled: z.coerce.number().int().min(0).max(1).default(1),
  cta_primary_label: z.string().trim().max(100).optional().nullable(),
  cta_primary_url: z.string().trim().max(255).optional().nullable(),
  cta_secondary_label: z.string().trim().max(100).optional().nullable(),
  cta_secondary_url: z.string().trim().max(255).optional().nullable(),
  content_json: z.any().optional().nullable(),
  sort_order: z.coerce.number().int().default(0),
  is_enabled: z.coerce.number().int().min(0).max(1).default(1),
});

export const heroBannerMutationSchema = z.object({
  title: z.string().trim().min(2).max(255),
  eyebrow: z.string().trim().max(120).optional().nullable(),
  subtitle: z.string().optional().nullable(),
  location_label: z.string().trim().max(160).optional().nullable(),
  media_type: z.enum(["image", "video"]).default("image"),
  media_url: z.string().trim().min(1).max(500),
  mobile_media_url: z.string().trim().max(500).optional().nullable(),
  poster_url: z.string().trim().max(500).optional().nullable(),
  alt_text: z.string().trim().max(255).optional().nullable(),
  primary_cta_label: z.string().trim().max(80).optional().nullable(),
  primary_cta_url: z.string().trim().max(255).optional().nullable(),
  secondary_cta_label: z.string().trim().max(80).optional().nullable(),
  secondary_cta_url: z.string().trim().max(255).optional().nullable(),
  tertiary_cta_label: z.string().trim().max(80).optional().nullable(),
  tertiary_cta_url: z.string().trim().max(255).optional().nullable(),
  overlay_opacity: z.coerce.number().min(0).max(0.95).default(0.52),
  animation_preset: z.string().trim().max(60).default("cinematic-zoom"),
  sort_order: z.coerce.number().int().default(0),
  is_active: z.coerce.number().int().min(0).max(1).default(1),
});

export const leadUpdateSchema = z.object({
  status: z
    .enum([
      "new",
      "contacted",
      "follow_up",
      "interested",
      "site_visit_scheduled",
      "converted",
      "not_interested",
      "closed",
    ])
    .optional(),
  assigned_to: z.coerce.number().int().positive().nullable().optional(),
  next_followup_at: z.string().nullable().optional(),
  remark: z.string().trim().max(255).optional(),
  note_text: z.string().trim().min(1).max(2000).optional(),
  followup: z
    .object({
      followup_at: z.string().min(8),
      channel: z.enum(["call", "whatsapp", "email", "meeting", "site_visit"]).default("call"),
      remarks: z.string().trim().max(1000).optional(),
    })
    .optional(),
});
