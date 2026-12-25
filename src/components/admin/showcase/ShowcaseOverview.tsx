"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowUpRight,
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Mail,
  Newspaper,
  Palette,
} from "lucide-react";
import { AdminPremiumHeader } from "@/components/admin/AdminPremiumHeader";
import { getPageSeoText, getSeoReport } from "@/lib/seo-score";
import {
  HUB_CARD_WASH_TOP,
  HUB_ELEVATED_CARD_CLASS,
  HUB_ELEVATED_INSET_CLASS,
  HUB_ICON_WELL_CLASS,
} from "@/lib/surfaces";
import type {
  BlogPost,
  CmsPage,
  LandingConfig,
  LeadSubmission,
  MediaItem,
  PageSection,
  SiteSettings,
} from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

type OverviewProps = {
  settings: SiteSettings;
  pages: CmsPage[];
  posts: BlogPost[];
  sections: PageSection[];
  media: MediaItem[];
  leads: LeadSubmission[];
  landing?: LandingConfig;
  adminEmail: string;
};

const RING = 2 * Math.PI * 16;

function ScoreRing({ score, color }: { score: number; color: string }) {
  return (
    <div
      className="relative flex size-[4.75rem] shrink-0 items-center justify-center rounded-full"
      style={{ background: `radial-gradient(circle, ${color}22 0%, transparent 70%)` }}
    >
      <svg aria-hidden className="size-full -rotate-90" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="16" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2.6" />
        <circle
          cx="20"
          cy="20"
          r="16"
          fill="none"
          stroke={color}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeDasharray={RING}
          strokeDashoffset={RING * (1 - score / 100)}
          style={{ filter: `drop-shadow(0 0 6px ${color}55)` }}
        />
      </svg>
      <span className="absolute flex items-baseline leading-none">
        <span className="text-xl font-bold tracking-tight text-white">{score}</span>
      </span>
    </div>
  );
}

function EmptyHint({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <div className="flex h-full min-h-[88px] flex-col items-center justify-center rounded-xl bg-white/[0.03] px-3 text-center">
      <Icon className="size-4 text-white/25" />
      <p className="mt-2 text-[11px] text-white/40">{text}</p>
    </div>
  );
}

export function ShowcaseOverview({
  settings,
  pages = [],
  posts = [],
  sections = [],
  media = [],
  leads = [],
  landing,
}: OverviewProps) {
  const publishedPages = pages.filter((p) => p.status === "published").length;
  const liveHeadline = landing?.headline || settings.siteName;
  const liveSubheadline = landing?.subheadline || settings.tagline;
  const home = pages.find((p) => p.slug === "home");
  const publishedPosts = [...posts]
    .filter((p) => p.status === "published")
    .sort((a, b) => (b.publishedAt || b.createdAt).localeCompare(a.publishedAt || a.createdAt));
  const newLeads = leads.filter((l) => l.status === "new");
  const latestLeads = [...leads].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3);
  const latestMedia = [...media]
    .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
    .slice(0, 4);

  const seoRows = pages.map((page) =>
    getSeoReport({
      pageTitle: page.title,
      seoTitle: page.seoTitle,
      seoDescription: page.seoDescription,
      focusKeyword: page.focusKeyword ?? "",
      content: getPageSeoText(page, sections, landing),
    })
  );
  const averageSeo = seoRows.length
    ? Math.round(seoRows.reduce((sum, r) => r.score + sum, 0) / seoRows.length)
    : 0;
  const seoColor = averageSeo >= 80 ? "#c6f532" : averageSeo >= 50 ? "#f59e0b" : "#ef4444";
  const seoLabel = averageSeo >= 80 ? "Great" : averageSeo >= 50 ? "Good" : "Needs work";
  const failedChecks = seoRows.flatMap((r) => r.checks.filter((c) => !c.passed));
  const issueCounts = new Map<string, number>();
  for (const check of failedChecks) {
    issueCounts.set(check.label, (issueCounts.get(check.label) ?? 0) + 1);
  }
  const topIssues = [...issueCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);

  const brandSwatches = [
    { label: "Accent", color: settings.accentColor },
    { label: "Secondary", color: settings.secondaryColor },
    { label: "Background", color: settings.backgroundColor },
    { label: "Text", color: settings.textColor },
  ].filter((s) => Boolean(s.color)) as { label: string; color: string }[];

  return (
    <div className="space-y-5">
      <AdminPremiumHeader
        icon={LayoutDashboard}
        title={settings.siteName}
        eyebrow={settings.tagline || "Workspace overview"}
        badgeLabel={settings.maintenanceMode ? "Maintenance" : "Live"}
        stats={[
          { label: "pages", value: pages.length },
          { label: "published", value: publishedPages, tone: "live" },
          { label: "posts", value: posts.length },
          { label: "messages", value: leads.length },
        ]}
        actions={
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-semibold text-black shadow-[0_10px_24px_-12px_rgba(198,245,50,0.7)] transition-transform hover:-translate-y-0.5"
          >
            View site
            <ExternalLink className="size-3.5" />
          </a>
        }
      />

      <div className="grid gap-5 lg:grid-cols-12 lg:items-stretch">
        <article
          className={cn(
            HUB_ELEVATED_CARD_CLASS,
            "relative h-[400px] overflow-hidden rounded-[1.5rem] lg:col-span-8 lg:h-auto lg:min-h-[400px]"
          )}
        >
          <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0e0e0e]">
            <iframe
              src="/"
              title="Live homepage"
              tabIndex={-1}
              className="h-[300%] w-[300%] origin-top-left scale-[0.3334] border-0 bg-white"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/25" />
          </div>
          <span className="absolute top-4 left-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 text-[10px] font-bold tracking-wider text-black uppercase shadow-md">
            <span className="size-1.5 rounded-full bg-black" />
            Live site
          </span>
          <div className="absolute inset-x-3 bottom-3 z-10 flex items-center justify-between gap-3 rounded-2xl border border-white/[0.12] bg-[#141414]/90 p-3.5 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.9)] backdrop-blur-md">
            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold text-white">{liveHeadline}</h2>
              <p className="mt-0.5 line-clamp-1 text-[11px] text-white/50">{liveSubheadline}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {home ? (
                <Link
                  href={`/admin/pages/${home.id}`}
                  className="inline-flex items-center rounded-full bg-white/[0.08] px-3 py-1.5 text-[11px] font-semibold text-white/85 outline outline-1 outline-white/[0.08] transition-colors hover:bg-white/[0.12]"
                >
                  Inspect
                </Link>
              ) : null}
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-[11px] font-semibold text-black"
              >
                Open
                <ExternalLink className="size-3" />
              </a>
            </div>
          </div>
        </article>

        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1 lg:grid-rows-2">
          <section
            className={cn(
              HUB_ELEVATED_CARD_CLASS,
              "relative flex min-h-0 flex-col overflow-hidden rounded-[1.5rem] p-5"
            )}
          >
            <div className={HUB_CARD_WASH_TOP} />
            <div className="relative flex items-center gap-4">
              <ScoreRing score={averageSeo} color={seoColor} />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold tracking-[0.16em] text-white/40 uppercase">
                  SEO health
                </p>
                <p className="mt-1 text-base font-semibold text-white">{seoLabel}</p>
                <p className="mt-0.5 text-xs text-white/50">
                  {failedChecks.length === 0
                    ? "All checks passed"
                    : `${failedChecks.length} issue${failedChecks.length === 1 ? "" : "s"} to fix`}
                </p>
              </div>
              <Link
                href="/admin/seo"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/[0.05] text-white/50 transition-colors hover:bg-primary hover:text-black"
                aria-label="Open SEO"
              >
                <ArrowUpRight className="size-4" />
              </Link>
            </div>
            <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
              <span
                className="block h-full rounded-full"
                style={{ width: `${averageSeo}%`, backgroundColor: seoColor }}
              />
            </div>
            <ul className="relative mt-3 min-h-0 flex-1 space-y-1.5 overflow-auto">
              {topIssues.length ? (
                topIssues.map(([label, count]) => (
                  <li
                    key={label}
                    className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.04] px-3 py-2 text-[11px]"
                  >
                    <span className="truncate text-white/70">{label}</span>
                    <span className="shrink-0 rounded-full bg-white/[0.06] px-1.5 py-0.5 font-semibold text-white/50 tabular-nums">
                      {count}
                    </span>
                  </li>
                ))
              ) : (
                <li className="rounded-xl bg-white/[0.04] px-3 py-2 text-[11px] text-white/50">
                  No SEO issues right now.
                </li>
              )}
            </ul>
          </section>

          <section
            className={cn(
              HUB_ELEVATED_CARD_CLASS,
              "relative flex min-h-0 flex-col overflow-hidden rounded-[1.5rem] p-5"
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-[10px] font-bold tracking-[0.16em] text-white/40 uppercase">
                  <Palette className="size-3.5 text-primary" />
                  Brand
                </p>
                <p className="mt-3 truncate text-sm font-semibold text-white">{settings.siteName}</p>
                <p className="mt-0.5 truncate text-xs text-white/50">{settings.contactEmail}</p>
              </div>
              <span
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold",
                  settings.maintenanceMode
                    ? "bg-white/[0.08] text-white/60"
                    : "bg-primary text-black"
                )}
              >
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    settings.maintenanceMode ? "bg-white/50" : "bg-black"
                  )}
                />
                {settings.maintenanceMode ? "Off" : "Live"}
              </span>
            </div>
            <div className="mt-auto flex items-center justify-between gap-3 pt-5">
              <div className="flex items-center -space-x-1">
                {brandSwatches.map((swatch) => (
                  <span
                    key={swatch.label}
                    title={`${swatch.label} ${swatch.color}`}
                    className="size-7 rounded-full outline outline-2 outline-[#1e1e1e]"
                    style={{ backgroundColor: swatch.color }}
                  />
                ))}
              </div>
              <Link
                href="/admin/settings"
                className="text-[11px] font-medium text-white/40 transition-colors hover:text-primary"
              >
                Settings
              </Link>
            </div>
          </section>
        </div>
      </div>

      <section className={cn(HUB_ELEVATED_CARD_CLASS, "overflow-hidden rounded-[1.5rem]")}>
        <div className="grid divide-y divide-white/[0.06] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          <ActivityColumn
            icon={Newspaper}
            title="Latest posts"
            count={publishedPosts.length}
          >
            {publishedPosts.length ? (
              <ul className="space-y-2">
                {publishedPosts.slice(0, 3).map((post) => (
                  <li key={post.id}>
                    <Link
                      href={`/admin/posts/${post.id}`}
                      className={cn(
                        HUB_ELEVATED_INSET_CLASS,
                        "flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors hover:outline-primary/40"
                      )}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-white">{post.title}</p>
                        <p className="mt-0.5 text-[11px] text-white/45">
                          {post.category || "Blog"} · {formatDate(post.publishedAt || post.createdAt)}
                        </p>
                      </div>
                      <ArrowUpRight className="size-4 shrink-0 text-white/35" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyHint icon={Newspaper} text="No posts yet." />
            )}
          </ActivityColumn>

          <ActivityColumn
            icon={Inbox}
            title="Messages"
            count={newLeads.length}
            countTone={newLeads.length > 0 ? "live" : undefined}
          >
            {latestLeads.length ? (
              <ul className="space-y-2">
                {latestLeads.map((lead) => (
                  <li
                    key={lead.id}
                    className={cn(HUB_ELEVATED_INSET_CLASS, "rounded-xl px-3 py-2.5")}
                  >
                    <p className="truncate text-sm font-medium text-white">{lead.name}</p>
                    <p className="mt-0.5 truncate text-[11px] text-white/45">
                      {lead.subject || lead.message}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyHint icon={Mail} text="No messages yet." />
            )}
          </ActivityColumn>

          <ActivityColumn icon={ImageIcon} title="Recent media" count={media.length}>
            {latestMedia.length ? (
              <div className="grid grid-cols-4 gap-2">
                {latestMedia.map((item) => (
                  <div
                    key={item.id}
                    className="aspect-square overflow-hidden rounded-lg bg-[#141414] outline outline-1 outline-white/[0.08]"
                  >
                    {item.mimeType.startsWith("image/") ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.url}
                        alt={item.alt || item.originalName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <ImageIcon className="size-4 text-white/25" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <EmptyHint icon={ImageIcon} text="No files uploaded." />
            )}
          </ActivityColumn>
        </div>
      </section>
    </div>
  );
}

function ActivityColumn({
  icon: Icon,
  title,
  count,
  countTone,
  children,
}: {
  icon: LucideIcon;
  title: string;
  count: number;
  countTone?: "live";
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col p-5">
      <header className="mb-4 flex items-center justify-between gap-2">
        <span className="flex items-center gap-2.5">
          <span
            className={cn(
              HUB_ICON_WELL_CLASS,
              "flex size-8 items-center justify-center rounded-lg"
            )}
          >
            <Icon className="size-3.5" />
          </span>
          <h2 className="text-sm font-semibold text-white">{title}</h2>
        </span>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums",
            countTone === "live" ? "bg-primary text-black" : "bg-white/[0.06] text-white/50"
          )}
        >
          {count}
        </span>
      </header>
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  );
}
