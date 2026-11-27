# ORION ONE32 — VIP Luxury Commercial Real Estate Master Website & Dynamic CMS

A production-grade, full-stack luxury commercial real estate platform built for **Orion One32, Sector 132, Noida Expressway** (`UPRERAPRJ960554`).

---

## Architecture & Technology Stack

| Layer | Implementation |
|---|---|
| **Frontend** | Next.js 15 App Router, React 19, TypeScript TSX |
| **Styling & UI** | Tailwind CSS v4, Bespoke Midnight-Gold-Ivory Design System, Lucide Icons |
| **Animations** | GSAP + ScrollTrigger, Lenis Smooth Scrolling, Subtle Three.js Architectural Canvas |
| **Backend** | Next.js API Routes (App Router Route Handlers) |
| **Database** | MySQL 8.0+ (`orion`) via `mysql2/promise` Connection Pool (Parameterized SQL — **No Prisma**) |
| **Authentication** | Bcrypt Password Hashing, HTTP-Only Session Cookies (`admin_sessions`), RBAC Permissions & Audit Logging |
| **Forms & Validation** | React Hook Form + Zod + HTML5 `:user-invalid` Constraints + Honeypot + Rate Limiting |
| **Email System** | Nodemailer SMTP with Editable DB Templates (`email_templates`) & Real Delivery Logging (`email_logs`) |
| **Admin CMS** | Fully Dynamic Custom CMS (`/admin`) with Drag-and-Drop Page Builder, Lead CRM, Media Library & 25+ Modules |
| **Technical SEO** | Server-Side `generateMetadata`, Dynamic `sitemap.xml`, `robots.txt`, JSON-LD (`Organization`, `RealEstateListing`, `FAQPage`, `Article`) |

---

## Project Folder Structure

```text
orion/
├── app/
│   ├── (website)/               # All 25 public pages + dynamic [slug], properties/[slug], blogs/[slug]
│   ├── admin/                   # Complete Dynamic CMS (/admin, /admin/pages, /admin/leads, /admin/media, ...)
│   ├── api/                     # Auth, Public Lead APIs, Full Admin CRUD APIs
│   ├── layout.tsx               # Cormorant Garamond, Cinzel, Manrope Google Fonts
│   ├── sitemap.ts               # Dynamic XML sitemap
│   └── robots.ts                # Robots policy
├── components/
│   ├── animations/              # LenisGSAPProvider, LuxuryPreloader, AnimatedHeading, ImageReveal, AnimatedCounter, ArchitecturalCanvas
│   ├── website/                 # LuxuryNavbar, LuxuryHero, PropertyCard, PropertyShowcase, FloorPlanViewer, GalleryLightbox, FaqAccordion, LuxuryFooter, FloatingContactBar
│   ├── sections/                # SectionRenderer (database-driven CMS section engine)
│   ├── forms/                   # EnquiryModal, SiteVisitForm
│   ├── admin/                   # AdminShell, DashboardClient, MediaPicker, ConfirmDialog
│   └── shared/                  # NativeModalDialog (<dialog>), DynamicIcon
├── lib/
│   ├── db/                      # mysql2/promise pool, transactions, SSR fallback dataset
│   ├── auth/                    # Session & RBAC engine, rate limiter, audit logger
│   ├── repositories/            # Content & property SQL repositories
│   ├── services/                # SMTP Email service, persistent Storage service, Admin Resource Registry
│   ├── seo/                     # Dynamic metadata & Schema.org JSON-LD builders
│   ├── validations/             # Zod schemas
│   ├── context/                 # EnquiryModal React context
│   ├── types/                   # Shared TypeScript interfaces
│   └── utils/                   # Sanitization, CSV escaping, slugify, formatting
├── database/
│   ├── orion.sql                # Combined full schema + seed SQL
│   ├── migrations/              # 001_initial_schema.sql (50+ normalized tables)
│   └── seeds/                   # 001_initial_seed.sql (verified Sector 132 Noida project data)
├── scripts/
│   ├── setup-db.ts              # Initializes `orion` DB & runs schema + seed
│   ├── create-admin.ts          # Secure bcrypt Super Admin creator
│   ├── import-media.ts          # Scans public/images, videos, documents into media_library
│   └── generate-placeholders.ts # Generates labeled architectural placeholder SVGs
├── public/
│   ├── images/                  # Organized subfolders (hero, logo, project, exterior, interior, office, retail, studio, amenities, gallery, floor-plans, location, construction, brochure, placeholders)
│   ├── videos/
│   ├── documents/
│   ├── fonts/
│   └── uploads/                 # Persistent CMS upload storage
└── tests/                       # Vitest automated verification suite
```

---

## Installation & Setup Guide

### 1. Prerequisites
- **Node.js** 20+ (tested on v24.19.0)
- **MySQL 8.0+** (or MariaDB 10.6+ / XAMPP MySQL)

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env.local` and configure your database, session secret, and optional SMTP credentials:
```bash
cp .env.example .env.local
```
Set a strong 64-character random string for `SESSION_SECRET` and configure `DB_HOST`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME=orion`.

### 4. Initialize MySQL Database (`orion`)
Either run the automated setup script:
```bash
npm run db:setup
```
Or import `database/orion.sql` directly via MySQL CLI / phpMyAdmin:
```bash
mysql -u root -p < database/orion.sql
```

### 5. Create Initial Super Admin Account
```bash
npm run db:create-admin
```
*(Uses `ADMIN_INIT_NAME`, `ADMIN_INIT_EMAIL`, `ADMIN_INIT_PASSWORD` from `.env.local`, or pass `--interactive` to enter credentials interactively.)*

### 6. Register Project Media into CMS
Whenever you drop official project photographs, floor plans, or PDF brochures into `public/images/*`, `public/videos/*`, or `public/documents/*`, run:
```bash
npm run media:import
```
Afterward, you can select or replace any image directly from `/admin/media` without editing source code.

### 7. Run Locally
```bash
npm run dev
```
- **Public Website:** `http://localhost:3000`
- **Admin CMS Login:** `http://localhost:3000/admin/login`
- **Health Check:** `http://localhost:3000/api/health`

---

## Production Deployment Instructions

1. Provision a persistent MySQL 8.0+ database named `orion` and import `database/orion.sql`.
2. Mount persistent disk storage at `public/uploads` (or configure an S3-compatible bucket in `.env.local`).
3. Set `NODE_ENV=production`, `COOKIE_SECURE=true`, `NEXT_PUBLIC_SITE_URL=https://your-domain.com`, a cryptographically random `SESSION_SECRET`, and real SMTP credentials (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `ADMIN_NOTIFICATION_EMAIL`).
4. Build and start:
   ```bash
   npm run build
   npm run start
   ```
5. Place behind Nginx/Cloudflare with HTTPS/TLS enabled and run `npm run db:create-admin` once.

---

## Legal & Project Information Notice

- **Project:** Orion One32, Plot No. A-9, Sector 132, Noida, UP – 201304
- **UP RERA Reference:** `UPRERAPRJ960554` (independently verifiable at https://www.up-rera.in/projects)
- All contact numbers, developer/channel-partner disclosures, pricing labels, and legal disclaimers are editable from `/admin/content/website_settings`.
- All initial visual graphics in `public/images/` are clearly labeled as temporary architectural placeholders until replaced with verified official project photography via `/admin/media`.
