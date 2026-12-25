"use client";

import Link from "next/link";
import {
  ArrowRight,
  Eye,
  FileText,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  Settings,
  Sparkles,
} from "lucide-react";
import { AdminPremiumHeader } from "@/components/admin/AdminPremiumHeader";
import { Panel } from "@/components/admin/showcase/ShowcaseViews";
import { HUB_ELEVATED_INSET_CLASS, HUB_ICON_WELL_CLASS } from "@/lib/surfaces";
import type {
  BlogPost,
  CmsPage,
  LeadSubmission,
  MediaItem,
  PageSection,
  SiteSettings,
} from "@/lib/types";
import { cn } from "@/lib/utils";

type OverviewProps = {
  settings: SiteSettings;
  pages: CmsPage[];
  posts: BlogPost[];
  sections: PageSection[];
  media: MediaItem[];
  leads: LeadSubmission[];
  adminEmail: string;
};

export function ShowcaseOverview({
  settings,
  pages,
  media,
}: OverviewProps) {
  const publishedPages = pages.filter((p) => p.status === "published").length;
  const sortedPages = [...pages].sort((a, b) => a.navOrder - b.navOrder);

  const areas = [
    {
      href: "/admin/landing",
      label: "Landing",
      icon: Sparkles,
      detail: "Homepage hero, features, and contact block",
    },
    {
      href: "/admin/pages",
      label: "Pages",
      icon: FileText,
      detail: `${pages.length} pages · ${publishedPages} published`,
    },
    {
      href: "/admin/seo",
      label: "SEO",
      icon: Globe,
      detail: "Rank Math scores, Google previews & checklists",
    },
    {
      href: "/admin/media",
      label: "Media Library",
      icon: ImageIcon,
      detail: `${media.length} images & files used on the site`,
    },
    {
      href: "/admin/settings",
      label: "Settings & Branding",
      icon: Settings,
      detail: "Logo, brand colors, contact & social links",
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={LayoutDashboard}
        title={settings.siteName}
        eyebrow="Workspace overview"
        badgeLabel="View only"
        stats={[
          { label: "pages", value: pages.length },
          { label: "published", value: publishedPages, tone: "live" },
          { label: "media", value: media.length },
        ]}
      />

      <Panel
        title="Quick access"
        description="Inspect your website pages, SEO scores, media, and brand settings."
        icon={LayoutDashboard}
      >
        <div className="grid gap-3.5 sm:grid-cols-2">
          {areas.map((area) => {
            const Icon = area.icon;
            return (
              <Link
                key={area.href}
                href={area.href}
                className={cn(
                  HUB_ELEVATED_INSET_CLASS,
                  "group flex items-center gap-4 rounded-2xl border border-white/[0.08] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45"
                )}
              >
                <span
                  className={cn(
                    HUB_ICON_WELL_CLASS,
                    "flex size-11 shrink-0 items-center justify-center rounded-xl text-white/80 transition-colors group-hover:text-primary"
                  )}
                >
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white transition-colors group-hover:text-primary">
                      {area.label}
                    </span>
                    <ArrowRight className="size-4 text-white/35 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                  </span>
                  <span className="mt-1 block text-xs text-white/50">
                    {area.detail}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </Panel>

      <Panel
        title="Website pages"
        description="Click any page to open its live preview and Rank Math SEO report."
        icon={FileText}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sortedPages.map((page) => {
            const path = page.slug === "home" ? "/" : `/${page.slug}`;
            return (
              <Link
                key={page.id}
                href={`/admin/pages/${page.id}`}
                className={cn(
                  HUB_ELEVATED_INSET_CLASS,
                  "group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45"
                )}
              >
                <div className="relative h-36 w-full overflow-hidden bg-[#141414]">
                  {page.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={page.coverImage}
                      alt={page.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#161616]">
                      <FileText className="size-7 text-white/15" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-black/25" />
                  <span className="absolute bottom-2.5 left-2.5 rounded-md bg-[#141414] px-2 py-0.5 font-mono text-[11px] text-white/80">
                    {path}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-white transition-colors group-hover:text-primary">
                      {page.title}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-white/45">
                      {page.excerpt || "Live page preview"}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold text-black">
                    <Eye className="size-3" />
                    View
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
