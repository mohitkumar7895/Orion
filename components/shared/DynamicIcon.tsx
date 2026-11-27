"use client";

import React from "react";
import {
  Accessibility,
  Armchair,
  ArrowUpDown,
  Award,
  BedDouble,
  Briefcase,
  Building2,
  Car,
  Clock,
  Compass,
  Cpu,
  Flame,
  Footprints,
  Hospital,
  Landmark,
  MapPin,
  Maximize2,
  Plane,
  School,
  ShieldCheck,
  Sparkles,
  Store,
  Sun,
  Train,
  Trees,
  Users,
  UtensilsCrossed,
  Waves,
  Wifi,
  Wrench,
  Zap,
  type LucideProps,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  Accessibility,
  Armchair,
  ArrowUpDown,
  Award,
  BedDouble,
  Briefcase,
  Building2,
  Car,
  Clock,
  Compass,
  Cpu,
  Flame,
  Footprints,
  Hospital,
  Landmark,
  MapPin,
  Maximize2,
  Plane,
  School,
  ShieldCheck,
  Sparkles,
  Store,
  Sun,
  Train,
  Trees,
  Users,
  UtensilsCrossed,
  Waves,
  Wifi,
  Wrench,
  Zap,
};

export function DynamicIcon({
  name,
  className = "h-5 w-5",
}: {
  name?: string | null;
  className?: string;
}) {
  const Icon = (name && ICON_MAP[name]) || Building2;
  return <Icon className={className} aria-hidden="true" />;
}
