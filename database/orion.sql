-- ============================================================================
-- ORION ONE32 — Sector 132, Noida
-- Complete Normalized MySQL 8.0+ Relational Database Schema
-- Database Name: orion
-- Migration: 001_initial_schema.sql
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `orion`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `orion`;

SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------------------------------------------------------
-- 1. RBAC & ADMIN AUTHENTICATION TABLES
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `roles` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(80) NOT NULL,
  `slug` VARCHAR(80) NOT NULL,
  `description` VARCHAR(255) NULL,
  `is_system` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_roles_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `permissions` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `code` VARCHAR(100) NOT NULL,
  `module` VARCHAR(60) NOT NULL,
  `description` VARCHAR(255) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_permissions_code` (`code`),
  KEY `idx_permissions_module` (`module`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `role_permissions` (
  `role_id` BIGINT UNSIGNED NOT NULL,
  `permission_id` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`role_id`, `permission_id`),
  CONSTRAINT `fk_rp_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_rp_perm` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `admin_users` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(180) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(30) NULL,
  `avatar_url` VARCHAR(500) NULL,
  `status` ENUM('active', 'inactive', 'locked') NOT NULL DEFAULT 'active',
  `failed_login_attempts` INT UNSIGNED NOT NULL DEFAULT 0,
  `locked_until` DATETIME NULL,
  `last_login_at` DATETIME NULL,
  `last_login_ip` VARCHAR(45) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_admin_users_email` (`email`),
  KEY `idx_admin_users_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `user_roles` (
  `user_id` BIGINT UNSIGNED NOT NULL,
  `role_id` BIGINT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`, `role_id`),
  CONSTRAINT `fk_ur_user` FOREIGN KEY (`user_id`) REFERENCES `admin_users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ur_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `admin_sessions` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `token_hash` CHAR(64) NOT NULL,
  `ip_address` VARCHAR(45) NULL,
  `user_agent` VARCHAR(500) NULL,
  `expires_at` DATETIME NOT NULL,
  `revoked_at` DATETIME NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_admin_sessions_token` (`token_hash`),
  KEY `idx_admin_sessions_user` (`user_id`),
  KEY `idx_admin_sessions_expires` (`expires_at`),
  CONSTRAINT `fk_sessions_user` FOREIGN KEY (`user_id`) REFERENCES `admin_users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. MEDIA LIBRARY
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `media_library` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(200) NOT NULL,
  `file_name` VARCHAR(255) NOT NULL,
  `file_path` VARCHAR(500) NOT NULL,
  `public_url` VARCHAR(500) NOT NULL,
  `storage_driver` ENUM('local', 's3') NOT NULL DEFAULT 'local',
  `media_type` ENUM('image', 'video', 'document', 'other') NOT NULL DEFAULT 'image',
  `mime_type` VARCHAR(120) NOT NULL,
  `file_size` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `width` INT UNSIGNED NULL,
  `height` INT UNSIGNED NULL,
  `alt_text` VARCHAR(255) NULL,
  `caption` TEXT NULL,
  `category` VARCHAR(80) NOT NULL DEFAULT 'general',
  `focal_point_x` DECIMAL(5,2) NOT NULL DEFAULT 50.00,
  `focal_point_y` DECIMAL(5,2) NOT NULL DEFAULT 50.00,
  `is_placeholder` TINYINT(1) NOT NULL DEFAULT 0,
  `uploaded_by` BIGINT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_media_public_url` (`public_url`(255)),
  KEY `idx_media_category` (`category`),
  KEY `idx_media_type` (`media_type`),
  CONSTRAINT `fk_media_uploader` FOREIGN KEY (`uploaded_by`) REFERENCES `admin_users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. CMS PAGE BUILDER, SECTIONS & HERO BANNERS
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `section_templates` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `template_key` VARCHAR(80) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `category` VARCHAR(60) NOT NULL DEFAULT 'general',
  `description` VARCHAR(255) NULL,
  `default_config` JSON NOT NULL,
  `schema_json` JSON NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_section_templates_key` (`template_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pages` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(200) NOT NULL,
  `slug` VARCHAR(180) NOT NULL,
  `page_type` ENUM('system', 'custom', 'legal', 'landing') NOT NULL DEFAULT 'custom',
  `template` VARCHAR(80) NOT NULL DEFAULT 'default',
  `hero_title` VARCHAR(255) NULL,
  `hero_subtitle` TEXT NULL,
  `hero_image_url` VARCHAR(500) NULL,
  `excerpt` TEXT NULL,
  `content_html` LONGTEXT NULL,
  `status` ENUM('draft', 'published', 'archived') NOT NULL DEFAULT 'published',
  `is_system` TINYINT(1) NOT NULL DEFAULT 0,
  `show_in_sitemap` TINYINT(1) NOT NULL DEFAULT 1,
  `published_at` DATETIME NULL,
  `created_by` BIGINT UNSIGNED NULL,
  `updated_by` BIGINT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_pages_slug` (`slug`),
  KEY `idx_pages_status` (`status`),
  CONSTRAINT `fk_pages_created_by` FOREIGN KEY (`created_by`) REFERENCES `admin_users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_pages_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `admin_users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `page_sections` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `page_id` BIGINT UNSIGNED NOT NULL,
  `section_key` VARCHAR(80) NOT NULL,
  `section_type` VARCHAR(80) NOT NULL,
  `title` VARCHAR(255) NULL,
  `subtitle` VARCHAR(255) NULL,
  `eyebrow` VARCHAR(120) NULL,
  `description` TEXT NULL,
  `background_image_url` VARCHAR(500) NULL,
  `background_color` VARCHAR(30) NULL,
  `text_theme` ENUM('dark', 'light') NOT NULL DEFAULT 'dark',
  `layout_variant` VARCHAR(60) NOT NULL DEFAULT 'default',
  `padding_top` VARCHAR(30) NOT NULL DEFAULT 'lg',
  `padding_bottom` VARCHAR(30) NOT NULL DEFAULT 'lg',
  `animation_style` VARCHAR(60) NOT NULL DEFAULT 'fade-up',
  `animations_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `cta_primary_label` VARCHAR(100) NULL,
  `cta_primary_url` VARCHAR(255) NULL,
  `cta_secondary_label` VARCHAR(100) NULL,
  `cta_secondary_url` VARCHAR(255) NULL,
  `content_json` JSON NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_page_sections_page_order` (`page_id`, `sort_order`),
  CONSTRAINT `fk_ps_page` FOREIGN KEY (`page_id`) REFERENCES `pages` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `page_revisions` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `page_id` BIGINT UNSIGNED NOT NULL,
  `revision_number` INT UNSIGNED NOT NULL DEFAULT 1,
  `snapshot_json` JSON NOT NULL,
  `change_note` VARCHAR(255) NULL,
  `created_by` BIGINT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_page_revisions_page` (`page_id`, `revision_number`),
  CONSTRAINT `fk_pr_page` FOREIGN KEY (`page_id`) REFERENCES `pages` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_pr_user` FOREIGN KEY (`created_by`) REFERENCES `admin_users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hero_banners` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(255) NOT NULL,
  `eyebrow` VARCHAR(120) NULL,
  `subtitle` TEXT NULL,
  `location_label` VARCHAR(160) NULL,
  `media_type` ENUM('image', 'video') NOT NULL DEFAULT 'image',
  `media_url` VARCHAR(500) NOT NULL,
  `mobile_media_url` VARCHAR(500) NULL,
  `poster_url` VARCHAR(500) NULL,
  `alt_text` VARCHAR(255) NULL,
  `primary_cta_label` VARCHAR(80) NULL,
  `primary_cta_url` VARCHAR(255) NULL,
  `secondary_cta_label` VARCHAR(80) NULL,
  `secondary_cta_url` VARCHAR(255) NULL,
  `tertiary_cta_label` VARCHAR(80) NULL,
  `tertiary_cta_url` VARCHAR(255) NULL,
  `overlay_opacity` DECIMAL(3,2) NOT NULL DEFAULT 0.55,
  `animation_preset` VARCHAR(60) NOT NULL DEFAULT 'cinematic-zoom',
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_hero_active_order` (`is_active`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. PROPERTIES, CATEGORIES, FEATURES, SPECIFICATIONS & AMENITIES
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `property_categories` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `slug` VARCHAR(120) NOT NULL,
  `tagline` VARCHAR(200) NULL,
  `description` TEXT NULL,
  `featured_image_url` VARCHAR(500) NULL,
  `icon_name` VARCHAR(60) NULL,
  `route_path` VARCHAR(160) NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_prop_cat_slug` (`slug`),
  KEY `idx_prop_cat_order` (`is_active`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `properties` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `category_id` BIGINT UNSIGNED NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `slug` VARCHAR(200) NOT NULL,
  `short_description` TEXT NULL,
  `full_description` LONGTEXT NULL,
  `unit_size_label` VARCHAR(120) NULL,
  `min_area_sqft` INT UNSIGNED NULL,
  `max_area_sqft` INT UNSIGNED NULL,
  `starting_price_label` VARCHAR(120) NOT NULL DEFAULT 'On Request',
  `price_numeric` DECIMAL(15,2) NULL,
  `floor_level` VARCHAR(100) NULL,
  `tower_block` VARCHAR(80) NULL,
  `possession_status` VARCHAR(120) NULL,
  `availability_status` ENUM('available', 'limited', 'enquire_only', 'sold_out', 'upcoming') NOT NULL DEFAULT 'available',
  `featured_image_url` VARCHAR(500) NULL,
  `floor_plan_url` VARCHAR(500) NULL,
  `brochure_url` VARCHAR(500) NULL,
  `rera_number` VARCHAR(80) NULL,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `meta_title` VARCHAR(255) NULL,
  `meta_description` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_properties_slug` (`slug`),
  KEY `idx_properties_cat` (`category_id`),
  KEY `idx_properties_featured` (`is_published`, `is_featured`, `sort_order`),
  CONSTRAINT `fk_prop_category` FOREIGN KEY (`category_id`) REFERENCES `property_categories` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `property_images` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `property_id` BIGINT UNSIGNED NOT NULL,
  `image_url` VARCHAR(500) NOT NULL,
  `alt_text` VARCHAR(255) NULL,
  `caption` VARCHAR(255) NULL,
  `is_primary` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_prop_images_prop` (`property_id`, `sort_order`),
  CONSTRAINT `fk_prop_img_prop` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `property_features` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `property_id` BIGINT UNSIGNED NOT NULL,
  `feature_text` VARCHAR(255) NOT NULL,
  `icon_name` VARCHAR(60) NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_prop_feat_prop` (`property_id`, `sort_order`),
  CONSTRAINT `fk_prop_feat_prop` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `property_specifications` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `property_id` BIGINT UNSIGNED NOT NULL,
  `spec_group` VARCHAR(80) NOT NULL DEFAULT 'General',
  `spec_label` VARCHAR(120) NOT NULL,
  `spec_value` VARCHAR(255) NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_prop_spec_prop` (`property_id`, `sort_order`),
  CONSTRAINT `fk_prop_spec_prop` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `amenities` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(140) NOT NULL,
  `category` VARCHAR(80) NOT NULL DEFAULT 'Business Infrastructure',
  `description` TEXT NULL,
  `icon_name` VARCHAR(60) NOT NULL DEFAULT 'Building2',
  `image_url` VARCHAR(500) NULL,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 1,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_amenities_cat_order` (`is_active`, `category`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `property_amenities` (
  `property_id` BIGINT UNSIGNED NOT NULL,
  `amenity_id` BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (`property_id`, `amenity_id`),
  CONSTRAINT `fk_pa_prop` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_pa_amenity` FOREIGN KEY (`amenity_id`) REFERENCES `amenities` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `project_highlights` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `label` VARCHAR(120) NOT NULL,
  `value_number` VARCHAR(60) NOT NULL,
  `suffix` VARCHAR(30) NULL,
  `prefix` VARCHAR(30) NULL,
  `description` VARCHAR(255) NULL,
  `icon_name` VARCHAR(60) NULL,
  `is_verified` TINYINT(1) NOT NULL DEFAULT 1,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_highlights_order` (`is_active`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. GALLERY, PLANS, BROCHURES, CONSTRUCTION & LOCATION
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `gallery_categories` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `slug` VARCHAR(100) NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_gallery_cat_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `gallery_images` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `category_id` BIGINT UNSIGNED NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `caption` TEXT NULL,
  `media_type` ENUM('image', 'video') NOT NULL DEFAULT 'image',
  `image_url` VARCHAR(500) NOT NULL,
  `video_url` VARCHAR(500) NULL,
  `alt_text` VARCHAR(255) NULL,
  `aspect_ratio` ENUM('landscape', 'portrait', 'square', 'wide') NOT NULL DEFAULT 'landscape',
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_gallery_img_cat` (`category_id`, `is_active`, `sort_order`),
  CONSTRAINT `fk_gal_img_cat` FOREIGN KEY (`category_id`) REFERENCES `gallery_categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `master_plans` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(180) NOT NULL,
  `subtitle` VARCHAR(255) NULL,
  `description` TEXT NULL,
  `image_url` VARCHAR(500) NOT NULL,
  `pdf_url` VARCHAR(500) NULL,
  `total_area_label` VARCHAR(100) NULL,
  `open_space_label` VARCHAR(100) NULL,
  `zones_json` JSON NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `floor_plans` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `property_id` BIGINT UNSIGNED NULL,
  `category` ENUM('master', 'office', 'retail', 'studio', 'coworking', 'food_court') NOT NULL DEFAULT 'office',
  `title` VARCHAR(180) NOT NULL,
  `floor_label` VARCHAR(100) NULL,
  `area_label` VARCHAR(100) NULL,
  `description` TEXT NULL,
  `image_url` VARCHAR(500) NOT NULL,
  `pdf_url` VARCHAR(500) NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_floor_plans_cat` (`category`, `is_active`, `sort_order`),
  CONSTRAINT `fk_fp_property` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `payment_plans` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(180) NOT NULL,
  `property_category` VARCHAR(100) NULL,
  `plan_type` VARCHAR(80) NOT NULL DEFAULT 'Construction Linked',
  `summary` TEXT NULL,
  `milestones_json` JSON NOT NULL,
  `disclaimer` TEXT NULL,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_payment_plans_order` (`is_active`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `brochures` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(180) NOT NULL,
  `document_type` ENUM('brochure', 'price_list', 'payment_plan', 'specifications', 'floor_plans', 'investment_dossier') NOT NULL DEFAULT 'brochure',
  `description` TEXT NULL,
  `cover_image_url` VARCHAR(500) NULL,
  `file_url` VARCHAR(500) NOT NULL,
  `file_size_label` VARCHAR(40) NULL,
  `require_enquiry` TINYINT(1) NOT NULL DEFAULT 1,
  `download_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_brochures_type` (`document_type`, `is_active`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `construction_updates` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(200) NOT NULL,
  `update_date` DATE NOT NULL,
  `phase_label` VARCHAR(100) NULL,
  `description` TEXT NULL,
  `progress_percentage` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `cover_image_url` VARCHAR(500) NULL,
  `video_url` VARCHAR(500) NULL,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_construction_date` (`is_published`, `update_date` DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `construction_images` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `construction_update_id` BIGINT UNSIGNED NOT NULL,
  `image_url` VARCHAR(500) NOT NULL,
  `caption` VARCHAR(255) NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_const_img_parent` (`construction_update_id`, `sort_order`),
  CONSTRAINT `fk_ci_update` FOREIGN KEY (`construction_update_id`) REFERENCES `construction_updates` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `location_landmarks` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(160) NOT NULL,
  `category` ENUM('expressway', 'metro', 'airport', 'hospital', 'business_hub', 'education', 'residential', 'landmark') NOT NULL DEFAULT 'landmark',
  `distance_label` VARCHAR(60) NOT NULL,
  `travel_time_label` VARCHAR(60) NOT NULL,
  `description` VARCHAR(255) NULL,
  `latitude` DECIMAL(10,7) NULL,
  `longitude` DECIMAL(10,7) NULL,
  `is_highlighted` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_landmarks_cat` (`category`, `is_active`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. LEAD & ENQUIRY CRM, SITE VISITS & BROCHURE DOWNLOADS
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `enquiries` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `reference_code` VARCHAR(40) NOT NULL,
  `category` ENUM('general_enquiry', 'property_enquiry', 'brochure_request', 'site_visit', 'callback_request', 'investment_enquiry', 'contact_form') NOT NULL DEFAULT 'general_enquiry',
  `status` ENUM('new', 'contacted', 'follow_up', 'interested', 'site_visit_scheduled', 'converted', 'not_interested', 'closed') NOT NULL DEFAULT 'new',
  `full_name` VARCHAR(140) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `email` VARCHAR(180) NULL,
  `property_id` BIGINT UNSIGNED NULL,
  `interested_property_type` VARCHAR(120) NULL,
  `budget_range` VARCHAR(100) NULL,
  `message` TEXT NULL,
  `consent_accepted` TINYINT(1) NOT NULL DEFAULT 1,
  `assigned_to` BIGINT UNSIGNED NULL,
  `source_page` VARCHAR(255) NULL,
  `utm_source` VARCHAR(120) NULL,
  `utm_medium` VARCHAR(120) NULL,
  `utm_campaign` VARCHAR(120) NULL,
  `utm_term` VARCHAR(120) NULL,
  `utm_content` VARCHAR(120) NULL,
  `ip_address` VARCHAR(45) NULL,
  `user_agent` VARCHAR(500) NULL,
  `next_followup_at` DATETIME NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_enquiries_ref` (`reference_code`),
  KEY `idx_enquiries_status_created` (`status`, `created_at` DESC),
  KEY `idx_enquiries_category` (`category`),
  KEY `idx_enquiries_assigned` (`assigned_to`),
  CONSTRAINT `fk_enq_property` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_enq_assigned` FOREIGN KEY (`assigned_to`) REFERENCES `admin_users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `lead_notes` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `enquiry_id` BIGINT UNSIGNED NOT NULL,
  `author_id` BIGINT UNSIGNED NULL,
  `note_text` TEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_lead_notes_enq` (`enquiry_id`, `created_at` DESC),
  CONSTRAINT `fk_ln_enquiry` FOREIGN KEY (`enquiry_id`) REFERENCES `enquiries` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ln_author` FOREIGN KEY (`author_id`) REFERENCES `admin_users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `lead_followups` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `enquiry_id` BIGINT UNSIGNED NOT NULL,
  `assigned_to` BIGINT UNSIGNED NULL,
  `followup_at` DATETIME NOT NULL,
  `channel` ENUM('call', 'whatsapp', 'email', 'meeting', 'site_visit') NOT NULL DEFAULT 'call',
  `remarks` TEXT NULL,
  `status` ENUM('pending', 'completed', 'missed', 'rescheduled') NOT NULL DEFAULT 'pending',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_lead_followups_enq` (`enquiry_id`, `followup_at`),
  CONSTRAINT `fk_lf_enquiry` FOREIGN KEY (`enquiry_id`) REFERENCES `enquiries` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_lf_assigned` FOREIGN KEY (`assigned_to`) REFERENCES `admin_users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `lead_status_history` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `enquiry_id` BIGINT UNSIGNED NOT NULL,
  `from_status` VARCHAR(40) NULL,
  `to_status` VARCHAR(40) NOT NULL,
  `changed_by` BIGINT UNSIGNED NULL,
  `remark` VARCHAR(255) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_lsh_enquiry` (`enquiry_id`, `created_at` DESC),
  CONSTRAINT `fk_lsh_enquiry` FOREIGN KEY (`enquiry_id`) REFERENCES `enquiries` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_lsh_user` FOREIGN KEY (`changed_by`) REFERENCES `admin_users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `site_visits` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `enquiry_id` BIGINT UNSIGNED NOT NULL,
  `preferred_date` DATE NOT NULL,
  `preferred_time` VARCHAR(40) NOT NULL,
  `visitors_count` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `visit_status` ENUM('requested', 'confirmed', 'completed', 'rescheduled', 'cancelled') NOT NULL DEFAULT 'requested',
  `assigned_executive_id` BIGINT UNSIGNED NULL,
  `notes` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_sv_date` (`preferred_date`, `visit_status`),
  CONSTRAINT `fk_sv_enquiry` FOREIGN KEY (`enquiry_id`) REFERENCES `enquiries` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_sv_exec` FOREIGN KEY (`assigned_executive_id`) REFERENCES `admin_users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `brochure_downloads` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `brochure_id` BIGINT UNSIGNED NULL,
  `enquiry_id` BIGINT UNSIGNED NULL,
  `full_name` VARCHAR(140) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `email` VARCHAR(180) NULL,
  `ip_address` VARCHAR(45) NULL,
  `downloaded_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_bd_brochure` (`brochure_id`, `downloaded_at` DESC),
  CONSTRAINT `fk_bd_brochure` FOREIGN KEY (`brochure_id`) REFERENCES `brochures` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_bd_enquiry` FOREIGN KEY (`enquiry_id`) REFERENCES `enquiries` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. BLOGS, FAQS & TESTIMONIALS
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `blog_categories` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `slug` VARCHAR(100) NOT NULL,
  `description` VARCHAR(255) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_blog_cat_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `blog_tags` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(80) NOT NULL,
  `slug` VARCHAR(80) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_blog_tag_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `blogs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `category_id` BIGINT UNSIGNED NULL,
  `title` VARCHAR(240) NOT NULL,
  `slug` VARCHAR(220) NOT NULL,
  `excerpt` TEXT NULL,
  `content_html` LONGTEXT NOT NULL,
  `featured_image_url` VARCHAR(500) NULL,
  `author_name` VARCHAR(120) NOT NULL DEFAULT 'Orion One32 Editorial',
  `read_time_minutes` TINYINT UNSIGNED NOT NULL DEFAULT 4,
  `tags_csv` VARCHAR(255) NULL,
  `status` ENUM('draft', 'published', 'archived') NOT NULL DEFAULT 'published',
  `published_at` DATETIME NULL,
  `meta_title` VARCHAR(255) NULL,
  `meta_description` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_blogs_slug` (`slug`),
  KEY `idx_blogs_status_pub` (`status`, `published_at` DESC),
  CONSTRAINT `fk_blogs_category` FOREIGN KEY (`category_id`) REFERENCES `blog_categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `faqs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `category` VARCHAR(80) NOT NULL DEFAULT 'General',
  `question` VARCHAR(300) NOT NULL,
  `answer` TEXT NOT NULL,
  `show_on_home` TINYINT(1) NOT NULL DEFAULT 1,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_faqs_active_order` (`is_active`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `testimonials` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `client_name` VARCHAR(140) NOT NULL,
  `designation` VARCHAR(140) NULL,
  `company` VARCHAR(140) NULL,
  `quote` TEXT NOT NULL,
  `rating` TINYINT UNSIGNED NOT NULL DEFAULT 5,
  `avatar_url` VARCHAR(500) NULL,
  `is_verified` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_testimonials_active` (`is_active`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. NAVIGATION, SEO, EMAIL, SETTINGS & AUDIT LOGS
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `navigation_menus` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `menu_key` VARCHAR(60) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `location` ENUM('header', 'footer_quick', 'footer_properties', 'footer_legal', 'mobile') NOT NULL DEFAULT 'header',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_nav_menu_key` (`menu_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `navigation_items` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `menu_id` BIGINT UNSIGNED NOT NULL,
  `parent_id` BIGINT UNSIGNED NULL,
  `label` VARCHAR(100) NOT NULL,
  `href` VARCHAR(255) NOT NULL,
  `open_in_new_tab` TINYINT(1) NOT NULL DEFAULT 0,
  `is_cta` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_nav_items_menu_order` (`menu_id`, `parent_id`, `sort_order`),
  CONSTRAINT `fk_ni_menu` FOREIGN KEY (`menu_id`) REFERENCES `navigation_menus` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ni_parent` FOREIGN KEY (`parent_id`) REFERENCES `navigation_items` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `seo_metadata` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `entity_type` ENUM('page', 'property', 'blog', 'global') NOT NULL DEFAULT 'page',
  `entity_key` VARCHAR(200) NOT NULL,
  `page_title` VARCHAR(255) NULL,
  `meta_title` VARCHAR(255) NULL,
  `meta_description` TEXT NULL,
  `keywords` TEXT NULL,
  `canonical_url` VARCHAR(500) NULL,
  `og_title` VARCHAR(255) NULL,
  `og_description` TEXT NULL,
  `og_image_url` VARCHAR(500) NULL,
  `twitter_card` VARCHAR(40) NOT NULL DEFAULT 'summary_large_image',
  `twitter_title` VARCHAR(255) NULL,
  `twitter_description` TEXT NULL,
  `robots_index` TINYINT(1) NOT NULL DEFAULT 1,
  `robots_follow` TINYINT(1) NOT NULL DEFAULT 1,
  `structured_data_json` JSON NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_seo_entity` (`entity_type`, `entity_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `seo_redirects` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `source_path` VARCHAR(255) NOT NULL,
  `destination_path` VARCHAR(255) NOT NULL,
  `status_code` SMALLINT UNSIGNED NOT NULL DEFAULT 301,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `hit_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_seo_redirect_src` (`source_path`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `email_templates` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `template_key` VARCHAR(80) NOT NULL,
  `name` VARCHAR(140) NOT NULL,
  `subject` VARCHAR(255) NOT NULL,
  `body_html` LONGTEXT NOT NULL,
  `body_text` TEXT NULL,
  `variables_hint` VARCHAR(255) NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_email_template_key` (`template_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `email_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `enquiry_id` BIGINT UNSIGNED NULL,
  `template_key` VARCHAR(80) NULL,
  `recipient_email` VARCHAR(180) NOT NULL,
  `subject` VARCHAR(255) NOT NULL,
  `status` ENUM('sent', 'failed', 'skipped_unconfigured') NOT NULL DEFAULT 'skipped_unconfigured',
  `provider_message_id` VARCHAR(255) NULL,
  `error_message` TEXT NULL,
  `sent_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_email_logs_status` (`status`, `sent_at` DESC),
  CONSTRAINT `fk_el_enquiry` FOREIGN KEY (`enquiry_id`) REFERENCES `enquiries` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `popup_settings` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `popup_key` VARCHAR(60) NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `subtitle` TEXT NULL,
  `image_url` VARCHAR(500) NULL,
  `cta_label` VARCHAR(80) NOT NULL DEFAULT 'Request Private Dossier',
  `trigger_type` ENUM('delay', 'scroll', 'exit_intent', 'manual') NOT NULL DEFAULT 'delay',
  `delay_seconds` INT UNSIGNED NOT NULL DEFAULT 25,
  `scroll_percent` TINYINT UNSIGNED NOT NULL DEFAULT 50,
  `show_once_per_session` TINYINT(1) NOT NULL DEFAULT 1,
  `is_enabled` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_popup_key` (`popup_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `theme_settings` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `setting_key` VARCHAR(80) NOT NULL,
  `setting_value` VARCHAR(255) NOT NULL,
  `label` VARCHAR(120) NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_theme_key` (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `animation_settings` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `setting_key` VARCHAR(80) NOT NULL,
  `setting_value` VARCHAR(255) NOT NULL,
  `label` VARCHAR(120) NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_anim_key` (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `website_settings` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `setting_group` VARCHAR(60) NOT NULL DEFAULT 'general',
  `setting_key` VARCHAR(100) NOT NULL,
  `setting_value` LONGTEXT NULL,
  `value_type` ENUM('string', 'text', 'boolean', 'number', 'json', 'url') NOT NULL DEFAULT 'string',
  `label` VARCHAR(140) NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_web_setting_key` (`setting_key`),
  KEY `idx_web_setting_group` (`setting_group`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `social_links` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `platform` VARCHAR(60) NOT NULL,
  `label` VARCHAR(100) NOT NULL,
  `url` VARCHAR(500) NOT NULL,
  `icon_name` VARCHAR(60) NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NULL,
  `user_email` VARCHAR(180) NULL,
  `action` VARCHAR(80) NOT NULL,
  `module` VARCHAR(80) NOT NULL,
  `entity_id` VARCHAR(80) NULL,
  `details_json` JSON NULL,
  `ip_address` VARCHAR(45) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_audit_created` (`created_at` DESC),
  KEY `idx_audit_module` (`module`, `action`),
  CONSTRAINT `fk_audit_user` FOREIGN KEY (`user_id`) REFERENCES `admin_users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================================
-- ORION ONE32 — Sector 132, Noida
-- Initial Production-Ready Seed Data (Verified Public Facts Only)
-- Seed: 001_initial_seed.sql
-- ============================================================================

USE `orion`;

-- 1. Single Admin Role & Full Permissions
INSERT IGNORE INTO `roles` (`id`, `name`, `slug`, `description`, `is_system`) VALUES
(1, 'Admin', 'admin', 'Full unrestricted access across CMS, CRM, SEO, media, settings, and admin accounts.', 1);

INSERT IGNORE INTO `permissions` (`id`, `code`, `module`, `description`) VALUES
(1, 'dashboard.view', 'dashboard', 'View admin dashboard and analytics'),
(2, 'pages.manage', 'pages', 'Create, edit, publish, and reorder CMS pages and sections'),
(3, 'properties.manage', 'properties', 'Create, edit, and delete properties and categories'),
(4, 'media.manage', 'media', 'Upload, replace, and manage media library files'),
(5, 'leads.manage', 'leads', 'View, update, assign, note, and export leads and site visits'),
(6, 'content.manage', 'content', 'Manage amenities, gallery, plans, brochures, construction, blogs, FAQs'),
(7, 'seo.manage', 'seo', 'Manage SEO metadata, structured data, and redirects'),
(8, 'settings.manage', 'settings', 'Manage website, theme, animation, navigation, email, and popup settings'),
(9, 'users.manage', 'users', 'Manage admin users and view audit logs');

INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`) VALUES
(1,1),(1,2),(1,3),(1,4),(1,5),(1,6),(1,7),(1,8),(1,9);

-- 2. Section Templates (for Dynamic Page Builder)
INSERT IGNORE INTO `section_templates` (`template_key`, `name`, `category`, `description`, `default_config`) VALUES
('hero_banner', 'Cinematic Hero Banner', 'hero', 'Full-screen hero showcase with GSAP reveals and multiple slides.', JSON_OBJECT('height', 'screen', 'showScrollIndicator', true)),
('project_highlights', 'Project Highlights Counter', 'metrics', 'Animated key project metrics bar with verified data.', JSON_OBJECT('columns', 6)),
('about_editorial', 'Editorial Project Story', 'editorial', 'Asymmetrical architectural storytelling layout with masked photography.', JSON_OBJECT('imagePosition', 'left')),
('property_showcase', 'Premium Spaces Showcase', 'properties', 'Interactive luxury commercial space categories and featured listings.', JSON_OBJECT('layout', 'showcase')),
('investment_overview', 'Investment Opportunities', 'investment', 'RERA-compliant commercial ecosystem and investment advantages.', JSON_OBJECT('showEnquiry', true)),
('amenities_grid', 'World-Class Amenities', 'amenities', 'Categorized lifestyle and Grade-A business infrastructure showcase.', JSON_OBJECT('filterable', true)),
('architectural_experience', 'Architectural Experience', 'editorial', 'Full-bleed cinematic scroll-zoom architectural highlight section.', JSON_OBJECT('parallax', true)),
('floor_plans_viewer', 'Master & Floor Plans Viewer', 'plans', 'Interactive floor plan tabs with zoom, fullscreen preview, and PDF download.', JSON_OBJECT('defaultTab', 'master')),
('strategic_location', 'Strategic Location & Connectivity', 'location', 'Map integration and categorized connectivity landmarks.', JSON_OBJECT('showMap', true)),
('photo_gallery', 'Luxury Masonry Gallery', 'gallery', 'Filterable architecture gallery with fullscreen lightbox and zoom.', JSON_OBJECT('columns', 3)),
('construction_updates', 'Construction Progress Timeline', 'construction', 'Dynamic milestone timeline with progress bars and site photography.', JSON_OBJECT('limit', 6)),
('brochure_download', 'Brochure & Payment Plans', 'documents', 'Luxury document vault with configurable lead-capture gating.', JSON_OBJECT('showPaymentPlans', true)),
('faq_accordion', 'Frequently Asked Questions', 'faq', 'Accessible animated FAQ accordion with structured FAQ schema.', JSON_OBJECT('limit', 8)),
('site_visit_cta', 'Book Private Site Visit', 'lead', 'Full-width luxury site visit booking form over architectural backdrop.', JSON_OBJECT('showMapLink', true)),
('rich_text_block', 'Editorial Content Block', 'editorial', 'Sanitized rich-text block for custom CMS and legal pages.', JSON_OBJECT('maxWidth', '4xl'));

-- 3. Hero Banners
INSERT IGNORE INTO `hero_banners` (`id`, `title`, `eyebrow`, `subtitle`, `location_label`, `media_type`, `media_url`, `alt_text`, `primary_cta_label`, `primary_cta_url`, `secondary_cta_label`, `secondary_cta_url`, `tertiary_cta_label`, `tertiary_cta_url`, `overlay_opacity`, `animation_preset`, `sort_order`, `is_active`) VALUES
(1, 'A Landmark Beyond Expectations', 'ORION ONE32 · SECTOR 132, NOIDA', 'Discover a new dimension of Grade-A IT/ITeS office spaces, India''s First Freeport European high-street retail, and luxury serviced office studio suites along the Noida-Greater Noida Expressway.', 'Plot No. A-9, Sector 132, Noida Expressway', 'image', '/images/gallery/highlights8.jpg', 'Orion One32 Sector 132 Noida iconic entrance arch, curved glass corporate tower and European high-street exterior', 'Explore Spaces', '#spaces', 'Download Brochure', '/download-brochure', 'Book a Site Visit', '/book-site-visit', 0.48, 'cinematic-zoom', 1, 1),
(2, 'Where European Architecture Meets Enterprise', '10-ACRE INTEGRATED MIXED-USE CAMPUS', 'Anchored by a 12,000 sq. m. landscaped central courtyard, mirror reflection pools, and LEED Gold-rated workspace towers crafted for 24x7 global enterprise.', 'Central Business District · Noida Expressway', 'image', '/images/gallery/highlights2.jpg', 'Orion One32 illuminated European courtyard promenade and central water pools at twilight', 'View Master Plan', '/master-plan', 'Download Brochure', '/download-brochure', 'Book a Site Visit', '/book-site-visit', 0.45, 'cinematic-zoom', 2, 1),
(3, 'Designed for Permanence & Prestige', 'UP RERA: UPRERAPRJ960554', 'An iconic destination uniting multinational corporations, international retail, culinary pavilions, and walk-to-work hospitality suites.', 'Next to Step By Step School · Sector 132, Noida', 'image', '/photo%20orion/photo/about-freeport-office.jpg', 'Orion One32 curved glass tower along Noida Expressway', 'Investment Overview', '/investment', 'View Floor Plans', '/floor-plans', 'Private Consultation', '/contact', 0.48, 'cinematic-zoom', 3, 1);

-- 4. Project Highlights (Verified Public Metrics)
INSERT IGNORE INTO `project_highlights` (`id`, `label`, `value_number`, `suffix`, `prefix`, `description`, `icon_name`, `is_verified`, `is_active`, `sort_order`) VALUES
(1, 'Integrated Campus', '10', ' Acres', '', 'Expansive mixed-use commercial development in Sector 132 CBD.', 'Maximize2', 1, 1, 1),
(2, 'Central Courtyard', '12000', ' Sq. M.', '', 'Themed landscaped plaza and pedestrian water-body promenade.', 'Trees', 1, 1, 2),
(3, 'Open Green Space', '70', '%', '~', 'Abundant daylight, air-cooled corridors, and open pedestrian boulevards.', 'Sun', 1, 1, 3),
(4, 'Commercial Formats', '6', '+', '', 'Offices, High-Street Retail, Studio Suites, Coworking, Dining & Leisure.', 'Building2', 1, 1, 4),
(5, 'Sustainability Goal', 'LEED', ' Gold', '', 'Designed for energy-efficient, intelligent building management.', 'Award', 1, 1, 5),
(6, 'UP RERA Registered', '960554', '', 'UPRERAPRJ', 'Officially registered on the Uttar Pradesh RERA portal.', 'ShieldCheck', 1, 1, 6);

-- 5. Property Categories
INSERT IGNORE INTO `property_categories` (`id`, `name`, `slug`, `tagline`, `description`, `featured_image_url`, `icon_name`, `route_path`, `sort_order`, `is_active`) VALUES
(1, 'Office Spaces', 'office-spaces', 'Grade-A IT/ITeS Workspaces', 'Column-free modular office suites crafted for multinational enterprises, technology leaders, and high-growth corporations.', '/photo%20orion/photo/images.jpg', 'Briefcase', '/office-spaces', 1, 1),
(2, 'Retail Shops', 'retail-shops', 'European High-Street & Lake-Facing', 'Double-height high-street retail spaces overlooking a grand central courtyard with wide zero-blind-spot boulevards.', '/photo%20orion/photo/images%20(2).jpg', 'Store', '/retail-shops', 2, 1),
(3, 'Office Studio / Luxury Suites', 'studio-apartments', 'Luxury Serviced Office Suites', 'Contemporary furnished office studio suites with private balconies designed for executive stays and walk-to-work convenience.', '/images/amenities/central-courtyard.jpg', 'BedDouble', '/studio-apartments', 3, 1),
(4, 'Coworking Spaces', 'coworking-spaces', 'Flexible Managed Workspaces', 'Plug-and-play executive coworking suites, private cabins, and curated conference lounges with 24x7 enterprise connectivity.', '/images/project/architectural-experience.jpg', 'Users', '/coworking-spaces', 4, 0),
(5, 'Food Court & Restaurants', 'food-court-restaurants', 'Culinary & Fine Dining Destination', 'Multi-cuisine culinary pavilions, lakeside cafes, and flagship fine-dining spaces catering to the Noida Expressway corporate hub.', '/images/retail/food-court-dining.jpg', 'UtensilsCrossed', '/food-court-restaurants', 5, 1);

-- 6. Properties (Database-driven slugs, verified specs, price on request unless verified)
INSERT IGNORE INTO `properties` (`id`, `category_id`, `title`, `slug`, `short_description`, `full_description`, `unit_size_label`, `min_area_sqft`, `max_area_sqft`, `starting_price_label`, `floor_level`, `tower_block`, `possession_status`, `availability_status`, `featured_image_url`, `floor_plan_url`, `brochure_url`, `rera_number`, `is_featured`, `is_published`, `sort_order`, `meta_title`, `meta_description`) VALUES
(1, 1, 'Grade-A IT/ITeS Corporate Office', 'grade-a-office-suites', 'Flexible column-free corporate offices with double-height arrival lobbies, air-cooled corridors, and LEED Gold-rated infrastructure.', '<p>Engineered for global IT/ITeS enterprises and discerning corporate occupiers, Orion One32 Grade-A Corporate Offices combine expansive natural daylight, column-free structural grids, dedicated corporate drop-offs, and 24x7 building management systems.</p><p>Each floor plate supports seamless modular expansion from boutique suites to full-floor corporate headquarters.</p>', '469 – 1,600 sq.ft', 469, 1600, 'Price on Request', 'Multiple Corporate Floors (G+19 Tower)', 'Tower A & IT Blocks', 'Under Construction / Phased Delivery', 'available', '/photo%20orion/photo/images.jpg', '/images/floor-plans/office-layouts.jpeg', '/photo%20orion/photo/orion-floor.pdf', 'UPRERAPRJ960554', 1, 1, 1, 'Grade-A Office Spaces at Orion One32, Sector 132 Noida', 'Explore LEED Gold-rated Grade-A IT/ITeS office spaces at Orion One32, Sector 132, Noida Expressway. Request verified floor plans and pricing.'),
(2, 2, 'European High-Street & Lake-Facing Retail', 'high-street-retail-shops', 'Double-height boulevard retail storefronts designed with zero-blind-spot visibility around a 12,000 sq. m. landscaped courtyard.', '<p>Inspired by iconic European open-air shopping boulevards and partnered with Freeport Retail, the retail enclave at Orion One32 delivers maximum frontage, 8-foot wide pedestrian walkways, double-height display facades, and serene lake-facing plazas.</p><p>Strategically positioned amidst dense Sector 132 corporate campuses and premium residential catchments.</p>', '387 – 2,200 Sq. Ft.', 387, 2200, 'Price on Request', 'Lower Ground, Ground & First Floor', 'High-Street Promenade', 'Phased Commercial Possession', 'available', '/photo%20orion/photo/images%20(2).jpg', '/images/floor-plans/ground-floor.jpeg', '/photo%20orion/photo/orion-floor.pdf', 'UPRERAPRJ960554', 1, 1, 2, 'High-Street Retail Shops at Orion One32, Sector 132 Noida', 'Discover double-height European high-street and lake-facing retail shops at Orion One32, Sector 132, Noida.'),
(3, 3, 'Luxury Office Suites / Office Studio', 'luxury-studio-suites', 'Thoughtfully appointed serviced office studio suites with private balconies, concierge access, and effortless walk-to-work integration.', '<p>Designed for visiting executives, global consultants, and modern business professionals working along the Noida-Greater Noida Expressway, Orion One32 Luxury Office Suites / Office Studio pair contemporary interiors with hospitality-grade conveniences.</p>', '495 – 987 Sq. ft.', 495, 987, 'Price on Request', 'Dedicated Hospitality Levels', 'Executive Suites Wing', 'Under Construction', 'limited', '/images/amenities/central-courtyard.jpg', '/images/floor-plans/studio-floor-layout.jpeg', '/photo%20orion/photo/orion-floor.pdf', 'UPRERAPRJ960554', 1, 1, 3, 'Luxury Office Suites / Office Studio at Orion One32, Sector 132 Noida', 'Explore commercial luxury office suites and office studio units at Orion One32, Sector 132 Noida Expressway.'),
(4, 4, 'Managed Executive Coworking Suites', 'executive-coworking-spaces', 'Agile, fully serviced enterprise coworking zones with acoustic boardrooms, fiber redundancy, and collaborative lounges.', '<p>Tailored for high-growth technology startups, satellite enterprise teams, and consulting practices seeking immediate prestige in Sector 132 CBD without long capital fit-out timelines.</p>', 'Flexible Desks & Private Cabins', 250, 2500, 'Price on Request', 'Dedicated Enterprise Levels', 'Tower A', 'Enquire for Allocation', 'available', '/images/project/architectural-experience.jpg', '/images/floor-plans/office-layouts.jpeg', '/photo%20orion/photo/orion-floor.pdf', 'UPRERAPRJ960554', 0, 0, 4, 'Managed Coworking Spaces at Orion One32, Sector 132 Noida', 'Flexible executive coworking spaces and private cabins at Orion One32, Sector 132 Noida Expressway.'),
(5, 5, 'Flagship Food Court & Waterfront Dining', 'food-court-restaurants', 'Curated multi-cuisine food court kiosks, al-fresco cafes, and signature restaurant spaces overlooking the central plaza.', '<p>Created as the social heart of Sector 132 Noida, the culinary district brings together high-capacity multi-cuisine dining, terrace lounges, and boutique coffee houses serving tens of thousands of daily corporate professionals and surrounding residents.</p>', '200 – 2,000 Sq. ft.', 200, 2000, 'Price on Request', 'Plaza & Upper Dining Levels', 'Central Courtyard Pavilion', 'Phased Delivery', 'available', '/images/retail/food-court-dining.jpg', '/images/floor-plans/food-court-layout.jpeg', '/photo%20orion/photo/orion-floor.pdf', 'UPRERAPRJ960554', 1, 1, 5, 'Food Court & Restaurants at Orion One32, Sector 132 Noida', 'Explore waterfront dining, fine-dining restaurant spaces, and multi-cuisine food court units at Orion One32, Noida.');

-- Property Features & Specifications
INSERT IGNORE INTO `property_features` (`property_id`, `feature_text`, `icon_name`, `sort_order`) VALUES
(1, 'LEED Gold-rated energy-efficient architectural design', 'Award', 1),
(1, 'Double-height air-conditioned corporate entrance lobby', 'Building2', 2),
(1, 'Dedicated separate drop-off porch for office towers', 'Car', 3),
(1, 'Provision for wet points and exhaust systems in units', 'Wrench', 4),
(1, 'Designed for 24x7 IT/ITeS corporate operations', 'Clock', 5),
(2, 'Double-height high-street retail storefronts', 'Store', 1),
(2, 'Lake-facing and courtyard-facing boulevard positioning', 'Waves', 2),
(2, 'Zero-blind-spot corridor planning with wide walkways', 'Compass', 3),
(2, 'Direct visibility to Sector 132 corporate & residential catchment', 'Users', 4),
(3, 'Private balcony with landscaped plaza or expressway views', 'Sun', 1),
(3, 'Walk-to-work integration with IT towers and dining hub', 'Footprints', 2),
(3, 'Multi-tier access control and hospitality concierge desk', 'ShieldCheck', 3),
(4, 'Enterprise-grade dual-ISP fiber infrastructure ready', 'Wifi', 1),
(4, 'Executive boardrooms and sound-insulated meeting pods', 'Briefcase', 2),
(5, 'High-capacity seating overlooking landscaped water features', 'UtensilsCrossed', 1),
(5, 'Dedicated service elevators and kitchen exhaust infrastructure', 'Flame', 2);

INSERT IGNORE INTO `property_specifications` (`property_id`, `spec_group`, `spec_label`, `spec_value`, `sort_order`) VALUES
(1, 'Structure', 'Tower Configuration', 'High-Rise Corporate Block (up to G+19 Floors)', 1),
(1, 'Engineering', 'Building Management', 'Integrated Building Management System (IBMS)', 2),
(1, 'Utilities', 'Power Backup', '100% Power Backup for Uninterrupted Operations', 3),
(1, 'Design', 'Corridors', 'Air-Cooled Common Corridors (~8 ft. Wide)', 4),
(2, 'Architecture', 'Retail Style', 'European High-Street Double-Height Format', 1),
(2, 'Safety', 'Fire & Security', '24x7 Multi-Tier CCTV & Modern Fire Suppression', 2),
(3, 'Layout', 'Orientation', 'Vaastu-Aligned Five-Element Architectural Concept', 1),
(3, 'Parking', 'Vehicle Access', 'Multi-Level Basement Parking with Smart Guidance', 2);

-- 7. Amenities
INSERT IGNORE INTO `amenities` (`id`, `title`, `category`, `description`, `icon_name`, `image_url`, `is_featured`, `is_active`, `sort_order`) VALUES
(1, 'Grand 12,000 Sq. M. Central Courtyard', 'Landscape & Architecture', 'Expansive open-air European promenade framed by lush gardens, plazas, and shaded seating.', 'Trees', '/images/gallery/highlights2.jpg', 1, 1, 1),
(2, 'Lakeside Reflection Pools & Water Features', 'Landscape & Architecture', 'Tranquil landscaped water bodies enhancing micro-climate cooling and waterfront dining ambiance.', 'Waves', '/images/gallery/highlights1.jpg', 1, 1, 2),
(3, 'Double-Height Corporate Arrival Lobbies', 'Business Infrastructure', 'Monumental air-conditioned reception lobbies with dedicated drop-off zones for corporate towers.', 'Building2', '/images/gallery/highlights7.jpg', 1, 1, 3),
(4, 'Integrated Building Management (IBMS)', 'Business Infrastructure', 'Centralized intelligent automation for HVAC optimization, lighting, energy metering, and safety.', 'Cpu', '/photo%20orion/photo/images.jpg', 1, 1, 4),
(5, 'Multi-Level Smart Basement Parking', 'Smart Mobility', 'Generous multi-level basement parking engineered for high visitor and corporate peak-hour volumes.', 'Car', '/images/gallery/highlights8.jpg', 1, 1, 5),
(6, 'High-Speed Destination Elevators', 'Smart Mobility', 'Low-wait high-speed passenger and dedicated service elevators across office and retail blocks.', 'ArrowUpDown', '/photo%20orion/photo/about-freeport-office.jpg', 1, 1, 6),
(7, 'Multi-Cuisine Food Court & Fine Dining', 'Retail & Dining', 'Curated culinary destination spanning waterfront cafes, executive dining, and specialty restaurants.', 'UtensilsCrossed', '/images/gallery/highlights10.jpg', 1, 1, 7),
(8, '24x7 Multi-Tier Security & CCTV', 'Safety & Operations', 'Round-the-clock perimeter surveillance, boom barriers, access-controlled lobbies, and fire life-safety.', 'ShieldCheck', '/images/project/architectural-experience.jpg', 1, 1, 8),
(9, '100% Power Backup & 24x7 Operations', 'Business Infrastructure', 'Continuous power redundancy designed specifically for global IT/ITeS shift operations.', 'Zap', '/photo%20orion/photo/images.jpg', 1, 1, 9),
(10, 'Executive Business Lounges', 'Hospitality & Leisure', 'Refined meeting lounges and concierge areas crafted for private corporate briefings.', 'Armchair', '/images/gallery/highlights11.jpg', 1, 1, 10),
(11, 'Architectural Facade & Plaza Lighting', 'Landscape & Architecture', 'Warm curated nocturnal illumination elevating the commercial landmark along the Expressway.', 'Sparkles', '/images/gallery/highlights5.jpg', 1, 1, 11),
(12, 'Universal Barrier-Free Accessibility', 'Smart Mobility', 'Wide step-free pedestrian walkways, ramps, and accessible restrooms across the entire campus.', 'Accessibility', '/images/gallery/highlights6.jpg', 1, 1, 12);

-- 8. Gallery Categories & Images
INSERT IGNORE INTO `gallery_categories` (`id`, `name`, `slug`, `sort_order`, `is_active`) VALUES
(1, 'Exterior', 'exterior', 1, 1),
(2, 'Interior', 'interior', 2, 1),
(3, 'Office Spaces', 'office-spaces', 3, 1),
(4, 'Retail Spaces', 'retail-spaces', 4, 1),
(5, 'Studio Apartments', 'studio-apartments', 5, 1),
(6, 'Landscape', 'landscape', 6, 1),
(7, 'Amenities', 'amenities', 7, 1),
(8, 'Construction', 'construction', 8, 1),
(9, 'Night Views', 'night-views', 9, 1);

INSERT IGNORE INTO `gallery_images` (`id`, `category_id`, `title`, `caption`, `media_type`, `image_url`, `alt_text`, `aspect_ratio`, `is_featured`, `is_active`, `sort_order`) VALUES
(1, 1, 'Orion One32 Grand Arch & Tower Elevation', 'Iconic European entrance arch and curved glass corporate tower along Noida Expressway.', 'image', '/images/gallery/highlights8.jpg', 'Orion One32 grand European entrance arch and curved glass tower', 'wide', 1, 1, 1),
(2, 9, 'Illuminated European Courtyard Aerial', 'Evening overview of the grand central plaza, fountains, and Freeport Retail boulevards.', 'image', '/images/gallery/highlights2.jpg', 'Orion One32 illuminated central courtyard and European retail twilight view', 'landscape', 1, 1, 2),
(3, 6, 'Central Water Fountain & Plaza', 'Dancing fountain promenade and landscaped waterfront seating inside the central courtyard.', 'image', '/images/gallery/highlights1.jpg', 'Orion One32 central courtyard water fountain plaza', 'landscape', 1, 1, 3),
(4, 4, 'Open-Air European Retail Promenade', 'Al-fresco cafe seating, boutique facades, and pedestrian shopping boulevard.', 'image', '/images/gallery/highlights4.jpg', 'Orion One32 open-air European high-street retail promenade', 'landscape', 1, 1, 4),
(5, 6, 'Linear Water Cascade Boulevard', 'Stone-clad retail colonnades flanking a tranquil linear fountain channel.', 'image', '/images/gallery/highlights5.jpg', 'Orion One32 linear water fountain retail boulevard', 'landscape', 1, 1, 5),
(6, 4, 'European Canal Bridge & Atrium', 'Pedestrian stone bridge crossing the central lake toward double-height flagship retail.', 'image', '/images/gallery/highlights6.jpg', 'Orion One32 European canal bridge and retail atrium', 'landscape', 1, 1, 6),
(7, 1, 'Heritage Brick Archway & Vertical Garden', 'Grand masonry arrival gate and landscaped promenade leading into the retail street.', 'image', '/images/gallery/highlights7.jpg', 'Orion One32 brick archway entrance and vertical garden wall', 'landscape', 1, 1, 7),
(8, 7, 'Fine Dining & Cafe Avenue', 'Curated culinary boulevard with specialty coffee houses and multi-cuisine restaurants.', 'image', '/images/gallery/highlights10.jpg', 'Orion One32 dining and cafe avenue', 'landscape', 1, 1, 8),
(9, 7, 'Waterfront Glass Pavilion & Courtyard', 'Signature glass pavilion and waterfront lounge terrace at the heart of the plaza.', 'image', '/images/gallery/highlights11.jpg', 'Orion One32 waterfront glass pavilion and outdoor dining', 'landscape', 1, 1, 9),
(10, 1, 'Orion One32 Expressway Elevation', 'Iconic curved glass IT/ITeS tower and European high-street frontage in Sector 132, Noida.', 'image', '/photo%20orion/photo/about-freeport-office.jpg', 'Orion One32 exterior elevation along Noida Expressway', 'wide', 1, 1, 10),
(11, 9, 'Illuminated Luxury Retail Atrium', 'Double-height evening retail atrium and corporate tower illumination.', 'image', '/photo%20orion/photo/images%20(2).jpg', 'Orion One32 illuminated luxury retail atrium', 'landscape', 1, 1, 11),
(12, 4, 'India''s First Freeport Retail Promenade', 'European canal bridge, high-street storefronts, and waterfront plaza.', 'image', '/photo%20orion/photo/images%20(3).jpg', 'Orion One32 Freeport Retail European promenade', 'portrait', 1, 1, 12),
(13, 3, 'Orion One32 Twin Corporate Towers', 'Grade-A IT/ITeS workspace towers rising above the European boulevard.', 'image', '/photo%20orion/photo/images.jpg', 'Orion One32 twin corporate towers', 'square', 1, 1, 13),
(14, 6, '12,000 Sq. M. Central Courtyard', 'Symmetrical European promenade with illuminated reflection pools and palm-lined stone walkways.', 'image', '/images/amenities/central-courtyard.jpg', 'Orion One32 illuminated central courtyard and mirror pools', 'wide', 1, 1, 14),
(15, 7, 'Waterfront Culinary Pavilion & Fine Dining', 'Golden-hour al-fresco restaurants and luxury cafes overlooking tranquil water bodies.', 'image', '/images/retail/food-court-dining.jpg', 'Orion One32 waterfront dining pavilion', 'landscape', 1, 1, 15),
(16, 2, 'Nocturnal Architectural Facade & Reflection Pool', 'Curved teal-glass and champagne-bronze tower rising over a serene reflection basin.', 'image', '/images/project/architectural-experience.jpg', 'Orion One32 nocturnal reflection view', 'landscape', 1, 1, 16);

-- 9. Master Plan & Floor Plans
INSERT IGNORE INTO `master_plans` (`id`, `title`, `subtitle`, `description`, `image_url`, `pdf_url`, `total_area_label`, `open_space_label`, `zones_json`, `is_active`, `sort_order`) VALUES
(1, 'Orion One32 Master Site Plan', 'Plot No. A-9, Sector 132, Noida Expressway', 'A meticulously zoned 10-acre commercial campus balancing dedicated corporate office blocks (Tower A & Tower B), Freeport European high-street retail boulevards, lakeside dining plazas, and serviced studio wings around a central green courtyard.', '/images/floor-plans/site-plan.jpeg', '/photo%20orion/photo/orion-floor.pdf', '~10 Acres', '~70% Open & Landscaped Area', JSON_ARRAY('Tower A & Tower B — Grade-A IT/ITeS Office Blocks', 'Freeport European High-Street & Lake-Facing Retail', '12,000 Sq. M. Central Courtyard & Water Bodies', 'Luxury Office Suites / Office Studio Wing', '60 Mtr. Wide Road Frontage & Multi-Level Basement Parking'), 1, 1);

INSERT IGNORE INTO `floor_plans` (`id`, `property_id`, `category`, `title`, `floor_label`, `area_label`, `description`, `image_url`, `pdf_url`, `is_active`, `sort_order`) VALUES
(1, NULL, 'master', 'Site Plan — Orion One32 Campus', 'Master Site Layout', '~10 Acres', 'Official site layout showing Freeport Retail zones, Tower A & Tower B, Step By Step School frontage, and 60 mtr. wide road.', '/images/floor-plans/site-plan.jpeg', '/photo%20orion/photo/orion-floor.pdf', 1, 1),
(2, 1, 'office', 'Office Layouts — Typical Floor Plate', 'Tower A · Corporate Office Levels', '469 – 1,600 sq.ft', 'Modular column-free corporate office layout with private corridor, lobbies, and wet-point provisions.', '/images/floor-plans/office-layouts.jpeg', '/photo%20orion/photo/orion-floor.pdf', 1, 2),
(3, 2, 'retail', 'Ground Floor — High-Street Retail', 'Ground Floor Plan', '387 – 2,200 Sq. Ft.', 'Double-height ground floor retail units facing the central landscaped courtyard and water promenade.', '/images/floor-plans/ground-floor.jpeg', '/photo%20orion/photo/orion-floor.pdf', 1, 3),
(4, 2, 'retail', 'Retail Layout — Central Promenade', 'Retail & Courtyard Grid', '387 – 2,200 Sq. Ft.', 'Detailed ground floor retail unit distribution around central water bodies, Tower A & Tower B.', '/images/floor-plans/retail-layout.jpeg', '/photo%20orion/photo/orion-floor.pdf', 1, 4),
(5, 5, 'food_court', 'Food Court & First Floor Layout', 'First Floor · Food Court & Retail', '200 – 2,000 Sq. ft.', 'First floor layout showcasing food court seating terraces, restaurant spaces, and retail units.', '/images/floor-plans/food-court-layout.jpeg', '/photo%20orion/photo/orion-floor.pdf', 1, 5),
(6, 3, 'studio', 'Studio Floor Layout — Tower B (14th–25th)', 'Tower B · 14th to 25th Floor', '495 – 987 Sq. ft.', 'Typical office / service apartment floor layout for Tower B featuring modular luxury suites.', '/images/floor-plans/studio-floor-layout.jpeg', '/photo%20orion/photo/orion-floor.pdf', 1, 6),
(7, 3, 'studio', 'Studio Layout — Suites Modules (3×9m)', 'Suite Unit Blueprints R5 – R8', '495 – 987 Sq. ft.', 'Detailed Duo, Comfort, Business, and Start-Up suite layouts with balcony, pantry, and private bath.', '/images/floor-plans/studio-layout.jpeg', '/photo%20orion/photo/orion-floor.pdf', 1, 7);

-- 10. Payment Plans (Illustrative / Subject to Official Schedule)
INSERT IGNORE INTO `payment_plans` (`id`, `title`, `property_category`, `plan_type`, `summary`, `milestones_json`, `disclaimer`, `is_featured`, `is_active`, `sort_order`) VALUES
(1, 'Construction-Linked Payment Plan (CLP)', 'Office Spaces & Retail Shops', 'Construction Linked', 'Milestone-aligned schedule linked to verified structural and finishing stages.', JSON_ARRAY(
  JSON_OBJECT('stage', 'On Booking / Application', 'percentage', '10%', 'note', 'Booking confirmation & allotment registration'),
  JSON_OBJECT('stage', 'Within 45 Days of Allotment', 'percentage', '15%', 'note', 'Execution of Builder-Buyer Agreement (BBA)'),
  JSON_OBJECT('stage', 'During Superstructure Milestones', 'percentage', '50%', 'note', 'Staggered across verified floor slab completions'),
  JSON_OBJECT('stage', 'On Facade, MEP & Finishing', 'percentage', '15%', 'note', 'Upon commencement of exterior & MEP works'),
  JSON_OBJECT('stage', 'On Offer of Possession', 'percentage', '10%', 'note', 'Final settlement prior to handover')
), 'Indicative structure only. Exact payment milestones, taxes, and terms are governed exclusively by the official developer allotment letter and RERA-registered agreement.', 1, 1, 1),
(2, 'Flexi / Milestone Payment Schedule', 'Studio Suites & Commercial Units', 'Milestone Linked', 'Balanced milestone payment plan tailored for phased capital deployment.', JSON_ARRAY(
  JSON_OBJECT('stage', 'At Booking', 'percentage', '10%', 'note', 'Initial booking confirmation'),
  JSON_OBJECT('stage', 'Within 60 Days', 'percentage', '30%', 'note', 'Agreement execution milestone'),
  JSON_OBJECT('stage', 'On Superstructure Completion', 'percentage', '30%', 'note', 'Verified top-slab structural stage'),
  JSON_OBJECT('stage', 'On Application of Occupancy Certificate', 'percentage', '20%', 'note', 'Finishing & services completion'),
  JSON_OBJECT('stage', 'On Offer of Possession', 'percentage', '10%', 'note', 'Final handover & registration')
), 'Subject to current developer availability and official price sheet at the time of application.', 0, 1, 2);

-- 11. Brochures & Documents
INSERT IGNORE INTO `brochures` (`id`, `title`, `document_type`, `description`, `cover_image_url`, `file_url`, `file_size_label`, `require_enquiry`, `is_active`, `sort_order`) VALUES
(1, 'Orion One32 — Official Floor Plans & Project Dossier (PDF)', 'floor_plans', 'Complete official Orion One32 floor plans compendium, campus highlights, and layout blueprints (9.9 MB PDF).', '/images/gallery/highlights8.jpg', '/photo%20orion/photo/orion-floor.pdf', '9.9 MB PDF', 1, 1, 1),
(2, 'Verified Price List & Availability Sheet', 'price_list', 'Request the latest developer-authorized unit pricing and current inventory availability.', '/photo%20orion/photo/about-freeport-office.jpg', '/photo%20orion/photo/orion-floor.pdf', 'On Request', 1, 1, 2),
(3, 'Detailed Payment Plans Schedule', 'payment_plan', 'Current construction-linked and flexi payment plans applicable to office, retail, and studio units.', '/images/gallery/highlights2.jpg', '/photo%20orion/photo/orion-floor.pdf', 'PDF Schedule', 1, 1, 3),
(4, 'Master Project Brochure & Specifications', 'brochure', 'Architectural overview, RERA particulars, and LEED Gold engineering specifications.', '/images/gallery/highlights11.jpg', '/photo%20orion/photo/orion-floor.pdf', 'Official Dossier', 1, 1, 4),
(5, 'Technical Specifications & LEED Dossier', 'specifications', 'Structural, MEP, IBMS, power backup, and green-building engineering specifications.', '/photo%20orion/photo/images.jpg', '/photo%20orion/photo/orion-floor.pdf', 'Spec Sheet', 1, 1, 5);

-- 12. Construction Updates
INSERT IGNORE INTO `construction_updates` (`id`, `title`, `update_date`, `phase_label`, `description`, `progress_percentage`, `cover_image_url`, `is_published`, `sort_order`) VALUES
(1, 'Tower A & Exterior Glazing — On-Site Progress', '2026-11-30', 'Phase I · Corporate Tower & Facade', 'High-rise glass facade, structural steel frames, and commercial high-street frontage advancing rapidly on site.', 86, '/images/construction/construction-19.jpeg', 1, 1),
(2, 'Central Courtyard & Retail Promenade Framing', '2026-11-30', 'Landscape & Retail Promenade', 'Structural steel framing, European archway facades, and central courtyard fountain basins constructed on site.', 78, '/images/construction/construction-01.jpeg', 1, 2),
(3, 'Interior Lift Lobbies & Granite Corridor Finishing', '2026-11-30', 'Interiors & MEP Finishing', 'Granite lift-lobby cladding, OTIS elevator installations, flooring, and interior services nearing completion.', 92, '/images/construction/construction-05.jpeg', 1, 3);

-- 13. Strategic Location Landmarks (Verified Sector 132 Noida Surroundings)
INSERT IGNORE INTO `location_landmarks` (`id`, `name`, `category`, `distance_label`, `travel_time_label`, `description`, `latitude`, `longitude`, `is_highlighted`, `is_active`, `sort_order`) VALUES
(1, 'Noida-Greater Noida Expressway', 'expressway', '~1.5 km', '2 Mins', 'Direct seamless access to the primary NCR corporate expressway.', 28.5110000, 77.3760000, 1, 1, 1),
(2, 'Step By Step School', 'education', '~700 m', '2 Mins', 'Premier international school located immediately adjacent in Sector 132.', 28.5138000, 77.3812000, 1, 1, 2),
(3, 'Jaypee Hospital', 'hospital', '~1.8 km', '3 Mins', 'Multi-specialty quaternary healthcare center in Sector 128.', 28.5159000, 77.3712000, 1, 1, 3),
(4, 'Noida Sector 137 Metro Station', 'metro', '~4.7 km', '5–7 Mins', 'Aqua Line Metro connectivity linking Noida & Greater Noida.', 28.5042000, 77.4090000, 1, 1, 4),
(5, 'Adobe, Infosys & TCS Corporate Corridor', 'business_hub', '0.5 – 3 km', '2–6 Mins', 'Surrounded by operational Tier-1 global IT/ITeS corporate campuses.', 28.5125000, 77.3805000, 1, 1, 5),
(6, 'Jaypee Wishtown & ATS Residential Catchment', 'residential', '1 – 3 km', '3–5 Mins', 'Established luxury residential communities ensuring sustained daily footfall.', 28.5190000, 77.3730000, 0, 1, 6),
(7, 'Amity University & Genesis Global School', 'education', '~4 km', '5–8 Mins', 'Leading university and K-12 institutions along the expressway.', 28.5440000, 77.3330000, 0, 1, 7),
(8, 'DND Flyway & Yamuna Expressway Link', 'expressway', '~9 km', '10–12 Mins', 'Rapid connectivity to South Delhi, Agra, and Greater Noida.', 28.5670000, 77.3150000, 0, 1, 8),
(9, 'Indira Gandhi International (IGI) Airport', 'airport', '~35 km', '40–45 Mins', 'International aviation gateway via DND & Ring Road corridor.', 28.5562000, 77.1000000, 1, 1, 9),
(10, 'Noida International Airport (Jewar)', 'airport', '~58 km', '~55–60 Mins', 'Upcoming international aviation hub via Yamuna Expressway.', 28.1740000, 77.6100000, 1, 1, 10);

-- 14. Blogs & Categories
INSERT IGNORE INTO `blog_categories` (`id`, `name`, `slug`, `description`) VALUES
(1, 'Market Insights', 'market-insights', 'Commercial real estate perspectives along the Noida Expressway.'),
(2, 'Architecture & Design', 'architecture-design', 'Design philosophy, sustainability, and European high-street planning.'),
(3, 'Infrastructure & Connectivity', 'infrastructure-connectivity', 'Expressways, metro corridors, and regional growth catalysts.');

INSERT IGNORE INTO `blogs` (`id`, `category_id`, `title`, `slug`, `excerpt`, `content_html`, `featured_image_url`, `author_name`, `read_time_minutes`, `tags_csv`, `status`, `published_at`, `meta_title`, `meta_description`) VALUES
(1, 1, 'Why Sector 132 Has Emerged as Noida Expressway''s Premier Commercial CBD', 'sector-132-noida-expressway-premier-cbd', 'An architectural and locational analysis of Sector 132''s transformation into a thriving hub for IT/ITeS enterprises and high-street retail.', '<p>Positioned strategically along the Noida-Greater Noida Expressway, Sector 132 sits at the intersection of established multinational IT campuses, premier educational institutions, and dense residential catchments.</p><h2>An Ecosystem Built for Enterprise</h2><p>With operational corporate neighbors including Adobe, Infosys, and TCS alongside immediate proximity to Jaypee Hospital and Step By Step School, commercial developments in Sector 132 benefit from organic weekday corporate activity and weekend family patronage.</p><h2>Integrated Walk-to-Work Planning</h2><p>Orion One32 responds to this demand with a 10-acre mixed-use master plan combining LEED Gold-rated Grade-A offices, European open-air high-street retail, culinary pavilions, and serviced studio suites.</p>', '/photo%20orion/photo/about-freeport-office.jpg', 'Orion One32 Research Desk', 5, 'Sector 132,Noida Expressway,Commercial CBD', 'published', '2026-10-01 10:00:00', 'Sector 132 Noida Commercial CBD Analysis | Orion One32', 'Discover why Sector 132 along the Noida-Greater Noida Expressway is a prime destination for Grade-A offices and high-street retail.'),
(2, 2, 'Inside the European High-Street Concept: Zero-Blind-Spot Retail Architecture', 'european-high-street-retail-architecture', 'How open-air pedestrian promenades, double-height storefronts, and central reflection plazas elevate modern retail engagement.', '<p>Modern shoppers and dining patrons increasingly favor open-air lifestyle boulevards over enclosed corridors. At Orion One32, roughly 70% open landscaped space and a 12,000 sq. m. central courtyard establish an inviting European promenade experience.</p><h2>Visibility & Pedestrian Flow</h2><p>Wide 8-foot walkways, double-height shop fronts, and lake-facing terraces ensure every storefront enjoys natural light, effortless circulation, and visual prominence.</p>', '/photo%20orion/photo/images%20(2).jpg', 'Orion One32 Architecture Studio', 4, 'Architecture,High-Street Retail,Design', 'published', '2026-09-18 11:30:00', 'European High-Street Retail Architecture at Orion One32', 'Explore how Orion One32 applies European open-air retail design and lake-facing promenades in Sector 132, Noida.'),
(3, 3, 'Noida Expressway Connectivity: From Sector 137 Metro to Noida International Airport', 'noida-expressway-connectivity-metro-airport', 'Key transit links connecting Sector 132 to South Delhi, Greater Noida, Aqua Line Metro, and NCR''s dual international airports.', '<p>Accessibility defines long-term commercial resilience. Located minutes from the Noida-Greater Noida Expressway and Aqua Line''s Sector 137 Metro Station, Orion One32 connects seamlessly to Delhi via the DND Flyway and to the upcoming Noida International Airport at Jewar via the Yamuna Expressway.</p>', '/images/retail/food-court-dining.jpg', 'Orion One32 Research Desk', 4, 'Connectivity,Metro,Jewar Airport', 'published', '2026-09-02 09:00:00', 'Noida Expressway Connectivity Guide | Orion One32', 'Learn about the expressway, metro, and airport connectivity surrounding Orion One32 in Sector 132, Noida.');

-- 15. FAQs
INSERT IGNORE INTO `faqs` (`id`, `category`, `question`, `answer`, `show_on_home`, `is_active`, `sort_order`) VALUES
(1, 'Project & RERA', 'What is the UP RERA registration number of Orion One32?', 'Orion One32 in Sector 132, Noida is registered with the Uttar Pradesh Real Estate Regulatory Authority under RERA Registration Number UPRERAPRJ960554. Prospective buyers can independently verify all project particulars on the official UP RERA portal (up-rera.in).', 1, 1, 1),
(2, 'Project & RERA', 'Where exactly is Orion One32 located?', 'Orion One32 is located at Plot No. A-9, Sector 132, Noida, Gautam Budh Nagar, Uttar Pradesh – 201304, right off the Noida-Greater Noida Expressway and next to Step By Step School.', 1, 1, 2),
(3, 'Spaces & Sizes', 'What commercial property formats are available at Orion One32?', 'Orion One32 is a ~10-acre integrated mixed-use commercial development offering Grade-A IT/ITeS office spaces, double-height European high-street retail shops, lake-facing retail units, luxury serviced studio suites, managed coworking spaces, and food court / restaurant spaces.', 1, 1, 3),
(4, 'Connectivity', 'How far is Orion One32 from the nearest Metro Station and Expressway?', 'The development is approximately 1.5 km (2 minutes) from the Noida-Greater Noida Expressway and about 4.7 km (5–7 minutes) from the Noida Sector 137 Metro Station on the Aqua Line.', 1, 1, 4),
(5, 'Amenities', 'What sustainability and workspace features are planned in the project?', 'Orion One32 is designed around LEED Gold-rated green building principles, featuring an Integrated Building Management System (IBMS), 100% power backup, multi-level basement parking, air-cooled common corridors, double-height arrival lobbies, and a ~12,000 sq. m. landscaped central courtyard.', 1, 1, 5),
(6, 'Enquiry & Visits', 'How can I obtain the official price list, floor plans, or book a private site visit?', 'You may request the latest authorized price list, floor plan compendium, or schedule a guided private site visit directly through the Download Brochure or Book a Site Visit forms on this website. Our advisory desk will share verified documentation.', 1, 1, 6);

-- 16. Navigation Menus & Items
INSERT IGNORE INTO `navigation_menus` (`id`, `menu_key`, `name`, `location`, `is_active`) VALUES
(1, 'header_primary', 'Primary Header Navigation', 'header', 1),
(2, 'footer_quick', 'Footer Quick Links', 'footer_quick', 1),
(3, 'footer_properties', 'Footer Property Categories', 'footer_properties', 1),
(4, 'footer_legal', 'Footer Legal Links', 'footer_legal', 1);

INSERT IGNORE INTO `navigation_items` (`id`, `menu_id`, `parent_id`, `label`, `href`, `sort_order`, `is_active`) VALUES
(1, 1, NULL, 'Home', '/', 1, 1),
(2, 1, NULL, 'Overview', '/about', 2, 1),
(15, 1, 2, 'About Orion One32', '/about', 1, 1),
(9, 1, 2, 'Amenities', '/amenities', 2, 1),
(14, 1, 2, 'Construction Updates', '/construction-updates', 3, 1),
(3, 1, NULL, 'Properties', '/project-overview', 3, 1),
(4, 1, 3, 'Office Spaces', '/office-spaces', 1, 1),
(5, 1, 3, 'Retail Shops', '/retail-shops', 2, 1),
(6, 1, 3, 'Office Studio / Suites', '/studio-apartments', 3, 1),
(7, 1, 3, 'Coworking Spaces', '/coworking-spaces', 4, 0),
(8, 1, 3, 'Food Court & Dining', '/food-court-restaurants', 5, 1),
(10, 1, NULL, 'Floor Plans', '/floor-plans', 4, 1),
(11, 1, NULL, 'Location', '/location', 5, 1),
(12, 1, NULL, 'Gallery', '/gallery', 6, 1),
(13, 1, NULL, 'Contact', '/contact', 7, 1),
-- Footer Quick Links
(20, 2, NULL, 'About Orion One32', '/about', 1, 1),
(21, 2, NULL, 'Project Overview', '/project-overview', 2, 1),
(22, 2, NULL, 'Investment Opportunities', '/investment', 3, 1),
(23, 2, NULL, 'Master Plan', '/master-plan', 4, 1),
(24, 2, NULL, 'Floor Plans', '/floor-plans', 5, 1),
(25, 2, NULL, 'Construction Updates', '/construction-updates', 6, 1),
(26, 2, NULL, 'Price & Payment Plans', '/price-payment-plans', 7, 1),
(27, 2, NULL, 'Download Brochure', '/download-brochure', 8, 1),
(28, 2, NULL, 'Blogs & News', '/blogs', 9, 1),
(29, 2, NULL, 'Book a Site Visit', '/book-site-visit', 10, 1),
-- Footer Properties
(30, 3, NULL, 'Grade-A Office Spaces', '/office-spaces', 1, 1),
(31, 3, NULL, 'High-Street Retail Shops', '/retail-shops', 2, 1),
(32, 3, NULL, 'Luxury Office Suites / Office Studio', '/studio-apartments', 3, 1),
(33, 3, NULL, 'Managed Coworking', '/coworking-spaces', 4, 0),
(34, 3, NULL, 'Food Court & Restaurants', '/food-court-restaurants', 5, 1),
-- Footer Legal
(40, 4, NULL, 'Privacy Policy', '/privacy-policy', 1, 1),
(41, 4, NULL, 'Terms & Conditions', '/terms-and-conditions', 2, 1),
(42, 4, NULL, 'Disclaimer', '/disclaimer', 3, 1);

-- 17. CMS Pages (All 25 System Pages)
INSERT IGNORE INTO `pages` (`id`, `title`, `slug`, `page_type`, `template`, `hero_title`, `hero_subtitle`, `hero_image_url`, `excerpt`, `status`, `is_system`, `show_in_sitemap`, `published_at`) VALUES
(1, 'Home', 'home', 'system', 'home', 'A Landmark Beyond Expectations', 'Discover a new dimension of luxury commercial spaces at Orion One32, Sector 132, Noida.', '/images/gallery/highlights8.jpg', 'Orion One32 Sector 132 Noida luxury commercial landmark.', 'published', 1, 1, NOW()),
(2, 'About Orion One32', 'about', 'system', 'about', 'The Architecture of Global Enterprise', 'A 10-acre mixed-use commercial sanctuary along the Noida-Greater Noida Expressway.', '/images/gallery/highlights7.jpg', 'Learn about the architectural vision, developer ethos, and Vaastu-aligned design of Orion One32.', 'published', 1, 1, NOW()),
(3, 'Project Overview', 'project-overview', 'system', 'overview', 'A 10-Acre Integrated Commercial Ecosystem', 'Grade-A IT/ITeS workspaces, European high-street retail, waterfront dining, and luxury studio suites.', '/images/gallery/highlights2.jpg', 'Comprehensive overview of Orion One32 specifications, zoning, and RERA registration.', 'published', 1, 1, NOW()),
(4, 'Office Spaces', 'office-spaces', 'system', 'category', 'Grade-A IT/ITeS Office Spaces', 'LEED Gold-rated modular corporate floor plates built for 24x7 multinational enterprise.', '/photo%20orion/photo/images.jpg', 'Explore Grade-A commercial office suites at Orion One32, Sector 132, Noida.', 'published', 1, 1, NOW()),
(5, 'Retail Shops', 'retail-shops', 'system', 'category', 'European High-Street Retail', 'Double-height lake-facing and courtyard storefronts designed for effortless visibility.', '/images/gallery/highlights6.jpg', 'Explore high-street retail shops at Orion One32, Sector 132, Noida.', 'published', 1, 1, NOW()),
(6, 'Studio Apartments / Suites', 'studio-apartments', 'system', 'category', 'Luxury Serviced Studio Suites', 'Walk-to-work executive studio suites pairing contemporary design with hospitality convenience.', '/images/amenities/central-courtyard.jpg', 'Explore executive commercial studio suites at Orion One32, Sector 132, Noida.', 'published', 1, 1, NOW()),
(7, 'Coworking Spaces', 'coworking-spaces', 'system', 'category', 'Executive Coworking Spaces', 'Managed workspaces, acoustic boardrooms, and agile enterprise suites in Sector 132 CBD.', '/images/project/architectural-experience.jpg', 'Explore managed coworking spaces at Orion One32, Sector 132, Noida.', 'published', 1, 1, NOW()),
(8, 'Food Court & Restaurants', 'food-court-restaurants', 'system', 'category', 'Culinary & Fine Dining Destination', 'Waterfront cafes, signature dining pavilions, and multi-cuisine food court spaces.', '/images/gallery/highlights10.jpg', 'Explore food court and restaurant spaces at Orion One32, Sector 132, Noida.', 'published', 1, 1, NOW()),
(9, 'Investment Opportunities', 'investment', 'system', 'investment', 'Commercial Real Estate Perspective', 'Positioned in Noida Expressway''s corporate CBD surrounded by Tier-1 IT campuses and dense residential catchments.', '/photo%20orion/photo/about-freeport-office.jpg', 'Understand the commercial fundamentals, location ecosystem, and transparent payment structures of Orion One32.', 'published', 1, 1, NOW()),
(10, 'Amenities & Specifications', 'amenities', 'system', 'amenities', 'World-Class Amenities & Engineering', 'Curated business infrastructure, 12,000 sq. m. central courtyard, IBMS automation, and multi-tier security.', '/images/gallery/highlights1.jpg', 'Discover verified project amenities and architectural specifications at Orion One32.', 'published', 1, 1, NOW()),
(11, 'Master Plan', 'master-plan', 'system', 'master-plan', 'Campus Master Plan', 'Thoughtful zoning across 10 acres with ~70% open landscaped plazas and pedestrian promenades.', '/images/floor-plans/site-plan.jpeg', 'Explore the 10-acre master site plan of Orion One32, Sector 132, Noida.', 'published', 1, 1, NOW()),
(12, 'Floor Plans', 'floor-plans', 'system', 'floor-plans', 'Architectural Floor Plans', 'Interactive master, office, high-street retail, and studio suite layout blueprints.', '/images/floor-plans/office-layouts.jpeg', 'View and download interactive floor plans for Orion One32.', 'published', 1, 1, NOW()),
(13, 'Location & Connectivity', 'location', 'system', 'location', 'Strategic Sector 132 Connectivity', 'Seamless access to Noida-Greater Noida Expressway, Sector 137 Metro, Jaypee Hospital, and dual airports.', '/images/location/location-map.jpg', 'Explore Orion One32 location advantages, nearby landmarks, and connectivity.', 'published', 1, 1, NOW()),
(14, 'Photo & Video Gallery', 'gallery', 'system', 'gallery', 'Architectural Gallery', 'Curated visual anthology of elevations, courtyard landscapes, interiors, and site progress.', '/images/gallery/highlights4.jpg', 'Browse the Orion One32 architectural photography and video gallery.', 'published', 1, 1, NOW()),
(15, 'Construction Updates', 'construction-updates', 'system', 'construction', 'Construction Progress & Milestones', 'Transparent timeline of structural, facade, MEP, and courtyard engineering milestones.', '/photo%20orion/photo/about-freeport-office.jpg', 'Latest verified construction updates and progress milestones at Orion One32.', 'published', 1, 1, NOW()),
(16, 'Price & Payment Plans', 'price-payment-plans', 'system', 'payment-plans', 'Transparent Payment Structures', 'Explore indicative construction-linked schedules and request authorized developer pricing.', '/images/gallery/highlights11.jpg', 'View indicative payment plans and request verified unit pricing for Orion One32.', 'published', 1, 1, NOW()),
(17, 'Download Brochure', 'download-brochure', 'system', 'brochure', 'Official Project Dossier', 'Access the comprehensive brochure, floor plan compendium, technical specifications, and payment schedule.', '/images/gallery/highlights5.jpg', 'Download the Orion One32 official brochure and architectural documents.', 'published', 1, 1, NOW()),
(18, 'Blogs & News', 'blogs', 'system', 'blogs', 'Journal & Market Perspectives', 'Insights on Noida Expressway commercial real estate, sustainable architecture, and regional infrastructure.', '/images/gallery/highlights8.jpg', 'Read the latest insights and news about Orion One32 and Sector 132 Noida.', 'published', 1, 1, NOW()),
(19, 'Contact Us', 'contact', 'system', 'contact', 'Private Advisory & Concierge', 'Connect with our real estate specialists for verified documentation, unit availability, and consultations.', '/images/project/architectural-experience.jpg', 'Contact the Orion One32 advisory desk in Sector 132, Noida.', 'published', 1, 1, NOW()),
(20, 'Book a Site Visit', 'book-site-visit', 'system', 'site-visit', 'Schedule a Private Site Tour', 'Experience the 10-acre campus, central promenade, and sample commercial spaces in person.', '/images/gallery/highlights2.jpg', 'Book a guided private site visit to Orion One32, Sector 132, Noida.', 'published', 1, 1, NOW()),
(21, 'Privacy Policy', 'privacy-policy', 'legal', 'legal', 'Privacy Policy', 'How we collect, safeguard, and process enquiry information with strict confidentiality.', '/images/gallery/highlights8.jpg', 'Privacy policy for the Orion One32 website.', 'published', 1, 1, NOW()),
(22, 'Terms & Conditions', 'terms-and-conditions', 'legal', 'legal', 'Terms & Conditions', 'Terms governing the use of this informational real estate platform.', '/images/gallery/highlights8.jpg', 'Terms and conditions for using the Orion One32 website.', 'published', 1, 1, NOW()),
(23, 'Disclaimer', 'disclaimer', 'legal', 'legal', 'RERA & Legal Disclaimer', 'Important statutory disclosures regarding project visuals, specifications, and UP RERA verification.', '/images/gallery/highlights8.jpg', 'Legal and RERA disclaimer for Orion One32, Sector 132, Noida.', 'published', 1, 1, NOW()),
(24, 'Thank You', 'thank-you', 'system', 'thank-you', 'Enquiry Received', 'Thank you for reaching out. Our senior advisory desk will connect with you shortly.', '/images/gallery/highlights2.jpg', 'Thank you for your enquiry with Orion One32.', 'published', 1, 0, NOW());

-- Homepage Sections (Focused 8 Core Sections Active by Default; Extra Sections Toggleable in Admin Page Builder)
INSERT IGNORE INTO `page_sections` (`id`, `page_id`, `section_key`, `section_type`, `eyebrow`, `title`, `subtitle`, `description`, `background_image_url`, `text_theme`, `layout_variant`, `animation_style`, `cta_primary_label`, `cta_primary_url`, `cta_secondary_label`, `cta_secondary_url`, `sort_order`, `is_enabled`) VALUES
(1, 1, 'home_hero', 'hero_banner', 'ORION ONE32 · SECTOR 132, NOIDA', 'A Landmark Beyond Expectations', 'Discover Grade-A IT/ITeS office spaces, India''s First Freeport European high-street retail, and executive suites on Noida Expressway.', NULL, '/images/gallery/highlights8.jpg', 'light', 'fullscreen', 'cinematic-zoom', 'Explore Spaces', '#spaces', 'Download Brochure', '/download-brochure', 1, 1),
(2, 1, 'home_highlights', 'project_highlights', 'KEY HIGHLIGHTS', 'Verified Scale & Dimensions', NULL, NULL, NULL, 'light', 'strip', 'counter', NULL, NULL, NULL, NULL, 2, 1),
(3, 1, 'home_about', 'about_editorial', 'ABOUT ORION ONE32', 'European High-Street & Grade-A Enterprise', '10-acre mixed-use landmark featuring India''s First Freeport Retail and a 12,000 sq. m. central courtyard.', 'Strategically located at Plot No. A-9 in Sector 132 along the Noida-Greater Noida Expressway, Orion One32 brings together LEED Gold-rated IT/ITeS office towers, double-height lakeside retail boulevards, waterfront dining, and executive studio suites.', '/photo%20orion/photo/images%20(3).jpg', 'light', 'asymmetrical', 'mask-reveal', 'About Project', '/about', 'Master Plan', '/master-plan', 3, 1),
(4, 1, 'home_spaces', 'property_showcase', 'COMMERCIAL SPACES', 'Explore Premium Spaces', 'Office suites, double-height high-street retail, studio suites, coworking, and waterfront dining.', NULL, NULL, 'light', 'grid', 'stagger', 'View All Spaces', '/project-overview', NULL, NULL, 4, 1),
(5, 1, 'home_amenities', 'amenities_grid', 'AMENITIES', 'World-Class Infrastructure', 'Engineered for 24x7 corporate operations and elevated retail experiences.', NULL, NULL, 'light', 'grid', 'stagger', 'All Amenities', '/amenities', NULL, NULL, 5, 1),
(6, 1, 'home_floor_plans', 'floor_plans_viewer', 'LAYOUTS & BLUEPRINTS', 'Master Plan & Floor Plans', 'Explore spatial layouts or view the official Orion One32 Floor Plans PDF.', NULL, NULL, 'light', 'interactive-tabs', 'fade-up', 'All Floor Plans', '/floor-plans', NULL, NULL, 6, 1),
(7, 1, 'home_location', 'strategic_location', 'LOCATION ADVANTAGE', 'Strategic Sector 132 Connectivity', 'Seamless access to Noida Expressway, Sector 137 Metro, Jaypee Hospital, and NCR airports.', NULL, NULL, 'light', 'map-split', 'stagger', 'Full Connectivity', '/location', NULL, NULL, 7, 1),
(8, 1, 'home_site_visit', 'site_visit_cta', 'PRIVATE ADVISORY', 'Book Your Site Visit', 'Schedule a guided site walkthrough or request verified floor plans & pricing.', NULL, NULL, 'light', 'split-form', 'fade-up', 'Confirm Site Visit', '/book-site-visit', NULL, NULL, 9, 1),
(9, 1, 'home_gallery', 'photo_gallery', 'GALLERY', 'Architectural Gallery', 'Explore the European high-street promenade, central fountains, and corporate towers.', NULL, NULL, 'light', 'masonry', 'fade-up', 'Open Full Gallery', '/gallery', NULL, NULL, 8, 1),
(10, 1, 'home_construction', 'construction_updates', 'PROGRESS', 'Construction Updates', 'Optional section — toggle ON from Admin Page Builder if desired on homepage.', NULL, NULL, 'light', 'timeline', 'fade-up', 'View Full Timeline', '/construction-updates', NULL, NULL, 10, 0),
(11, 1, 'home_brochure', 'brochure_download', 'DOCUMENTATION', 'Brochure & Payment Plans', 'Optional section — toggle ON from Admin Page Builder if desired on homepage.', NULL, NULL, 'light', 'dossier-split', 'fade-up', 'All Documents', '/download-brochure', NULL, NULL, 11, 0);

-- 18. Email Templates
INSERT IGNORE INTO `email_templates` (`template_key`, `name`, `subject`, `body_html`, `body_text`, `variables_hint`, `is_active`) VALUES
('enquiry_confirmation', 'User Enquiry Acknowledgement', 'Thank You for Your Interest in Orion One32, Sector 132 Noida [Ref: {{reference_code}}]', '<div style="font-family:Georgia,serif;background:#F8F6F2;color:#16202C;padding:36px;border-top:4px solid #0F243E;"><h1 style="color:#0F243E;font-weight:500;">ORION ONE32</h1><p>Dear {{full_name}},</p><p>Thank you for contacting our Private Advisory Desk regarding <strong>{{interest}}</strong>. Your reference number is <strong>{{reference_code}}</strong>.</p><p>A dedicated specialist will connect with you shortly with verified project details.</p><p style="color:#8E6A34;margin-top:24px;">Orion One32 · Plot No. A-9, Sector 132, Noida</p></div>', 'Dear {{full_name}}, Thank you for your enquiry (Ref: {{reference_code}}) regarding Orion One32, Sector 132, Noida. Our advisory desk will contact you shortly.', '{{full_name}}, {{reference_code}}, {{interest}}, {{phone}}, {{email}}', 1),
('admin_lead_notification', 'Admin New Lead Alert', 'Orion One32 Enquiry [{{category}}] — {{full_name}} ({{reference_code}})', '<div style="font-family:Arial,sans-serif;background:#F8F6F2;padding:24px;"><div style="max-width:600px;margin:0 auto;background:#FFFFFF;border-top:4px solid #0F243E;padding:24px;"><p style="margin:0 0 6px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#B88E4A;font-weight:bold;">ORION ONE32 · SECTOR 132, NOIDA (orion132noida.in)</p><h2 style="margin:0 0 16px;color:#0F243E;">New Orion One32 Enquiry Received</h2><p><strong>Reference:</strong> {{reference_code}}</p><p><strong>Category:</strong> {{category}}</p><p><strong>Name:</strong> {{full_name}}</p><p><strong>Phone:</strong> {{phone}}</p><p><strong>Email:</strong> {{email}}</p><p><strong>Interested Space:</strong> {{interest}}</p><p><strong>Budget:</strong> {{budget}}</p><p><strong>Message:</strong> {{message}}</p><hr style="border:none;border-top:1px solid #E2E8F0;margin:16px 0;"/><p style="font-size:12px;color:#64748B;">Routed from enquiry@orion132noida.in to growthrealtechnoida@gmail.com</p></div></div>', 'Orion One32 Lead [{{reference_code}}] | Category: {{category}} | Name: {{full_name}} | Phone: {{phone}} | Email: {{email}} | Interest: {{interest}} | Budget: {{budget}} | Message: {{message}}', '{{reference_code}}, {{category}}, {{full_name}}, {{phone}}, {{email}}, {{interest}}, {{budget}}, {{message}}', 1),
('site_visit_request', 'Site Visit Confirmation', 'Private Site Visit Request Received — Orion One32 [{{reference_code}}]', '<div style="font-family:Georgia,serif;background:#F8F6F2;color:#16202C;padding:36px;border-top:4px solid #0F243E;"><h1 style="color:#0F243E;">Private Site Visit Request</h1><p>Dear {{full_name}},</p><p>We have received your request for a private guided tour on <strong>{{visit_date}}</strong> at <strong>{{visit_time}}</strong> (Ref: {{reference_code}}).</p><p>Our concierge team will confirm your appointment shortly.</p></div>', 'Dear {{full_name}}, Your site visit request for {{visit_date}} at {{visit_time}} (Ref: {{reference_code}}) has been received.', '{{full_name}}, {{visit_date}}, {{visit_time}}, {{reference_code}}', 1),
('brochure_request', 'Brochure Download Confirmation', 'Your Orion One32 Official Dossier [{{reference_code}}]', '<div style="font-family:Georgia,serif;background:#F8F6F2;color:#16202C;padding:36px;border-top:4px solid #0F243E;"><h1 style="color:#0F243E;">Official Dossier Access</h1><p>Dear {{full_name}},</p><p>Thank you for requesting the <strong>{{document_title}}</strong>. Reference: {{reference_code}}.</p></div>', 'Dear {{full_name}}, Thank you for requesting {{document_title}} (Ref: {{reference_code}}).', '{{full_name}}, {{document_title}}, {{reference_code}}', 1),
('callback_request', 'Callback Request Acknowledgement', 'Callback Scheduled — Orion One32 Advisory Desk [{{reference_code}}]', '<div style="font-family:Georgia,serif;background:#F8F6F2;color:#16202C;padding:36px;border-top:4px solid #0F243E;"><h1 style="color:#0F243E;">Callback Request Received</h1><p>Dear {{full_name}},</p><p>Our senior advisor will call you at {{phone}} shortly. Reference: {{reference_code}}.</p></div>', 'Dear {{full_name}}, Our advisor will call you at {{phone}} shortly. Ref: {{reference_code}}.', '{{full_name}}, {{phone}}, {{reference_code}}', 1);

-- 19. Popup, Theme, Animation, Website & Social Settings
INSERT IGNORE INTO `popup_settings` (`popup_key`, `title`, `subtitle`, `image_url`, `cta_label`, `trigger_type`, `delay_seconds`, `scroll_percent`, `show_once_per_session`, `is_enabled`) VALUES
('vip_enquiry_popup', 'Request the Private Architectural Dossier', 'Receive verified floor plans, RERA documentation, and current commercial availability for Orion One32, Sector 132, Noida.', '/images/gallery/highlights8.jpg', 'Request Dossier', 'delay', 35, 55, 1, 0);

INSERT IGNORE INTO `theme_settings` (`setting_key`, `setting_value`, `label`) VALUES
('color_midnight_black', '#0F243E', 'Royal Architectural Navy'),
('color_champagne_gold', '#B88E4A', 'Warm Refined Gold Accent'),
('color_luxury_ivory', '#F8F6F2', 'Warm Ivory Surface'),
('color_deep_navy', '#163152', 'Deep Corporate Navy'),
('color_metallic_bronze', '#8E6A34', 'Metallic Bronze Accent'),
('font_heading', 'Cormorant Garamond', 'Heading Display Serif'),
('font_body', 'Manrope', 'Body Sans Font');

INSERT IGNORE INTO `animation_settings` (`setting_key`, `setting_value`, `label`) VALUES
('enable_preloader', 'true', 'Show Luxury Logo Preloader'),
('enable_lenis_smooth_scroll', 'true', 'Enable Lenis Smooth Scrolling'),
('enable_gsap_scroll_triggers', 'true', 'Enable GSAP ScrollTrigger Animations'),
('enable_magnetic_buttons', 'true', 'Enable Magnetic Desktop CTA Buttons'),
('enable_threejs_ambient', 'true', 'Enable Subtle 3D Architectural Ambient Canvas'),
('disable_heavy_on_mobile', 'true', 'Reduce Heavy Effects on Mobile Devices');

INSERT IGNORE INTO `website_settings` (`setting_group`, `setting_key`, `setting_value`, `value_type`, `label`) VALUES
('brand', 'site_name', 'Orion One32', 'string', 'Site Name'),
('brand', 'site_tagline', 'Sector 132, Noida Expressway · Luxury Commercial Landmark', 'string', 'Tagline'),
('brand', 'logo_light_url', '/images/logo/orion-logo.png', 'url', 'Light Logo (Dark BG)'),
('brand', 'logo_dark_url', '/images/logo/orion-logo.png', 'url', 'Dark Logo (Light BG)'),
('legal', 'developer_name', 'Wellgrow Infotech (Verify Official Promoter Details via Admin)', 'string', 'Developer / Promoter Name'),
('legal', 'marketing_identity', 'Authorized Commercial Information Portal — Configure Identity in Admin Settings', 'string', 'Portal / Partner Identity'),
('legal', 'rera_number', 'UPRERAPRJ960554', 'string', 'UP RERA Registration Number'),
('legal', 'rera_verification_url', 'https://www.up-rera.in/projects', 'url', 'Official RERA Verification URL'),
('legal', 'footer_disclaimer', 'This website is for informational purposes only and does not constitute a legal offer or contract. Architectural visuals, renders, layouts, and indicative payment plans are subject to change in accordance with official developer specifications and UP RERA approvals. Verify project particulars independently at up-rera.in (UPRERAPRJ960554).', 'text', 'Legal Disclaimer'),
('legal', 'copyright_text', '© 2026 Orion One32, Sector 132, Noida. All Rights Reserved.', 'string', 'Copyright Text'),
('contact', 'project_address', 'Plot No. A-9, Sector 132, Noida-Greater Noida Expressway, Gautam Budh Nagar, Uttar Pradesh – 201304', 'text', 'Project Address'),
('contact', 'phone_display', '+91 82875 69844', 'string', 'Display Phone Number'),
('contact', 'phone_tel', '+918287569844', 'string', 'Callable Phone Number'),
('contact', 'whatsapp_number', '918287569844', 'string', 'WhatsApp Number (digits only)'),
('contact', 'email_public', 'enquiry@orion132noida.in', 'string', 'Public Advisory Email'),
('contact', 'email_redirect', 'growthrealtechnoida@gmail.com', 'string', 'Mail Redirect & Lead Notification Email'),
('contact', 'office_hours', 'Monday – Sunday: 10:00 AM – 7:30 PM IST', 'string', 'Site Office Hours'),
('contact', 'map_latitude', '28.5131', 'string', 'Project Latitude'),
('contact', 'map_longitude', '77.3794', 'string', 'Project Longitude'),
('contact', 'map_embed_url', 'https://www.google.com/maps?q=Orion+One32+Sector+132+Noida&output=embed', 'url', 'Google Maps Embed URL'),
('seo', 'default_meta_title', 'Orion One32, Sector 132 Noida | Luxury Commercial Offices, High-Street Retail & Studio Suites', 'string', 'Default Meta Title'),
('seo', 'default_meta_description', 'Explore Orion One32, Sector 132, Noida Expressway (UPRERAPRJ960554). 10-acre mixed-use landmark with Grade-A IT/ITeS offices, European high-street retail, and executive studio suites.', 'text', 'Default Meta Description'),
('seo', 'ga_measurement_id', '', 'string', 'Google Analytics 4 ID'),
('seo', 'gtm_container_id', '', 'string', 'Google Tag Manager ID'),
('seo', 'gsc_verification', '', 'string', 'Google Search Console Verification Code'),
('floating', 'show_whatsapp', 'true', 'boolean', 'Show Floating WhatsApp'),
('floating', 'show_call', 'true', 'boolean', 'Show Floating Call Button'),
('floating', 'show_enquire', 'true', 'boolean', 'Show Floating Enquire Button'),
('floating', 'show_brochure', 'true', 'boolean', 'Show Floating Brochure Action');

INSERT IGNORE INTO `social_links` (`id`, `platform`, `label`, `url`, `icon_name`, `sort_order`, `is_active`) VALUES
(1, 'linkedin', 'LinkedIn', 'https://www.linkedin.com', 'Linkedin', 1, 1),
(2, 'instagram', 'Instagram', 'https://www.instagram.com', 'Instagram', 2, 1),
(3, 'youtube', 'YouTube', 'https://www.youtube.com', 'Youtube', 3, 1),
(4, 'facebook', 'Facebook', 'https://www.facebook.com', 'Facebook', 4, 1);

-- 20. Initial SEO Metadata
INSERT IGNORE INTO `seo_metadata` (`entity_type`, `entity_key`, `page_title`, `meta_title`, `meta_description`, `keywords`, `og_title`, `og_description`, `og_image_url`, `robots_index`, `robots_follow`) VALUES
('page', 'home', 'Orion One32, Sector 132 Noida', 'Orion One32, Sector 132 Noida | Luxury Commercial Landmark on Noida Expressway', 'Discover Grade-A IT/ITeS office spaces, European high-street retail shops, and executive studio suites at Orion One32, Sector 132, Noida (UPRERAPRJ960554).', 'Orion One32, Orion 132 Noida, Sector 132 Noida commercial, Grade A offices Noida Expressway, high street retail Noida, studio apartments Sector 132', 'Orion One32 — A Landmark Beyond Expectations', '10-acre luxury commercial ecosystem in Sector 132, Noida Expressway.', '/images/gallery/highlights8.jpg', 1, 1),
('page', 'office-spaces', 'Grade-A Office Spaces | Orion One32', 'Grade-A IT/ITeS Office Spaces at Orion One32, Sector 132 Noida', 'Explore LEED Gold-rated Grade-A commercial office suites along the Noida-Greater Noida Expressway.', 'Orion One32 office space, Sector 132 Noida IT park, Grade A office Noida Expressway', 'Grade-A Office Spaces — Orion One32', 'Modular corporate suites crafted for global IT/ITeS enterprises.', '/photo%20orion/photo/images.jpg', 1, 1),
('page', 'retail-shops', 'High-Street Retail Shops | Orion One32', 'European High-Street Retail Shops at Orion One32, Sector 132 Noida', 'Double-height lake-facing retail shops and open-air European shopping boulevards in Sector 132, Noida.', 'Orion One32 retail shops, high street retail Noida Expressway, commercial shops Sector 132', 'European High-Street Retail — Orion One32', 'Double-height storefronts overlooking a 12,000 sq. m. central courtyard.', '/images/gallery/highlights6.jpg', 1, 1),
('page', 'studio-apartments', 'Luxury Studio Suites | Orion One32', 'Executive Studio Suites at Orion One32, Sector 132 Noida', 'Serviced commercial studio suites with balconies in Noida Expressway CBD.', 'Orion One32 studio apartments, serviced suites Sector 132 Noida', 'Luxury Studio Suites — Orion One32', 'Walk-to-work serviced suites in Sector 132 Noida.', '/images/amenities/central-courtyard.jpg', 1, 1);
