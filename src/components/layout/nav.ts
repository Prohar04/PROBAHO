import { Boxes, Factory, FileBarChart, FlaskConical, HelpCircle, LayoutDashboard, Settings, TrendingUp, Upload, type LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon };

export const NAV: { title: string; items: NavItem[] }[] = [
  {
    title: "Main",
    items: [
      { href: "/overview", label: "Operations Overview", icon: LayoutDashboard },
      { href: "/demand", label: "Demand Intelligence", icon: TrendingUp },
      { href: "/inventory", label: "Inventory Intelligence", icon: Boxes },
      { href: "/production", label: "Production Intelligence", icon: Factory },
      { href: "/scenarios", label: "Scenario Simulator", icon: FlaskConical },
      { href: "/reports", label: "Reports & Analytics", icon: FileBarChart },
    ],
  },
  {
    title: "Workspace",
    items: [
      { href: "/data-import", label: "Data Import", icon: Upload },
      { href: "/settings", label: "Settings", icon: Settings },
      { href: "/help", label: "Help & Documentation", icon: HelpCircle },
    ],
  },
];

export type SearchEntry = { href: string; label: string; kind: string; keywords: string };
