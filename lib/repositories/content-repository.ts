import { query, queryOne } from "@/lib/db/pool";
import { cachedFetch } from "@/lib/cache/content-cache";
import {
  CONSTRUCTION_GALLERY_IMAGES,
  FALLBACK_AMENITIES,
  FALLBACK_BLOGS,
  FALLBACK_BROCHURES,
  FALLBACK_CATEGORIES,
  FALLBACK_CONSTRUCTION_UPDATES,
  FALLBACK_FAQS,
  FALLBACK_FLOOR_PLANS,
  FALLBACK_GALLERY_CATEGORIES,
  FALLBACK_GALLERY_IMAGES,
  FALLBACK_HERO_BANNERS,
  FALLBACK_HIGHLIGHTS,
  FALLBACK_HOME_SECTIONS,
  FALLBACK_LANDMARKS,
  FALLBACK_MASTER_PLANS,
  FALLBACK_PAGE_HOME,
  FALLBACK_PAYMENT_PLANS,
  FALLBACK_PROPERTIES,
  FALLBACK_SITE_CONFIG,
} from "@/lib/db/fallback-data";
import type {
  Amenity,
  BlogPost,
  Brochure,
  CmsPage,
  ConstructionUpdate,
  FaqItem,
  FloorPlan,
  GalleryCategory,
  GalleryImage,
  HeroBanner,
  LocationLandmark,
  MasterPlan,
  NavigationItem,
  PageSection,
  PaymentPlan,
  ProjectHighlight,
  Property,
  PropertyCategory,
  PropertyFeature,
  PropertyImage,
  PropertySpecification,
  SiteConfigBundle,
} from "@/lib/types";

function buildNavTree(items: NavigationItem[]): NavigationItem[] {
  const byId = new Map<number, NavigationItem>();
  const roots: NavigationItem[] = [];
  for (const item of items) {
    byId.set(item.id, { ...item, children: [] });
  }
  for (const item of byId.values()) {
    if (item.parent_id && byId.has(item.parent_id)) {
      byId.get(item.parent_id)!.children!.push(item);
    } else {
      roots.push(item);
    }
  }
  return roots;
}

export async function getSiteConfig(): Promise<SiteConfigBundle> {
  return cachedFetch("site_config", async () => {
    try {
      const [webRows, themeRows, animRows, navRows, socialRows] = await Promise.all([
        query<{ setting_key: string; setting_value: string | null }>("SELECT setting_key, setting_value FROM website_settings"),
        query<{ setting_key: string; setting_value: string }>("SELECT setting_key, setting_value FROM theme_settings"),
        query<{ setting_key: string; setting_value: string }>("SELECT setting_key, setting_value FROM animation_settings"),
        query<NavigationItem & { location: string }>(
          `SELECT ni.*, nm.location
           FROM navigation_items ni
           JOIN navigation_menus nm ON nm.id = ni.menu_id
           WHERE ni.is_active = 1 AND nm.is_active = 1
           ORDER BY ni.sort_order ASC, ni.id ASC`
        ),
        query<{ id: number; platform: string; label: string; url: string; icon_name: string | null }>(
          "SELECT id, platform, label, url, icon_name FROM social_links WHERE is_active = 1 ORDER BY sort_order ASC"
        ),
      ]);

      const settings: Record<string, string> = { ...FALLBACK_SITE_CONFIG.settings };
      for (const r of webRows) {
        if (r.setting_value !== null) settings[r.setting_key] = r.setting_value;
      }

      if (!settings.email_public || /@orionone32\.com$/i.test(settings.email_public)) {
        settings.email_public = "enquiry@orion132noida.in";
      }
      if (!settings.email_redirect || /@orionone32\.com$/i.test(settings.email_redirect)) {
        settings.email_redirect = "growthrealtechnoida@gmail.com";
      }
      if (!settings.phone_display || settings.phone_display.includes("00000")) {
        settings.phone_display = "+91 82875 69844";
      }
      if (!settings.phone_tel || settings.phone_tel.includes("00000")) {
        settings.phone_tel = "+918287569844";
      }
      if (!settings.whatsapp_number || settings.whatsapp_number.includes("00000")) {
        settings.whatsapp_number = "918287569844";
      }
      if (!settings.logo_light_url || settings.logo_light_url.endsWith("orion-logo-light.svg")) {
        settings.logo_light_url = "/images/logo/orion-logo.png";
      }
      if (!settings.logo_dark_url || settings.logo_dark_url.endsWith("orion-logo-dark.svg")) {
        settings.logo_dark_url = "/images/logo/orion-logo.png";
      }
      const theme: Record<string, string> = { ...FALLBACK_SITE_CONFIG.theme };
      for (const r of themeRows) theme[r.setting_key] = r.setting_value;

      const animations: Record<string, string> = { ...FALLBACK_SITE_CONFIG.animations };
      for (const r of animRows) animations[r.setting_key] = r.setting_value;

      const headerItems = navRows.filter((n) => n.location === "header");
      const footerQuick = navRows.filter((n) => n.location === "footer_quick");
      const footerProps = navRows.filter((n) => n.location === "footer_properties");
      const footerLegal = navRows.filter((n) => n.location === "footer_legal");

      const GROUPED_HEADER_PATHS = new Set([
        "/about",
        "/amenities",
        "/construction-updates",
        "/coworking-spaces",
      ]);
      const hasOverviewParent = headerItems.some(
        (n) => n.parent_id === null && n.label.trim().toLowerCase() === "overview"
      );

      const filteredHeader = (
        hasOverviewParent
          ? headerItems.filter((n) => n.href !== "/coworking-spaces")
          : headerItems.filter((n) => !(n.parent_id === null && GROUPED_HEADER_PATHS.has(n.href)))
      ).map((n) => (n.href === "/studio-apartments" ? { ...n, label: "Office Studio / Suites" } : n));

      if (!hasOverviewParent && filteredHeader.length > 0) {
        const homeIdx = filteredHeader.findIndex((n) => n.parent_id === null && n.href === "/");
        const insertAt = homeIdx >= 0 ? homeIdx + 1 : 0;
        const overviewItems: (NavigationItem & { location: string })[] = [
          {
            id: 9002,
            menu_id: 1,
            parent_id: null,
            label: "Overview",
            href: "/about",
            open_in_new_tab: 0,
            is_cta: 0,
            sort_order: 2,
            is_active: 1,
            location: "header",
          },
          {
            id: 9015,
            menu_id: 1,
            parent_id: 9002,
            label: "About Orion One32",
            href: "/about",
            open_in_new_tab: 0,
            is_cta: 0,
            sort_order: 1,
            is_active: 1,
            location: "header",
          },
          {
            id: 9009,
            menu_id: 1,
            parent_id: 9002,
            label: "Amenities",
            href: "/amenities",
            open_in_new_tab: 0,
            is_cta: 0,
            sort_order: 2,
            is_active: 1,
            location: "header",
          },
          {
            id: 9014,
            menu_id: 1,
            parent_id: 9002,
            label: "Construction Updates",
            href: "/construction-updates",
            open_in_new_tab: 0,
            is_cta: 0,
            sort_order: 3,
            is_active: 1,
            location: "header",
          },
        ];
        filteredHeader.splice(insertAt, 0, ...overviewItems);
      }

      const filteredFooterProps = footerProps
        .filter((n) => n.href !== "/coworking-spaces")
        .map((n) =>
          n.href === "/studio-apartments" ? { ...n, label: "Luxury Office Suites / Office Studio" } : n
        );

      return {
        settings,
        theme,
        animations,
        headerNav: filteredHeader.length ? buildNavTree(filteredHeader) : FALLBACK_SITE_CONFIG.headerNav,
        footerQuickNav: footerQuick.length ? footerQuick : FALLBACK_SITE_CONFIG.footerQuickNav,
        footerPropertyNav: filteredFooterProps.length ? filteredFooterProps : FALLBACK_SITE_CONFIG.footerPropertyNav,
        footerLegalNav: footerLegal.length ? footerLegal : FALLBACK_SITE_CONFIG.footerLegalNav,
        socialLinks: socialRows.length ? socialRows : FALLBACK_SITE_CONFIG.socialLinks,
        popup: null,
      };
    } catch {
      return FALLBACK_SITE_CONFIG;
    }
  });
}

export async function getHeroBanners(): Promise<HeroBanner[]> {
  return cachedFetch("hero_banners", async () => {
    try {
      const rows = await query<HeroBanner>(
        "SELECT * FROM hero_banners WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
      );
      return rows.length ? rows : FALLBACK_HERO_BANNERS;
    } catch {
      return FALLBACK_HERO_BANNERS;
    }
  });
}

export async function getProjectHighlights(): Promise<ProjectHighlight[]> {
  return cachedFetch("project_highlights", async () => {
    try {
      const rows = await query<ProjectHighlight>(
        "SELECT * FROM project_highlights WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
      );
      if (!rows.length) return FALLBACK_HIGHLIGHTS;
      return rows.map((h) =>
        h.description?.toLowerCase().includes("coworking")
          ? { ...h, description: "Offices, High-Street Retail, Office Studio & Dining." }
          : h
      );
    } catch {
      return FALLBACK_HIGHLIGHTS;
    }
  });
}

export async function getPropertyCategories(): Promise<PropertyCategory[]> {
  return cachedFetch("property_categories", async () => {
    try {
      const rows = await query<PropertyCategory>(
        "SELECT * FROM property_categories WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
      );
      const list = rows.length ? rows : FALLBACK_CATEGORIES;
      return list
        .filter((c) => c.slug !== "coworking-spaces")
        .map((c) => (c.slug === "studio-apartments" ? { ...c, name: "Office Studio / Luxury Suites" } : c));
    } catch {
      return FALLBACK_CATEGORIES;
    }
  });
}

function isCoworkingProperty(p: Property): boolean {
  return (
    p.slug.includes("coworking") ||
    Boolean(p.category_slug?.includes("coworking")) ||
    p.title.toLowerCase().includes("coworking")
  );
}

function normalizePropertyRecord(p: Property): Property {
  if (p.slug === "grade-a-office-suites" || p.id === 1) {
    return {
      ...p,
      title: "Grade-A IT/ITeS Corporate Office",
      unit_size_label: "469 – 1,600 sq.ft",
      min_area_sqft: 469,
      max_area_sqft: 1600,
      floor_plan_url: "/images/floor-plans/office-layouts.jpeg",
    };
  }
  if (p.slug === "luxury-studio-suites" || p.id === 3) {
    return {
      ...p,
      title: "Luxury Office Suites / Office Studio",
      category_name: "Office Studio / Luxury Suites",
      unit_size_label: "495 – 987 Sq. ft.",
      min_area_sqft: 495,
      max_area_sqft: 987,
      floor_plan_url: "/images/floor-plans/studio-floor-layout.jpeg",
    };
  }
  if (p.slug === "food-court-restaurants" || p.id === 5) {
    return {
      ...p,
      unit_size_label: "200 – 2,000 Sq. ft.",
      min_area_sqft: 200,
      max_area_sqft: 2000,
      floor_plan_url: "/images/floor-plans/food-court-layout.jpeg",
    };
  }
  if (p.slug === "high-street-retail-shops" || p.id === 2) {
    return {
      ...p,
      floor_plan_url: "/images/floor-plans/ground-floor.jpeg",
    };
  }
  return p;
}

export async function getProperties(options?: {
  categorySlug?: string;
  featuredOnly?: boolean;
}): Promise<Property[]> {
  const key = `properties:${options?.categorySlug || "all"}:${options?.featuredOnly ? "feat" : "all"}`;
  return cachedFetch(key, async () => {
    try {
      const conditions = ["p.is_published = 1"];
      const params: unknown[] = [];
      if (options?.categorySlug) {
        conditions.push("pc.slug = ?");
        params.push(options.categorySlug);
      }
      if (options?.featuredOnly) {
        conditions.push("p.is_featured = 1");
      }

      const rows = await query<Property>(
        `SELECT p.*, pc.name AS category_name, pc.slug AS category_slug
         FROM properties p
         JOIN property_categories pc ON pc.id = p.category_id
         WHERE ${conditions.join(" AND ")}
         ORDER BY p.sort_order ASC, p.id ASC`,
        params
      );

      if (!rows.length) {
        return FALLBACK_PROPERTIES.filter(
          (p) =>
            (!options?.categorySlug || p.category_slug === options.categorySlug) &&
            (!options?.featuredOnly || p.is_featured === 1)
        );
      }

      const ids = rows.map((r) => r.id);
      const placeholders = ids.map(() => "?").join(",");
      const feats = await query<PropertyFeature>(
        `SELECT * FROM property_features WHERE property_id IN (${placeholders}) ORDER BY sort_order ASC`,
        ids
      );
      const featMap = new Map<number, PropertyFeature[]>();
      for (const f of feats) {
        const list = featMap.get(f.property_id) ?? [];
        list.push(f);
        featMap.set(f.property_id, list);
      }

      return rows
        .filter((r) => !isCoworkingProperty(r))
        .map((r) => normalizePropertyRecord({ ...r, features: featMap.get(r.id) ?? [] }));
    } catch {
      return FALLBACK_PROPERTIES.filter(
        (p) =>
          (!options?.categorySlug || p.category_slug === options.categorySlug) &&
          (!options?.featuredOnly || p.is_featured === 1)
      );
    }
  });
}

export async function getPropertyBySlug(slug: string): Promise<Property | null> {
  if (slug === "executive-coworking-spaces") return null;
  return cachedFetch(`property:${slug}`, async () => {
    try {
      const prop = await queryOne<Property>(
        `SELECT p.*, pc.name AS category_name, pc.slug AS category_slug
         FROM properties p
         JOIN property_categories pc ON pc.id = p.category_id
         WHERE p.slug = ? AND p.is_published = 1
         LIMIT 1`,
        [slug]
      );
      if (!prop) {
        return FALLBACK_PROPERTIES.find((p) => p.slug === slug) ?? null;
      }

      const [features, specifications, images] = await Promise.all([
        query<PropertyFeature>(
          "SELECT * FROM property_features WHERE property_id = ? ORDER BY sort_order ASC",
          [prop.id]
        ),
        query<PropertySpecification>(
          "SELECT * FROM property_specifications WHERE property_id = ? ORDER BY sort_order ASC",
          [prop.id]
        ),
        query<PropertyImage>(
          "SELECT * FROM property_images WHERE property_id = ? ORDER BY is_primary DESC, sort_order ASC",
          [prop.id]
        ),
      ]);

      return normalizePropertyRecord({ ...prop, features, specifications, images });
    } catch {
      return FALLBACK_PROPERTIES.find((p) => p.slug === slug) ?? null;
    }
  });
}

export async function getAmenities(): Promise<Amenity[]> {
  return cachedFetch("amenities", async () => {
    try {
      const rows = await query<Amenity>(
        "SELECT * FROM amenities WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
      );
      return rows.length ? rows : FALLBACK_AMENITIES;
    } catch {
      return FALLBACK_AMENITIES;
    }
  });
}

export async function getGalleryData(): Promise<{
  categories: GalleryCategory[];
  images: GalleryImage[];
}> {
  return cachedFetch("gallery", async () => {
    try {
      const [categories, images] = await Promise.all([
        query<GalleryCategory>(
          "SELECT * FROM gallery_categories WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
        ),
        query<GalleryImage>(
          `SELECT gi.*, gc.name AS category_name, gc.slug AS category_slug
           FROM gallery_images gi
           JOIN gallery_categories gc ON gc.id = gi.category_id
           WHERE gi.is_active = 1 AND gc.is_active = 1
           ORDER BY gi.sort_order ASC, gi.id ASC`
        ),
      ]);
      const dbImages = images.length ? images : FALLBACK_GALLERY_IMAGES;
      const hasNewFolderGallery = dbImages.some((img) => img.image_url.includes("highlights"));
      const withHighlights = hasNewFolderGallery
        ? dbImages
        : [
            ...FALLBACK_GALLERY_IMAGES.filter((img) => img.image_url.includes("highlights")),
            ...dbImages,
          ];
      const hasConstructionPhotos = withHighlights.some((img) => img.image_url.includes("construction-01"));
      const mergedImages = hasConstructionPhotos
        ? withHighlights
        : [...withHighlights, ...CONSTRUCTION_GALLERY_IMAGES];
      return {
        categories: categories.length ? categories : FALLBACK_GALLERY_CATEGORIES,
        images: mergedImages,
      };
    } catch {
      return { categories: FALLBACK_GALLERY_CATEGORIES, images: FALLBACK_GALLERY_IMAGES };
    }
  });
}

export async function getMasterPlans(): Promise<MasterPlan[]> {
  return cachedFetch("master_plans", async () => {
    try {
      const rows = await query<MasterPlan>(
        "SELECT * FROM master_plans WHERE is_active = 1 ORDER BY sort_order ASC"
      );
      if (!rows.length) return FALLBACK_MASTER_PLANS;
      return rows.map((m) =>
        m.image_url.includes("site-layout-plan.jpg") || m.image_url.includes("master-plan.")
          ? { ...m, image_url: "/images/floor-plans/site-plan.jpeg" }
          : m
      );
    } catch {
      return FALLBACK_MASTER_PLANS;
    }
  });
}

export async function getFloorPlans(): Promise<FloorPlan[]> {
  return cachedFetch("floor_plans", async () => {
    try {
      const rows = await query<FloorPlan>(
        "SELECT * FROM floor_plans WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
      );
      if (!rows.length) return FALLBACK_FLOOR_PLANS;
      const hasNewLayouts = rows.some((r) => r.image_url.includes("office-layouts.jpeg"));
      const normalized = hasNewLayouts ? rows : FALLBACK_FLOOR_PLANS;
      return normalized.map((fp) =>
        fp.image_url.includes("food-court-layout") ? { ...fp, category: "food_court" } : fp
      );
    } catch {
      return FALLBACK_FLOOR_PLANS;
    }
  });
}

export async function getPaymentPlans(): Promise<PaymentPlan[]> {
  return cachedFetch("payment_plans", async () => {
    try {
      const rows = await query<PaymentPlan>(
        "SELECT * FROM payment_plans WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
      );
      return rows.length ? rows : FALLBACK_PAYMENT_PLANS;
    } catch {
      return FALLBACK_PAYMENT_PLANS;
    }
  });
}

export async function getBrochures(): Promise<Brochure[]> {
  return cachedFetch("brochures", async () => {
    try {
      const rows = await query<Brochure>(
        "SELECT * FROM brochures WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
      );
      return rows.length ? rows : FALLBACK_BROCHURES;
    } catch {
      return FALLBACK_BROCHURES;
    }
  });
}

export async function getConstructionUpdates(): Promise<ConstructionUpdate[]> {
  return cachedFetch("construction_updates", async () => {
    try {
      const rows = await query<ConstructionUpdate>(
        "SELECT * FROM construction_updates WHERE is_published = 1 ORDER BY update_date DESC, sort_order ASC"
      );
      if (!rows.length) return FALLBACK_CONSTRUCTION_UPDATES;

      const ids = rows.map((r) => r.id);
      const placeholders = ids.map(() => "?").join(",");
      const imgs = await query<{ id: number; construction_update_id: number; image_url: string; caption: string | null }>(
        `SELECT id, construction_update_id, image_url, caption FROM construction_images WHERE construction_update_id IN (${placeholders}) ORDER BY sort_order ASC`,
        ids
      );
      const map = new Map<number, { id: number; image_url: string; caption: string | null }[]>();
      for (const img of imgs) {
        const list = map.get(img.construction_update_id) ?? [];
        list.push({ id: img.id, image_url: img.image_url, caption: img.caption });
        map.set(img.construction_update_id, list);
      }
      const realCovers = [
        "/images/construction/construction-19.jpeg",
        "/images/construction/construction-01.jpeg",
        "/images/construction/construction-05.jpeg",
      ];
      return rows.map((r, idx) => {
        const needsRealPhoto =
          !r.cover_image_url ||
          r.cover_image_url.includes("/photo%20orion/") ||
          r.cover_image_url.includes("central-courtyard.jpg") ||
          r.cover_image_url.includes("architectural-experience.jpg") ||
          r.cover_image_url.endsWith(".svg");
        return {
          ...r,
          cover_image_url: needsRealPhoto ? realCovers[idx % realCovers.length] : r.cover_image_url,
          images: map.get(r.id) ?? [],
        };
      });
    } catch {
      return FALLBACK_CONSTRUCTION_UPDATES;
    }
  });
}

export async function getLocationLandmarks(): Promise<LocationLandmark[]> {
  return cachedFetch("location_landmarks", async () => {
    try {
      const rows = await query<LocationLandmark>(
        "SELECT * FROM location_landmarks WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
      );
      return rows.length ? rows : FALLBACK_LANDMARKS;
    } catch {
      return FALLBACK_LANDMARKS;
    }
  });
}

export async function getPublishedBlogs(): Promise<BlogPost[]> {
  return cachedFetch("blogs", async () => {
    try {
      const rows = await query<BlogPost>(
        `SELECT b.*, bc.name AS category_name
         FROM blogs b
         LEFT JOIN blog_categories bc ON bc.id = b.category_id
         WHERE b.status = 'published'
         ORDER BY b.published_at DESC, b.id DESC`
      );
      return rows.length ? rows : FALLBACK_BLOGS;
    } catch {
      return FALLBACK_BLOGS;
    }
  });
}

export async function getBlogBySlug(slug: string): Promise<BlogPost | null> {
  return cachedFetch(`blog:${slug}`, async () => {
    try {
      const row = await queryOne<BlogPost>(
        `SELECT b.*, bc.name AS category_name
         FROM blogs b
         LEFT JOIN blog_categories bc ON bc.id = b.category_id
         WHERE b.slug = ? AND b.status = 'published'
         LIMIT 1`,
        [slug]
      );
      return row ?? FALLBACK_BLOGS.find((b) => b.slug === slug) ?? null;
    } catch {
      return FALLBACK_BLOGS.find((b) => b.slug === slug) ?? null;
    }
  });
}

export async function getFaqs(homeOnly = false): Promise<FaqItem[]> {
  return cachedFetch(`faqs:${homeOnly ? "home" : "all"}`, async () => {
    try {
      const sql = homeOnly
        ? "SELECT * FROM faqs WHERE is_active = 1 AND show_on_home = 1 ORDER BY sort_order ASC, id ASC"
        : "SELECT * FROM faqs WHERE is_active = 1 ORDER BY sort_order ASC, id ASC";
      const rows = await query<FaqItem>(sql);
      if (!rows.length) return FALLBACK_FAQS;
      return rows.map((f) =>
        f.answer.toLowerCase().includes("coworking")
          ? {
              ...f,
              answer:
                "Orion One32 is a ~10-acre integrated mixed-use commercial development offering Grade-A IT/ITeS office spaces, double-height European high-street retail shops, lake-facing retail units, luxury office suites / office studio, and food court / restaurant spaces.",
            }
          : f
      );
    } catch {
      return FALLBACK_FAQS;
    }
  });
}

export async function getPageBySlug(slug: string): Promise<CmsPage | null> {
  return cachedFetch(`page:${slug}`, async () => {
    try {
      const page = await queryOne<CmsPage>(
        "SELECT * FROM pages WHERE slug = ? AND status = 'published' LIMIT 1",
        [slug]
      );
      if (!page) {
        return slug === "home" ? FALLBACK_PAGE_HOME : null;
      }
      const normalizedPage: CmsPage = {
        ...page,
        hero_image_url:
          slug === "floor-plans" && page.hero_image_url?.includes("office-floor-plan.jpg")
            ? "/images/floor-plans/office-layouts.jpeg"
            : slug === "master-plan" && page.hero_image_url?.includes("site-layout-plan.jpg")
              ? "/images/floor-plans/site-plan.jpeg"
              : page.hero_image_url,
      };
      const sections = await query<PageSection>(
        "SELECT * FROM page_sections WHERE page_id = ? AND is_enabled = 1 ORDER BY sort_order ASC, id ASC",
        [page.id]
      );
      const normalizedSections = (sections.length ? sections : slug === "home" ? FALLBACK_HOME_SECTIONS : []).map(
        (s) =>
          s.subtitle?.toLowerCase().includes("coworking")
            ? {
                ...s,
                subtitle: "Office spaces, double-height high-street retail, office studio suites, and waterfront dining.",
              }
            : s
      );
      return {
        ...normalizedPage,
        sections: normalizedSections,
      };
    } catch {
      return slug === "home" ? FALLBACK_PAGE_HOME : null;
    }
  });
}

export async function getHomepageData() {
  return cachedFetch("homepage_bundle", async () => {
    const [
      page,
      heroBanners,
      highlights,
      categories,
      properties,
      amenities,
      gallery,
      masterPlans,
      floorPlans,
      paymentPlans,
      brochures,
      constructionUpdates,
      landmarks,
      faqs,
    ] = await Promise.all([
      getPageBySlug("home"),
      getHeroBanners(),
      getProjectHighlights(),
      getPropertyCategories(),
      getProperties({ featuredOnly: true }),
      getAmenities(),
      getGalleryData(),
      getMasterPlans(),
      getFloorPlans(),
      getPaymentPlans(),
      getBrochures(),
      getConstructionUpdates(),
      getLocationLandmarks(),
      getFaqs(true),
    ]);

    return {
      page: page ?? FALLBACK_PAGE_HOME,
      sections: page?.sections?.length ? page.sections : FALLBACK_HOME_SECTIONS,
      heroBanners,
      highlights,
      categories,
      properties,
      amenities,
      gallery,
      masterPlans,
      floorPlans,
      paymentPlans,
      brochures,
      constructionUpdates,
      landmarks,
      faqs,
    };
  });
}
