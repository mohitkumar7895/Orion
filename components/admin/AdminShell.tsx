"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  HardHat,
  Image as ImageIcon,
  LayoutDashboard,
  Layers,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Palette,
  Settings,
  Shield,
  Sliders,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import type { AdminUserSession } from "@/lib/types";
import { cn } from "@/lib/utils";

const NAV_GROUPS = [
  {
    title: "Executive",
    items: [
      { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
      { label: "Lead & Enquiry CRM", href: "/admin/leads", icon: Users },
    ],
  },
  {
    title: "Website & Spaces",
    items: [
      { label: "Page Builder", href: "/admin/pages", icon: Layers },
      { label: "Hero Banners", href: "/admin/hero-banners", icon: Sparkles },
      { label: "Properties", href: "/admin/properties", icon: Building2 },
      { label: "Property Categories", href: "/admin/content/property_categories", icon: FolderKanban },
      { label: "Media Library", href: "/admin/media", icon: ImageIcon },
    ],
  },
  {
    title: "Project Content",
    items: [
      { label: "Project Highlights", href: "/admin/content/project_highlights", icon: Sparkles },
      { label: "Amenities", href: "/admin/content/amenities", icon: Building2 },
      { label: "Gallery Images", href: "/admin/content/gallery_images", icon: ImageIcon },
      { label: "Gallery Categories", href: "/admin/content/gallery_categories", icon: FolderKanban },
      { label: "Master Plans", href: "/admin/content/master_plans", icon: Layers },
      { label: "Floor Plans", href: "/admin/content/floor_plans", icon: Layers },
      { label: "Payment Plans", href: "/admin/content/payment_plans", icon: FileText },
      { label: "Brochures & Dossiers", href: "/admin/content/brochures", icon: FileText },
      { label: "Construction Updates", href: "/admin/content/construction_updates", icon: HardHat },
      { label: "Location Landmarks", href: "/admin/content/location_landmarks", icon: MapPin },
      { label: "Blogs & News", href: "/admin/content/blogs", icon: FileText },
      { label: "FAQs", href: "/admin/content/faqs", icon: FileText },
      { label: "Testimonials", href: "/admin/content/testimonials", icon: Users },
    ],
  },
  {
    title: "SEO, Branding & System",
    items: [
      { label: "SEO Metadata", href: "/admin/content/seo_metadata", icon: Globe },
      { label: "SEO Redirects", href: "/admin/content/seo_redirects", icon: Globe },
      { label: "Navigation Menus", href: "/admin/content/navigation_items", icon: Sliders },
      { label: "Popup Manager", href: "/admin/content/popup_settings", icon: Sparkles },
      { label: "Email Templates", href: "/admin/content/email_templates", icon: Mail },
      { label: "Email Logs", href: "/admin/content/email_logs", icon: Mail },
      { label: "Theme Settings", href: "/admin/content/theme_settings", icon: Palette },
      { label: "Animation Settings", href: "/admin/content/animation_settings", icon: Sparkles },
      { label: "Website & Legal Settings", href: "/admin/content/website_settings", icon: Settings },
      { label: "Social Links", href: "/admin/content/social_links", icon: Globe },
      { label: "Admin Users", href: "/admin/content/admin_users", icon: Shield },
      { label: "Audit Logs", href: "/admin/content/audit_logs", icon: Shield },
    ],
  },
];

export function AdminShell({
  user,
  children,
}: {
  user: AdminUserSession;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen bg-[#F4F6F9] text-[#16202C]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#0F243E]/60 lg:hidden"
        />
      )}

      {/* Sidebar — Royal Corporate Navy */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/10 bg-[#0F243E] text-white transition-transform duration-300 lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <p className="font-monument text-lg tracking-[0.26em] text-white">
              ORION <span className="text-[#D9B675]">CMS</span>
            </p>
            <p className="text-[10px] uppercase tracking-[0.24em] text-white/60">
              Orion One32 · Sector 132
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="text-[#D9B675] lg:hidden cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-5" aria-label="Admin Navigation">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D9B675]/85">
                {group.title}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2 text-xs font-medium transition",
                          active
                            ? "border-l-2 border-[#D9B675] bg-white/12 text-white"
                            : "text-white/75 hover:bg-white/8 hover:text-white"
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 px-2">
            <p className="truncate text-xs font-semibold text-white">{user.full_name}</p>
            <p className="truncate text-[11px] text-white/60">{user.email}</p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex flex-1 items-center justify-center gap-1.5 border border-white/20 py-2 text-[11px] uppercase tracking-wider text-white hover:bg-white/10"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex flex-1 items-center justify-center gap-1.5 border border-rose-400/40 py-2 text-[11px] uppercase tracking-wider text-rose-200 hover:bg-rose-500/20 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column — Clean Light Executive Canvas */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-5 py-3.5 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="border border-slate-300 p-2 text-[#0F243E] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              Orion One32 Management Console
            </span>
          </div>
          <span className="border border-[#B88E4A]/40 bg-[#F8F6F2] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8E6A34]">
            Admin
          </span>
        </header>

        <main className="flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
