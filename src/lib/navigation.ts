import { createElement } from "react";
import {
  Activity,
  FlaskConical,
  Globe,
  Kanban,
  LayoutGrid,
  Radar,
  Sparkles,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { NavItem } from "@/components/ui-custom/AnimatedNavList";

export type AppRoute = {
  id: string;
  href: string;
  label: string;
  layer?: string;
  icon: LucideIcon;
};

export const APP_ROUTES: AppRoute[] = [
  { id: "dashboard", href: "/dashboard", label: "Command Dashboard", icon: LayoutGrid },
  { id: "alerts", href: "/alerts", label: "Alert Triage", icon: Kanban },
  { id: "siem", href: "/siem", label: "SIEM Ingestion", icon: Activity },
  { id: "detection", href: "/detection", label: "Threat Detection", layer: "IDS layer", icon: Radar },
  { id: "zyron", href: "/zyron", label: "Zyron AI Risk", icon: Sparkles },
  { id: "cyber-range", href: "/cyber-range", label: "Cyber Range", layer: "Validation layer", icon: FlaskConical },
  { id: "response-log", href: "/response-log", label: "Response Log", layer: "Orchestration layer", icon: Zap },
  { id: "intel", href: "/intel", label: "Global Threat Map", layer: "OSINT layer", icon: Globe },
];

export const NAV_ITEMS: NavItem[] = APP_ROUTES.map((r) => ({
  id: r.id,
  href: r.href,
  label: r.label,
  icon: createElement(r.icon, { className: "size-4" }),
}));
