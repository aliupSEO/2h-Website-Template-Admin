import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Layers,
  Lock,
  Mail,
  Palette,
  Rocket,
  Sparkles,
  TrendingUp,
  Wrench,
  type LucideIcon,
} from "lucide-react";

/**
 * Read-only inventory used by the admin showcase.
 * Describes what the public site renders and where each block gets its content.
 * Keep this in sync when homepage code changes.
 */

export type IconEntry = {
  name: string;
  icon: LucideIcon;
  usage: string;
};

export const SITE_ICONS: IconEntry[] = [
  { name: "Palette", icon: Palette, usage: "Services card 1 (by position)" },
  { name: "Code2", icon: Code2, usage: "Services card 2 (by position)" },
  { name: "TrendingUp", icon: TrendingUp, usage: "Services card 3 (by position)" },
  { name: "Layers", icon: Layers, usage: "Services card 4 (by position)" },
  { name: "Sparkles", icon: Sparkles, usage: "Landing badge and highlights" },
  { name: "ArrowRight", icon: ArrowRight, usage: "Button and text link arrows" },
  { name: "ArrowUpRight", icon: ArrowUpRight, usage: "Case-study and external link arrows" },
  { name: "Mail", icon: Mail, usage: "Contact email" },
  { name: "Rocket", icon: Rocket, usage: "Contact section highlight" },
  { name: "CheckCircle2", icon: CheckCircle2, usage: "Contact checklist items" },
  { name: "Lock", icon: Lock, usage: "Secure / private label" },
  { name: "Wrench", icon: Wrench, usage: "Feature highlight block" },
];

/** Services icon cycle used by the homepage (index % 4): Palette, Code2, TrendingUp, Layers. */
export const SERVICE_ICON_CYCLE: IconEntry[] = SITE_ICONS.slice(0, 4);

export type BlockSource = "CMS" | "CMS + code fallback" | "Code";

export type HomepageBlock = {
  name: string;
  source: BlockSource;
  content: string;
};

export const HOMEPAGE_BLOCKS: HomepageBlock[] = [
  {
    name: "Header navigation",
    source: "CMS",
    content: "Navigation: header links and header CTA",
  },
  {
    name: "Hero",
    source: "CMS",
    content: "Pages (home) title and subtitle; Landing: status, badge, headline, subheadline, CTAs",
  },
  {
    name: "Hero image slider",
    source: "CMS + code fallback",
    content: "Landing hero image; studio photos are fixed in code",
  },
  {
    name: "Stats strip",
    source: "CMS + code fallback",
    content: "Sections sec-stat-1 to sec-stat-4 (value in title, label in subtitle)",
  },
  {
    name: "Client logos",
    source: "CMS + code fallback",
    content: "Sections sec-clients (comma-separated list in body)",
  },
  {
    name: "Services",
    source: "CMS + code fallback",
    content: "Landing features (title, description); service images and icons are fixed in code",
  },
  {
    name: "Case studies",
    source: "CMS + code fallback",
    content: "Sections sec-work-1 to sec-work-3 (gallery type)",
  },
  {
    name: "Process",
    source: "CMS + code fallback",
    content: "Sections sec-process-1 to sec-process-3 (text-image type)",
  },
  {
    name: "Testimonials",
    source: "CMS + code fallback",
    content: "Sections sec-testimonial-1 to sec-testimonial-3 (custom type)",
  },
  {
    name: "Studio gallery",
    source: "Code",
    content: "Photo list defined in homepage code",
  },
  {
    name: "Blog insights",
    source: "CMS",
    content: "Blog Posts",
  },
  {
    name: "Contact",
    source: "CMS",
    content: "Landing: contact title, subtitle, email; submissions land in Leads Inbox",
  },
  {
    name: "Footer",
    source: "CMS",
    content: "Settings: footer text and social links; Navigation: footer links",
  },
];
