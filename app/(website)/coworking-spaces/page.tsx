import React from "react";
import { PropertyCategoryPageView } from "@/components/website/PropertyCategoryPageView";
import { buildDynamicMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    entityType: "page",
    entityKey: "coworking-spaces",
    fallbackTitle: "Managed Coworking Spaces | Orion One32, Sector 132 Noida",
    fallbackDescription:
      "Flexible executive coworking suites, private cabins, and conference lounges in Sector 132 CBD at Orion One32, Noida.",
    path: "/coworking-spaces",
  });
}

export default async function CoworkingSpacesPage() {
  return (
    <PropertyCategoryPageView
      categorySlug="coworking-spaces"
      eyebrow="AGILE ENTERPRISE WORKSPACES"
      title="Coworking Spaces"
      subtitle="Plug-and-play managed workspaces, acoustic boardrooms, and collaborative business lounges in Sector 132 CBD."
      heroImage="/images/project/architectural-experience.jpg"
      editorialHeading="Immediate Prestige for High-Growth Teams"
      editorialBody="Designed for agile enterprise pods, technology innovators, and advisory teams seeking turnkey corporate infrastructure without protracted fit-out timelines. Enjoy enterprise fiber redundancy, executive meeting rooms, and direct access to Orion One32's dining and retail promenade."
      highlights={[
        { title: "Turnkey Private Cabins", desc: "Ergonomic managed suites tailored for growing teams of 6 to 100+ seats." },
        { title: "Acoustic Boardrooms", desc: "AV-equipped conference rooms and client presentation lounges." },
        { title: "24x7 Enterprise Uptime", desc: "Dual-ISP fiber pathways, 100% backup power, and IBMS climate control." },
        { title: "Lifestyle Integration", desc: "Immediate access to specialty coffee houses, dining pavilions, and landscaped plazas." },
      ]}
    />
  );
}
