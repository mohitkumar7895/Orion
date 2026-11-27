export type PageStatus = "draft" | "published" | "archived";
export type PropertyAvailability = "available" | "limited" | "enquire_only" | "sold_out" | "upcoming";
export type EnquiryCategory =
  | "general_enquiry"
  | "property_enquiry"
  | "brochure_request"
  | "site_visit"
  | "callback_request"
  | "investment_enquiry"
  | "contact_form";
export type LeadStatus =
  | "new"
  | "contacted"
  | "follow_up"
  | "interested"
  | "site_visit_scheduled"
  | "converted"
  | "not_interested"
  | "closed";

export interface AdminUserSession {
  id: number;
  full_name: string;
  email: string;
  avatar_url: string | null;
  roles: string[];
  permissions: string[];
}

export interface HeroBanner {
  id: number;
  title: string;
  eyebrow: string | null;
  subtitle: string | null;
  location_label: string | null;
  media_type: "image" | "video";
  media_url: string;
  mobile_media_url: string | null;
  poster_url: string | null;
  alt_text: string | null;
  primary_cta_label: string | null;
  primary_cta_url: string | null;
  secondary_cta_label: string | null;
  secondary_cta_url: string | null;
  tertiary_cta_label: string | null;
  tertiary_cta_url: string | null;
  overlay_opacity: number;
  animation_preset: string;
  sort_order: number;
  is_active: number;
}

export interface ProjectHighlight {
  id: number;
  label: string;
  value_number: string;
  suffix: string | null;
  prefix: string | null;
  description: string | null;
  icon_name: string | null;
  is_verified: number;
  is_active: number;
  sort_order: number;
}

export interface PropertyCategory {
  id: number;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  featured_image_url: string | null;
  icon_name: string | null;
  route_path: string | null;
  sort_order: number;
  is_active: number;
}

export interface PropertyFeature {
  id: number;
  property_id: number;
  feature_text: string;
  icon_name: string | null;
  sort_order: number;
}

export interface PropertySpecification {
  id: number;
  property_id: number;
  spec_group: string;
  spec_label: string;
  spec_value: string;
  sort_order: number;
}

export interface PropertyImage {
  id: number;
  property_id: number;
  image_url: string;
  alt_text: string | null;
  caption: string | null;
  is_primary: number;
  sort_order: number;
}

export interface Property {
  id: number;
  category_id: number;
  category_name?: string;
  category_slug?: string;
  title: string;
  slug: string;
  short_description: string | null;
  full_description: string | null;
  unit_size_label: string | null;
  min_area_sqft: number | null;
  max_area_sqft: number | null;
  starting_price_label: string;
  price_numeric: number | null;
  floor_level: string | null;
  tower_block: string | null;
  possession_status: string | null;
  availability_status: PropertyAvailability;
  featured_image_url: string | null;
  floor_plan_url: string | null;
  brochure_url: string | null;
  rera_number: string | null;
  is_featured: number;
  is_published: number;
  sort_order: number;
  meta_title: string | null;
  meta_description: string | null;
  features?: PropertyFeature[];
  specifications?: PropertySpecification[];
  images?: PropertyImage[];
}

export interface Amenity {
  id: number;
  title: string;
  category: string;
  description: string | null;
  icon_name: string;
  image_url: string | null;
  is_featured: number;
  is_active: number;
  sort_order: number;
}

export interface GalleryCategory {
  id: number;
  name: string;
  slug: string;
  sort_order: number;
  is_active: number;
}

export interface GalleryImage {
  id: number;
  category_id: number;
  category_name?: string;
  category_slug?: string;
  title: string;
  caption: string | null;
  media_type: "image" | "video";
  image_url: string;
  video_url: string | null;
  alt_text: string | null;
  aspect_ratio: "landscape" | "portrait" | "square" | "wide";
  is_featured: number;
  is_active: number;
  sort_order: number;
}

export interface MasterPlan {
  id: number;
  title: string;
  subtitle: string | null;
  description: string | null;
  image_url: string;
  pdf_url: string | null;
  total_area_label: string | null;
  open_space_label: string | null;
  zones_json: string[] | string | null;
  is_active: number;
  sort_order: number;
}

export interface FloorPlan {
  id: number;
  property_id: number | null;
  category: "master" | "office" | "retail" | "studio" | "coworking" | "food_court";
  title: string;
  floor_label: string | null;
  area_label: string | null;
  description: string | null;
  image_url: string;
  pdf_url: string | null;
  is_active: number;
  sort_order: number;
}

export interface PaymentPlanMilestone {
  stage: string;
  percentage: string;
  note?: string;
}

export interface PaymentPlan {
  id: number;
  title: string;
  property_category: string | null;
  plan_type: string;
  summary: string | null;
  milestones_json: PaymentPlanMilestone[] | string;
  disclaimer: string | null;
  is_featured: number;
  is_active: number;
  sort_order: number;
}

export interface Brochure {
  id: number;
  title: string;
  document_type: "brochure" | "price_list" | "payment_plan" | "specifications" | "floor_plans" | "investment_dossier";
  description: string | null;
  cover_image_url: string | null;
  file_url: string;
  file_size_label: string | null;
  require_enquiry: number;
  download_count: number;
  is_active: number;
  sort_order: number;
}

export interface ConstructionUpdate {
  id: number;
  title: string;
  update_date: string;
  phase_label: string | null;
  description: string | null;
  progress_percentage: number;
  cover_image_url: string | null;
  video_url: string | null;
  is_published: number;
  sort_order: number;
  images?: { id: number; image_url: string; caption: string | null }[];
}

export interface LocationLandmark {
  id: number;
  name: string;
  category: "expressway" | "metro" | "airport" | "hospital" | "business_hub" | "education" | "residential" | "landmark";
  distance_label: string;
  travel_time_label: string;
  description: string | null;
  latitude: number | null;
  longitude: number | null;
  is_highlighted: number;
  is_active: number;
  sort_order: number;
}

export interface BlogPost {
  id: number;
  category_id: number | null;
  category_name?: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content_html: string;
  featured_image_url: string | null;
  author_name: string;
  read_time_minutes: number;
  tags_csv: string | null;
  status: PageStatus;
  published_at: string | null;
  meta_title: string | null;
  meta_description: string | null;
}

export interface FaqItem {
  id: number;
  category: string;
  question: string;
  answer: string;
  show_on_home: number;
  is_active: number;
  sort_order: number;
}

export interface NavigationItem {
  id: number;
  menu_id: number;
  parent_id: number | null;
  label: string;
  href: string;
  open_in_new_tab: number;
  is_cta: number;
  sort_order: number;
  is_active: number;
  children?: NavigationItem[];
}

export interface PageSection {
  id: number;
  page_id: number;
  section_key: string;
  section_type: string;
  title: string | null;
  subtitle: string | null;
  eyebrow: string | null;
  description: string | null;
  background_image_url: string | null;
  background_color: string | null;
  text_theme: "dark" | "light";
  layout_variant: string;
  padding_top: string;
  padding_bottom: string;
  animation_style: string;
  animations_enabled: number;
  cta_primary_label: string | null;
  cta_primary_url: string | null;
  cta_secondary_label: string | null;
  cta_secondary_url: string | null;
  content_json: Record<string, any> | string | null;
  sort_order: number;
  is_enabled: number;
}

export interface CmsPage {
  id: number;
  title: string;
  slug: string;
  page_type: "system" | "custom" | "legal" | "landing";
  template: string;
  hero_title: string | null;
  hero_subtitle: string | null;
  hero_image_url: string | null;
  excerpt: string | null;
  content_html: string | null;
  status: PageStatus;
  is_system: number;
  show_in_sitemap: number;
  published_at: string | null;
  sections?: PageSection[];
}

export interface MediaItem {
  id: number;
  title: string;
  file_name: string;
  file_path: string;
  public_url: string;
  storage_driver: "local" | "s3";
  media_type: "image" | "video" | "document" | "other";
  mime_type: string;
  file_size: number;
  width: number | null;
  height: number | null;
  alt_text: string | null;
  caption: string | null;
  category: string;
  focal_point_x: number;
  focal_point_y: number;
  is_placeholder: number;
  created_at: string;
}

export interface SiteConfigBundle {
  settings: Record<string, string>;
  theme: Record<string, string>;
  animations: Record<string, string>;
  headerNav: NavigationItem[];
  footerQuickNav: NavigationItem[];
  footerPropertyNav: NavigationItem[];
  footerLegalNav: NavigationItem[];
  socialLinks: { id: number; platform: string; label: string; url: string; icon_name: string | null }[];
  popup: {
    title: string;
    subtitle: string | null;
    image_url: string | null;
    cta_label: string;
    trigger_type: string;
    delay_seconds: number;
    scroll_percent: number;
    show_once_per_session: number;
    is_enabled: number;
  } | null;
}
