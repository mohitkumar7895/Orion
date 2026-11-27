// Generates clearly labeled architectural placeholder SVGs for initial setup.
// Replace any asset via /admin/media or drop official photography into public/images/ and run `npm run media:import`.
import fs from "fs";
import path from "path";

interface AssetSpec {
  relPath: string;
  title: string;
  subtitle: string;
  tag: string;
  variant: "dark" | "navy" | "ivory" | "blueprint";
  width?: number;
  height?: number;
}

const assets: AssetSpec[] = [
  { relPath: "public/images/hero/hero-main.svg", title: "ORION ONE32", subtitle: "European High-Street & Grade-A IT/ITeS Landmark · Sector 132, Noida", tag: "HERO ARCHITECTURAL PLACEHOLDER", variant: "dark", width: 1920, height: 1080 },
  { relPath: "public/images/hero/hero-courtyard.svg", title: "THE GRAND COURTYARD", subtitle: "12,000 Sq. Mtr. Landscaped Promenade & Water Bodies", tag: "HERO SLIDE 02 PLACEHOLDER", variant: "navy", width: 1920, height: 1080 },
  { relPath: "public/images/hero/hero-night.svg", title: "NOCTURNAL ELEVATION", subtitle: "Illuminated Facade Along Noida-Greater Noida Expressway", tag: "HERO SLIDE 03 PLACEHOLDER", variant: "dark", width: 1920, height: 1080 },
  { relPath: "public/images/project/about-architecture.svg", title: "ARCHITECTURAL VISION", subtitle: "10-Acre Integrated Mixed-Use Commercial Ecosystem", tag: "PROJECT EDITORIAL PLACEHOLDER", variant: "navy", width: 1200, height: 1500 },
  { relPath: "public/images/project/architectural-experience.svg", title: "MONOLITHIC PRECISION", subtitle: "LEED Gold-Rated Design · Vaastu-Aligned Five Elements", tag: "ARCHITECTURAL SHOWCASE PLACEHOLDER", variant: "dark", width: 1920, height: 1080 },
  { relPath: "public/images/exterior/facade-elevation.svg", title: "EXTERIOR ELEVATION", subtitle: "Contemporary Glass & Stone Commercial Facade", tag: "EXTERIOR PLACEHOLDER", variant: "dark", width: 1400, height: 900 },
  { relPath: "public/images/exterior/night-view.svg", title: "EVENING PROMENADE", subtitle: "Architectural Facade Lighting & Waterfront Plaza", tag: "NIGHT VIEW PLACEHOLDER", variant: "navy", width: 1400, height: 900 },
  { relPath: "public/images/interior/double-height-lobby.svg", title: "GRAND ARRIVAL LOBBY", subtitle: "Double-Height Air-Cooled Corporate Reception", tag: "INTERIOR PLACEHOLDER", variant: "dark", width: 1400, height: 900 },
  { relPath: "public/images/office/grade-a-office.svg", title: "GRADE-A OFFICE SUITES", subtitle: "Column-Free Flexible Floor Plates · IT/ITeS Ready", tag: "OFFICE SPACE PLACEHOLDER", variant: "navy", width: 1400, height: 950 },
  { relPath: "public/images/office/coworking-hub.svg", title: "MANAGED COWORKING", subtitle: "Executive Collaborative Workspaces & Boardrooms", tag: "COWORKING PLACEHOLDER", variant: "dark", width: 1400, height: 950 },
  { relPath: "public/images/retail/high-street-retail.svg", title: "HIGH-STREET RETAIL", subtitle: "Double-Height Lake-Facing European Boulevard Shops", tag: "RETAIL PLACEHOLDER", variant: "navy", width: 1400, height: 950 },
  { relPath: "public/images/retail/food-court-dining.svg", title: "CULINARY PAVILION", subtitle: "Fine Dining Restaurants, Cafes & Multi-Cuisine Food Court", tag: "DINING PLACEHOLDER", variant: "dark", width: 1400, height: 950 },
  { relPath: "public/images/studio/luxury-studio-suite.svg", title: "LUXURY STUDIO SUITES", subtitle: "Fully Furnished Serviced Suites with Private Balconies", tag: "STUDIO SUITE PLACEHOLDER", variant: "navy", width: 1400, height: 950 },
  { relPath: "public/images/amenities/central-courtyard.svg", title: "LANDSCAPED COURTYARD", subtitle: "Open-Air Plazas, Reflection Pools & Pedestrian Boulevards", tag: "AMENITIES PLACEHOLDER", variant: "dark", width: 1400, height: 900 },
  { relPath: "public/images/amenities/business-lounge.svg", title: "EXECUTIVE LOUNGE", subtitle: "Private Meeting Suites & Hospitality Concierge", tag: "AMENITIES PLACEHOLDER", variant: "navy", width: 1400, height: 900 },
  { relPath: "public/images/gallery/gallery-01.svg", title: "EUROPEAN HIGH-STREET", subtitle: "Zero-Blind-Spot Wide Retail Boulevards", tag: "GALLERY PLACEHOLDER", variant: "dark", width: 1200, height: 900 },
  { relPath: "public/images/gallery/gallery-02.svg", title: "WATERFRONT PLAZA", subtitle: "Lake-Facing Retail & Al-Fresco Seating", tag: "GALLERY PLACEHOLDER", variant: "navy", width: 1200, height: 1500 },
  { relPath: "public/images/gallery/gallery-03.svg", title: "CORPORATE TOWER A", subtitle: "G+19 High-Rise IT/ITeS Workspace Tower", tag: "GALLERY PLACEHOLDER", variant: "dark", width: 1200, height: 900 },
  { relPath: "public/images/floor-plans/master-plan.svg", title: "MASTER SITE PLAN", subtitle: "10-Acre Integrated Layout · Plot A-9, Sector 132, Noida", tag: "MASTER PLAN BLUEPRINT PLACEHOLDER", variant: "blueprint", width: 1600, height: 1100 },
  { relPath: "public/images/floor-plans/office-floor-plan.svg", title: "TYPICAL OFFICE FLOOR PLAN", subtitle: "Grade-A IT/ITeS Tower · Flexible Modular Plates", tag: "FLOOR PLAN BLUEPRINT PLACEHOLDER", variant: "blueprint", width: 1600, height: 1100 },
  { relPath: "public/images/floor-plans/retail-floor-plan.svg", title: "GROUND & UPPER RETAIL PLAN", subtitle: "Double-Height High-Street & Lake-Facing Corridors", tag: "FLOOR PLAN BLUEPRINT PLACEHOLDER", variant: "blueprint", width: 1600, height: 1100 },
  { relPath: "public/images/floor-plans/studio-floor-plan.svg", title: "STUDIO SUITE FLOOR PLAN", subtitle: "Serviced Commercial Suites with Balcony & Pantry", tag: "FLOOR PLAN BLUEPRINT PLACEHOLDER", variant: "blueprint", width: 1600, height: 1100 },
  { relPath: "public/images/location/connectivity-map.svg", title: "SECTOR 132 CBD MAP", subtitle: "Noida-Greater Noida Expressway · Sector 137 Metro · Jewar Airport", tag: "LOCATION MAP PLACEHOLDER", variant: "blueprint", width: 1600, height: 1000 },
  { relPath: "public/images/construction/construction-phase-1.svg", title: "STRUCTURAL MILESTONE", subtitle: "Superstructure & Facade Engineering Progress", tag: "CONSTRUCTION UPDATE PLACEHOLDER", variant: "navy", width: 1400, height: 900 },
  { relPath: "public/images/construction/construction-phase-2.svg", title: "PLAZA & LANDSCAPING", subtitle: "Central Courtyard Hardscaping & MEP Integration", tag: "CONSTRUCTION UPDATE PLACEHOLDER", variant: "dark", width: 1400, height: 900 },
  { relPath: "public/images/brochure/brochure-cover.svg", title: "OFFICIAL DOSSIER", subtitle: "Orion One32 — Specifications, Plans & Project Overview", tag: "BROCHURE COVER PLACEHOLDER", variant: "dark", width: 1000, height: 1350 },
  { relPath: "public/images/placeholders/default-luxury.svg", title: "ORION ONE32", subtitle: "Official Project Media — Upload via Admin Media Library", tag: "PLACEHOLDER", variant: "dark", width: 1400, height: 900 },
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function renderSvg(spec: AssetSpec): string {
  const w = spec.width ?? 1400;
  const h = spec.height ?? 900;
  const bg =
    spec.variant === "navy"
      ? ["#0B1422", "#132338"]
      : spec.variant === "blueprint"
        ? ["#0A1525", "#0E2038"]
        : spec.variant === "ivory"
          ? ["#F7F4EE", "#EAE3D5"]
          : ["#080B10", "#111824"];

  const stroke = spec.variant === "ivory" ? "#9B7954" : "#C9A66B";
  const fg = spec.variant === "ivory" ? "#080B10" : "#F7F4EE";
  const muted = spec.variant === "ivory" ? "#5C5449" : "#A9A295";
  const cx = w / 2;
  const cy = h / 2;
  const boxW = Math.min(w - 140, 860);
  const tag = escapeXml(spec.tag);
  const title = escapeXml(spec.title);
  const subtitle = escapeXml(spec.subtitle);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg[0]}"/>
      <stop offset="100%" stop-color="${bg[1]}"/>
    </linearGradient>
    <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
      <path d="M 80 0 L 0 0 0 80" fill="none" stroke="${stroke}" stroke-opacity="0.08" stroke-width="1"/>
    </pattern>
    <radialGradient id="glow" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="${stroke}" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="${bg[0]}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <rect width="${w}" height="${h}" fill="url(#grid)"/>
  <rect width="${w}" height="${h}" fill="url(#glow)"/>
  <rect x="36" y="36" width="${w - 72}" height="${h - 72}" stroke="${stroke}" stroke-opacity="0.28" stroke-width="1"/>
  <rect x="48" y="48" width="${w - 96}" height="${h - 96}" stroke="${stroke}" stroke-opacity="0.14" stroke-width="1"/>
  <!-- Architectural elevation motif -->
  <g stroke="${stroke}" stroke-opacity="0.32" stroke-width="1.2">
    <line x1="${cx - 320}" y1="${cy + 150}" x2="${cx + 320}" y2="${cy + 150}"/>
    <rect x="${cx - 210}" y="${cy - 170}" width="110" height="320"/>
    <rect x="${cx - 75}" y="${cy - 220}" width="150" height="370"/>
    <rect x="${cx + 100}" y="${cy - 140}" width="110" height="290"/>
    <line x1="${cx - 75}" y1="${cy - 160}" x2="${cx + 75}" y2="${cy - 160}" stroke-opacity="0.2"/>
    <line x1="${cx - 75}" y1="${cy - 100}" x2="${cx + 75}" y2="${cy - 100}" stroke-opacity="0.2"/>
    <line x1="${cx - 75}" y1="${cy - 40}" x2="${cx + 75}" y2="${cy - 40}" stroke-opacity="0.2"/>
    <line x1="${cx - 75}" y1="${cy + 20}" x2="${cx + 75}" y2="${cy + 20}" stroke-opacity="0.2"/>
    <line x1="${cx - 75}" y1="${cy + 80}" x2="${cx + 75}" y2="${cy + 80}" stroke-opacity="0.2"/>
    <circle cx="${cx}" cy="${cy - 20}" r="260" stroke-opacity="0.12" stroke-dasharray="4 8"/>
  </g>
  <rect x="${cx - boxW / 2}" y="${cy - 86}" width="${boxW}" height="172" fill="${bg[0]}" fill-opacity="0.82" stroke="${stroke}" stroke-opacity="0.45"/>
  <text x="${cx}" y="${cy - 42}" text-anchor="middle" fill="${stroke}" font-family="system-ui, -apple-system, sans-serif" font-size="13" letter-spacing="4" font-weight="600">${tag}</text>
  <text x="${cx}" y="${cy + 12}" text-anchor="middle" fill="${fg}" font-family="Georgia, 'Times New Roman', serif" font-size="36" letter-spacing="3.5">${title}</text>
  <text x="${cx}" y="${cy + 52}" text-anchor="middle" fill="${muted}" font-family="system-ui, -apple-system, sans-serif" font-size="15" letter-spacing="1">${subtitle}</text>
  <text x="${cx}" y="${h - 68}" text-anchor="middle" fill="${stroke}" fill-opacity="0.65" font-family="system-ui, -apple-system, sans-serif" font-size="12" letter-spacing="2.5">TEMPORARY ARCHITECTURAL PLACEHOLDER · REPLACE WITH OFFICIAL MEDIA IN /ADMIN/MEDIA</text>
</svg>
`;
}

for (const spec of assets) {
  const full = path.join(process.cwd(), spec.relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, renderSvg(spec), "utf8");
}

console.log(`Generated ${assets.length} architectural placeholder SVGs.`);
