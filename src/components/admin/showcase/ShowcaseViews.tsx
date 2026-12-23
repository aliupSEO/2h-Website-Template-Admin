"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Eye,
  File,
  FileText,
  Film,
  Globe,
  Image as ImageIcon,
  Inbox,
  Layers,
  Link2,
  Lock,
  Mail,
  Monitor,
  Newspaper,
  Palette,
  Smartphone,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { AdminPremiumHeader } from "@/components/admin/AdminPremiumHeader";
import { RankMathSeoPanel } from "@/components/admin/RankMathSeoPanel";
import { getPageSeoText } from "@/lib/seo-score";
import {
  HUB_ELEVATED_CARD_CLASS,
  HUB_ELEVATED_INSET_CLASS,
  HUB_ICON_WELL_CLASS,
} from "@/lib/surfaces";
import {
  HOMEPAGE_BLOCKS,
  SERVICE_ICON_CYCLE,
  type BlockSource,
} from "@/lib/site-inventory";
import type {
  BlogPost,
  CmsPage,
  LandingConfig,
  LeadSubmission,
  MediaItem,
  NavigationConfig,
  PageSection,
} from "@/lib/types";
import { cn, formatBytes, formatDate } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*                               Shared pieces                                */
/* -------------------------------------------------------------------------- */

type Tone = "on" | "off" | "neutral" | "warn";

const TONE_CLASS: Record<Tone, string> = {
  on: "bg-primary text-black",
  off: "bg-[#2b2b2b] text-white/55",
  neutral: "bg-[#2f2f2f] text-white/75",
  warn: "bg-[#3b2a22] text-[#F28C6B]",
};

export function Pill({
  tone = "neutral",
  children,
}: {
  tone?: Tone;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap",
        TONE_CLASS[tone]
      )}
    >
      {children}
    </span>
  );
}

export function ReadOnlyNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-white/[0.1] bg-[#1f1f1f] px-4 py-3 text-xs leading-relaxed text-white/60">
      <Lock className="mt-0.5 size-4 shrink-0 text-white/50" />
      <p>{children}</p>
    </div>
  );
}

export function Panel({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        HUB_ELEVATED_CARD_CLASS,
        "rounded-[1.5rem] border border-white/[0.1] p-5 sm:p-6"
      )}
    >
      <header className="mb-5 flex items-center gap-3">
        {Icon ? (
          <span
            className={cn(
              HUB_ICON_WELL_CLASS,
              "flex size-9 shrink-0 items-center justify-center rounded-xl text-white/70"
            )}
          >
            <Icon className="size-4" />
          </span>
        ) : null}
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-white">{title}</h2>
          {description ? (
            <p className="mt-0.5 text-xs text-white/45">{description}</p>
          ) : null}
        </div>
      </header>
      {children}
    </section>
  );
}

export function DataTable({
  head,
  children,
}: {
  head: string[];
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        HUB_ELEVATED_INSET_CLASS,
        "overflow-x-auto rounded-2xl border border-white/[0.08]"
      )}
    >
      <table className="w-full min-w-[640px] text-left text-xs">
        <thead>
          <tr className="border-b border-white/[0.08] bg-[#1c1c1c]">
            {head.map((h) => (
              <th
                key={h}
                className="px-4 py-3 text-[10px] font-semibold tracking-[0.14em] text-white/40 uppercase"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.06]">{children}</tbody>
      </table>
    </div>
  );
}

const TD = "px-4 py-3 align-top text-white/75";
const EMPTY = "text-white/35";

function pageHref(slug: string): string {
  return slug === "home" ? "/" : `/${slug}`;
}

function SmallLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 text-white/70 transition-colors hover:text-white"
    >
      {label}
      <ArrowUpRight className="size-3.5" />
    </a>
  );
}


/* -------------------------------------------------------------------------- */
/*                                   Pages                                    */
/* -------------------------------------------------------------------------- */

export function PagesView({ pages }: { pages: CmsPage[] }) {
  const sorted = [...pages].sort((a, b) => a.navOrder - b.navOrder);
  const published = pages.filter((p) => p.status === "published").length;
  const inNav = pages.filter((p) => p.showInNav).length;

  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={FileText}
        title="Pages"
        eyebrow="Read-only view"
        badgeLabel="View only"
        stats={[
          { label: "pages", value: pages.length },
          { label: "published", value: published },
          { label: "in navigation", value: inNav },
        ]}
      />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((page) => {
          const href = pageHref(page.slug);
          return (
            <Link
              key={page.id}
              href={`/admin/pages/${page.id}`}
              className="group relative block h-[290px] overflow-hidden rounded-[1.5rem] border border-white/[0.1] bg-[#111111] transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_16px_44px_-16px_rgba(198,245,50,0.22)]"
            >
              {/* Scaled live page preview */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0e0e0e]">
                <iframe
                  src={href}
                  title={`Preview of ${page.title}`}
                  tabIndex={-1}
                  loading="lazy"
                  className="h-[300%] w-[300%] origin-top-left scale-[0.3334] border-0 bg-white"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/25" />
              </div>

              {/* Top-left LIVE / DRAFT pill */}
              <span
                className={cn(
                  "absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase shadow-md",
                  page.status === "published"
                    ? "bg-primary text-black"
                    : "bg-[#262626] text-white/80"
                )}
              >
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    page.status === "published" ? "bg-black" : "bg-white/50"
                  )}
                />
                {page.status === "published" ? "LIVE" : "DRAFT"}
              </span>

              {/* Top-right expand icon */}
              <span className="absolute top-3.5 right-3.5 z-10 flex size-8 items-center justify-center rounded-full bg-[#141414]/90 text-white/80 shadow-md transition-colors group-hover:bg-primary group-hover:text-black">
                <ArrowUpRight className="size-4" />
              </span>

              {/* Bottom floating info bar */}
              <div className="absolute inset-x-2.5 bottom-2.5 z-10 flex items-center justify-between gap-3 rounded-2xl border border-white/[0.12] bg-[#1a1a1a]/92 p-3 backdrop-blur-md">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-black shadow-sm">
                    <FileText className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-white transition-colors group-hover:text-primary">
                      {page.title}
                    </h3>
                    <p className="truncate font-mono text-[11px] text-white/55">{href}</p>
                    <p className="text-[10px] text-white/40">
                      Edited {formatDate(page.updatedAt)}
                    </p>
                  </div>
                </div>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#2a2a2a] text-white/80 transition-colors group-hover:bg-primary group-hover:text-black">
                  <Eye className="size-4" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  Sections                                  */
/* -------------------------------------------------------------------------- */

const SOURCE_TONE: Record<BlockSource, Tone> = {
  CMS: "on",
  "CMS + code fallback": "neutral",
  Code: "off",
};

export function SectionsView({ sections }: { sections: PageSection[] }) {
  const sorted = [...sections].sort(
    (a, b) => a.pageSlug.localeCompare(b.pageSlug) || a.order - b.order
  );
  const visible = sections.filter((s) => s.visible).length;

  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={Layers}
        title="Sections"
        eyebrow="Read-only view"
        badgeLabel="View only"
        stats={[
          { label: "CMS sections", value: sections.length },
          { label: "visible", value: visible },
          { label: "homepage blocks", value: HOMEPAGE_BLOCKS.length },
        ]}
      />

      <Panel
        title="Homepage blocks"
        description="Every block on the homepage and where its content comes from."
        icon={Layers}
      >
        <DataTable head={["Block", "Source", "Content comes from"]}>
          {HOMEPAGE_BLOCKS.map((block) => (
            <tr key={block.name}>
              <td className={cn(TD, "font-medium text-white")}>{block.name}</td>
              <td className={TD}>
                <Pill tone={SOURCE_TONE[block.source]}>{block.source}</Pill>
              </td>
              <td className={TD}>{block.content}</td>
            </tr>
          ))}
        </DataTable>
      </Panel>

      <Panel
        title="CMS sections"
        description="Section records stored in the data file, grouped by page."
        icon={Layers}
      >
        <DataTable head={["Key", "Page", "Type", "Title", "Subtitle", "Order", "Visibility", "Image"]}>
          {sorted.map((s) => (
            <tr key={s.id}>
              <td className={cn(TD, "font-mono text-[11px]")}>{s.key}</td>
              <td className={TD}>{s.pageSlug}</td>
              <td className={TD}>
                <Pill>{s.type}</Pill>
              </td>
              <td className={cn(TD, "max-w-[220px] text-white")}>{s.title || <span className={EMPTY}>—</span>}</td>
              <td className={cn(TD, "max-w-[220px]")}>{s.subtitle || <span className={EMPTY}>—</span>}</td>
              <td className={TD}>{s.order}</td>
              <td className={TD}>
                <Pill tone={s.visible ? "on" : "off"}>{s.visible ? "Visible" : "Hidden"}</Pill>
              </td>
              <td className={cn(TD, "font-mono text-[11px] break-all")}>
                {s.imageUrl || <span className={EMPTY}>—</span>}
              </td>
            </tr>
          ))}
        </DataTable>
      </Panel>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 Navigation                                 */
/* -------------------------------------------------------------------------- */

export function NavigationView({ navigation }: { navigation: NavigationConfig }) {
  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={Link2}
        title="Navigation"
        eyebrow="Read-only view"
        badgeLabel="View only"
        stats={[
          { label: "header links", value: navigation.headerLinks.length },
          { label: "footer links", value: navigation.footerLinks.length },
        ]}
      />

      <Panel title="Header preview" description="How the header bar reads on the site." icon={Link2}>
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/[0.08] bg-[#1c1c1c] p-4">
          {navigation.headerLinks.map((link) => (
            <span
              key={link.id}
              className="rounded-full bg-[#2b2b2b] px-3 py-1.5 text-xs font-medium text-white/80"
            >
              {link.label}
            </span>
          ))}
          <span className="ml-auto rounded-full bg-primary px-3.5 py-1.5 text-xs font-bold text-black">
            {navigation.headerCtaLabel}
          </span>
        </div>
      </Panel>

      <Panel title="Header links" description="Items shown in the top navigation." icon={Link2}>
        <DataTable head={["Label", "Link", "Opens in new tab"]}>
          {navigation.headerLinks.map((link) => (
            <tr key={link.id}>
              <td className={cn(TD, "font-medium text-white")}>{link.label}</td>
              <td className={cn(TD, "font-mono text-[11px]")}>{link.href}</td>
              <td className={TD}>
                <Pill tone={link.openInNewTab ? "on" : "off"}>{link.openInNewTab ? "Yes" : "No"}</Pill>
              </td>
            </tr>
          ))}
        </DataTable>
      </Panel>

      <Panel title="Header call-to-action" description="The highlighted button in the header." icon={Sparkles}>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="rounded-full bg-primary px-4 py-2 text-xs font-bold text-black">
            {navigation.headerCtaLabel}
          </span>
          <span className="font-mono text-xs text-white/55">{navigation.headerCtaHref}</span>
        </div>
      </Panel>

      <Panel title="Footer links" description="Links shown in the site footer." icon={Link2}>
        <DataTable head={["Label", "Link", "Opens in new tab"]}>
          {navigation.footerLinks.map((link) => (
            <tr key={link.id}>
              <td className={cn(TD, "font-medium text-white")}>{link.label}</td>
              <td className={cn(TD, "font-mono text-[11px]")}>{link.href}</td>
              <td className={TD}>
                <Pill tone={link.openInNewTab ? "on" : "off"}>{link.openInNewTab ? "Yes" : "No"}</Pill>
              </td>
            </tr>
          ))}
        </DataTable>
      </Panel>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  Landing                                   */
/* -------------------------------------------------------------------------- */

export function LandingView({ landing }: { landing: LandingConfig }) {
  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={Sparkles}
        title="Landing"
        eyebrow="Read-only view"
        badgeLabel="View only"
        stats={[
          { label: "features", value: landing.features.length },
          { label: "contact email", value: landing.contactEmail ? "set" : "missing" },
        ]}
      />

      <Panel title="Hero" description="The first screen of the homepage." icon={Sparkles}>
        <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
          <div className="space-y-3">
            <Pill tone="on">{landing.statusLabel || "No status label"}</Pill>
            <p className="text-xs text-white/50">Badge: {landing.badge || "—"}</p>
            <h3 className="text-xl font-semibold tracking-tight text-white">{landing.headline}</h3>
            <p className="text-sm leading-relaxed text-white/65">{landing.subheadline}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Pill>
                {landing.primaryCtaLabel} → {landing.primaryCtaHref}
              </Pill>
              <Pill>
                {landing.secondaryCtaLabel} → {landing.secondaryCtaHref}
              </Pill>
            </div>
          </div>
          <div className={cn(HUB_ELEVATED_INSET_CLASS, "rounded-2xl border border-white/[0.08] p-4")}>
            <p className="text-[10px] font-semibold tracking-[0.14em] text-white/40 uppercase">Hero image</p>
            <p className="mt-2 font-mono text-[11px] break-all text-white/65">
              {landing.heroImage || "Using default in code"}
            </p>
            {landing.heroImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={landing.heroImage}
                alt={landing.headline}
                className="mt-3 aspect-[4/3] w-full rounded-xl object-cover"
              />
            ) : null}
          </div>
        </div>
      </Panel>

      <Panel
        title="Features"
        description="Service cards. Each card's icon is assigned by its position."
        icon={Palette}
      >
        <DataTable head={["#", "Icon", "Title", "Description"]}>
          {landing.features.map((feature, index) => {
            const entry = SERVICE_ICON_CYCLE[index % SERVICE_ICON_CYCLE.length];
            const Icon = entry.icon;
            return (
              <tr key={feature.id}>
                <td className={TD}>{index + 1}</td>
                <td className={TD}>
                  <span className="inline-flex items-center gap-2">
                    <span className={cn(HUB_ICON_WELL_CLASS, "flex size-8 items-center justify-center rounded-lg text-white/75")}>
                      <Icon className="size-4" />
                    </span>
                    <span className="font-mono text-[11px] text-white/55">{entry.name}</span>
                  </span>
                </td>
                <td className={cn(TD, "font-medium text-white")}>{feature.title}</td>
                <td className={cn(TD, "max-w-md")}>{feature.description}</td>
              </tr>
            );
          })}
        </DataTable>
      </Panel>

      <Panel title="Contact block" description="Heading and email on the contact section." icon={Mail}>
        <dl className="grid gap-3 md:grid-cols-3">
          <div className={cn(HUB_ELEVATED_INSET_CLASS, "rounded-2xl border border-white/[0.08] p-4")}>
            <dt className="text-[10px] font-semibold tracking-[0.14em] text-white/40 uppercase">Title</dt>
            <dd className="mt-2 text-sm text-white">{landing.contactTitle}</dd>
          </div>
          <div className={cn(HUB_ELEVATED_INSET_CLASS, "rounded-2xl border border-white/[0.08] p-4 md:col-span-2")}>
            <dt className="text-[10px] font-semibold tracking-[0.14em] text-white/40 uppercase">Subtitle</dt>
            <dd className="mt-2 text-xs leading-relaxed text-white/70">{landing.contactSubtitle}</dd>
          </div>
          <div className={cn(HUB_ELEVATED_INSET_CLASS, "rounded-2xl border border-white/[0.08] p-4 md:col-span-3")}>
            <dt className="text-[10px] font-semibold tracking-[0.14em] text-white/40 uppercase">Email</dt>
            <dd className="mt-2 font-mono text-sm text-white">{landing.contactEmail}</dd>
          </div>
        </dl>
      </Panel>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 Blog posts                                 */
/* -------------------------------------------------------------------------- */

export function PostsView({ posts }: { posts: BlogPost[] }) {
  const sorted = [...posts].sort((a, b) =>
    (b.publishedAt || b.createdAt).localeCompare(a.publishedAt || a.createdAt)
  );
  const published = posts.filter((p) => p.status === "published").length;

  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={Newspaper}
        title="Blog Posts"
        eyebrow="Read-only view"
        badgeLabel="View only"
        stats={[
          { label: "posts", value: posts.length },
          { label: "published", value: published },
        ]}
      />

      <Panel title="All posts" description="Blog articles and their publish state." icon={Newspaper}>
        <DataTable head={["Title", "Category", "Author", "Status", "Published", "Tags", "Action"]}>
          {sorted.map((post) => (
            <tr key={post.id}>
              <td className={TD}>
                <div className="font-medium text-white">{post.title}</div>
                <div className="mt-0.5 font-mono text-[11px] text-white/40">/blog/{post.slug}</div>
              </td>
              <td className={TD}>{post.category || <span className={EMPTY}>—</span>}</td>
              <td className={TD}>{post.author || <span className={EMPTY}>—</span>}</td>
              <td className={TD}>
                <Pill tone={post.status === "published" ? "on" : "off"}>{post.status}</Pill>
              </td>
              <td className={TD}>{post.publishedAt ? formatDate(post.publishedAt) : <span className={EMPTY}>—</span>}</td>
              <td className={TD}>
                <div className="flex flex-wrap gap-1.5">
                  {post.tags.map((tag) => (
                    <Pill key={tag}>{tag}</Pill>
                  ))}
                </div>
              </td>
              <td className={TD}>
                <Link
                  href={`/admin/posts/${post.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#2a2a2a] px-3 py-1 text-[11px] font-medium text-white/85 transition-colors hover:border-white/[0.25] hover:text-white"
                >
                  <Eye className="size-3.5" />
                  View
                </Link>
              </td>
            </tr>
          ))}
        </DataTable>
      </Panel>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Leads                                    */
/* -------------------------------------------------------------------------- */

const LEAD_TONE: Record<LeadSubmission["status"], Tone> = {
  new: "on",
  read: "neutral",
  archived: "off",
};

export function LeadsView({ leads }: { leads: LeadSubmission[] }) {
  const sorted = [...leads].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const count = (status: LeadSubmission["status"]) =>
    leads.filter((l) => l.status === status).length;

  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={Inbox}
        title="Leads Inbox"
        eyebrow="Read-only view"
        badgeLabel="View only"
        stats={[
          { label: "total", value: leads.length },
          { label: "new", value: count("new"), tone: "live" },
          { label: "read", value: count("read") },
          { label: "archived", value: count("archived") },
        ]}
      />

      <Panel title="Submissions" description="Newest first." icon={Inbox}>
        <DataTable head={["Name", "Email", "Subject", "Source", "Status", "Received", "Message"]}>
          {sorted.map((lead) => (
            <tr key={lead.id}>
              <td className={cn(TD, "font-medium text-white")}>{lead.name}</td>
              <td className={cn(TD, "font-mono text-[11px]")}>{lead.email}</td>
              <td className={TD}>{lead.subject || <span className={EMPTY}>—</span>}</td>
              <td className={TD}>{lead.source}</td>
              <td className={TD}>
                <Pill tone={LEAD_TONE[lead.status]}>{lead.status}</Pill>
              </td>
              <td className={TD}>{formatDate(lead.createdAt)}</td>
              <td className={cn(TD, "max-w-xs")}>
                <p className="line-clamp-2 text-white/65">{lead.message}</p>
              </td>
            </tr>
          ))}
        </DataTable>
      </Panel>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Media                                    */
/* -------------------------------------------------------------------------- */

function getMediaKind(mimeType: string, name: string): { label: string; Icon: LucideIcon } {
  const lower = (mimeType || "").toLowerCase();
  const ext = (name || "").toLowerCase();
  if (lower.startsWith("image/")) return { label: "IMAGE", Icon: ImageIcon };
  if (lower.startsWith("video/") || /\.(mp4|webm|mov|avi|mkv)$/.test(ext)) {
    return { label: "VIDEO", Icon: Film };
  }
  if (lower === "application/pdf" || ext.endsWith(".pdf")) {
    return { label: "PDF", Icon: FileText };
  }
  return { label: "FILE", Icon: File };
}

export function MediaView({ media }: { media: MediaItem[] }) {
  const sorted = [...media].sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
  const totalBytes = media.reduce((sum, item) => sum + item.size, 0);

  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={ImageIcon}
        title="Media Library"
        eyebrow="Read-only view"
        badgeLabel="View only"
        stats={[
          { label: "files", value: media.length },
          { label: "total size", value: formatBytes(totalBytes) },
        ]}
      />

      {sorted.length === 0 ? (
        <Panel title="Images and files" icon={ImageIcon}>
          <p className="text-xs text-white/45">No media uploaded.</p>
        </Panel>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((item) => {
            const { label, Icon } = getMediaKind(item.mimeType, item.originalName);
            const isImage = item.mimeType.startsWith("image/");
            return (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="group relative block h-[250px] overflow-hidden rounded-[1.5rem] border border-white/[0.1] bg-[#111111] transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_16px_44px_-16px_rgba(198,245,50,0.22)]"
              >
                {/* Full-bleed preview */}
                <div className="absolute inset-0 overflow-hidden bg-[#141414]">
                  {isImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.url}
                      alt={item.alt || item.originalName}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center pb-14">
                      <Icon className="size-12 text-white/20" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/25" />
                </div>

                {/* Top-left media type pill */}
                <span className="absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 text-[10px] font-bold tracking-wider text-black uppercase shadow-md">
                  <Icon className="size-3" />
                  {label}
                </span>

                {/* Top-right open icon */}
                <span className="absolute top-3.5 right-3.5 z-10 flex size-8 items-center justify-center rounded-full bg-[#141414]/90 text-white/80 shadow-md transition-colors group-hover:bg-primary group-hover:text-black">
                  <ArrowUpRight className="size-4" />
                </span>

                {/* Bottom floating info bar */}
                <div className="absolute inset-x-2.5 bottom-2.5 z-10 flex items-center justify-between gap-3 rounded-2xl border border-white/[0.12] bg-[#1a1a1a]/92 p-3 backdrop-blur-md">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-black shadow-sm">
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white transition-colors group-hover:text-primary">
                        {item.originalName}
                      </p>
                      <p className="truncate text-[11px] text-white/55">
                        {formatBytes(item.size)} · {formatDate(item.uploadedAt)}
                      </p>
                    </div>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                Page detail                                 */
/* -------------------------------------------------------------------------- */

export function PageDetailView({
  page,
  sections,
  landing,
  posts,
}: {
  page: CmsPage;
  sections: PageSection[];
  landing?: LandingConfig;
  posts?: BlogPost[];
}) {
  const images = Array.from(
    new Set([page.coverImage, ...(page.heroImages ?? [])].filter(Boolean))
  );
  const pageSections = [...sections]
    .filter((s) => s.pageSlug === page.slug)
    .sort((a, b) => a.order - b.order);
  const showLanding = page.slug === "home" && landing;
  const pagePosts =
    (page.slug === "home" || page.slug === "blog") && posts ? posts : [];

  const combinedText = getPageSeoText(page, sections, landing);

  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const liveUrl = pageHref(page.slug);

  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={FileText}
        title={page.title}
        eyebrow={`Live page preview · ${liveUrl}`}
        badgeLabel="View only"
        stats={[
          { label: "status", value: page.status, tone: page.status === "published" ? "live" : "default" },
          { label: "images", value: images.length },
          { label: "sections", value: pageSections.length },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        {/* Left: Live Frontend Page Preview */}
        <div className={cn(HUB_ELEVATED_CARD_CLASS, "overflow-hidden rounded-[1.5rem] border border-white/[0.1]")}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#1b1b1b] px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-primary px-2.5 py-1 text-[11px] font-semibold text-black">
                Live Preview
              </span>
              <span className="rounded-md border border-white/[0.08] bg-[#141414] px-2.5 py-1 font-mono text-[11px] text-white/60">
                {liveUrl}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPreviewMode("desktop")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors",
                  previewMode === "desktop"
                    ? "bg-primary text-black"
                    : "bg-[#242424] text-white/65 hover:text-white"
                )}
              >
                <Monitor className="size-3.5" />
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode("mobile")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors",
                  previewMode === "mobile"
                    ? "bg-primary text-black"
                    : "bg-[#242424] text-white/65 hover:text-white"
                )}
              >
                <Smartphone className="size-3.5" />
                Mobile
              </button>
            </div>
          </div>

          <div className="flex justify-center bg-[#111111] p-3 sm:p-4">
            <div
              className={cn(
                "overflow-hidden rounded-xl border border-white/[0.1] bg-white shadow-2xl transition-all duration-300",
                previewMode === "mobile" ? "w-[390px] max-w-full" : "w-full"
              )}
            >
              <iframe
                src={liveUrl}
                title={`Live preview of ${page.title}`}
                className="h-[780px] w-full border-0 bg-white"
              />
            </div>
          </div>
        </div>

        {/* Right: WordPress Inspector Sidebar + Rank Math SEO */}
        <div className="space-y-5">
          <div className={cn(HUB_ELEVATED_CARD_CLASS, "rounded-2xl border border-white/[0.1] p-4 space-y-3")}>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/60">Page Info</h3>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-white/45">Status</span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#161616] px-2.5 py-0.5 text-[11px] font-medium text-white/85">
                  <span className={cn("size-1.5 rounded-full", page.status === "published" ? "bg-primary" : "bg-white/35")} />
                  {page.status}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/45">Sections</span>
                <span className="font-mono text-white/80">{pageSections.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/45">Updated</span>
                <span className="text-white/80">{formatDate(page.updatedAt)}</span>
              </div>
            </div>
          </div>

          <RankMathSeoPanel
            readOnly
            pageTitle={page.title}
            slug={page.slug === "home" ? "" : page.slug}
            contentHtml={combinedText}
            coverImage={page.coverImage}
            seoTitle={page.seoTitle}
            seoDescription={page.seoDescription}
            focusKeyword={page.focusKeyword ?? ""}
            canonicalUrl={page.canonicalUrl ?? ""}
            noIndex={Boolean(page.noIndex)}
          />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                Post detail                                 */
/* -------------------------------------------------------------------------- */

export function PostDetailView({ post }: { post: BlogPost }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/posts"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#242424] px-3.5 py-1.5 text-xs font-medium text-white/80 transition-colors hover:border-white/[0.25] hover:text-white"
        >
          <ArrowLeft className="size-3.5" />
          Back to Blog Posts
        </Link>
        <SmallLink href={`/blog/${post.slug}`} label="Open live post" />
      </div>

      <AdminPremiumHeader
        icon={Newspaper}
        title={post.title}
        eyebrow={`Post details · /blog/${post.slug}`}
        badgeLabel="View only"
        stats={[
          { label: "status", value: post.status, tone: post.status === "published" ? "live" : "default" },
          { label: "tags", value: post.tags.length },
        ]}
      />

      <Panel title="Overview & metadata" description="Core article details." icon={Newspaper}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className={cn(HUB_ELEVATED_INSET_CLASS, "rounded-2xl border border-white/[0.08] p-4")}>
            <p className="text-[11px] uppercase tracking-wider text-white/45">Author</p>
            <p className="mt-1 text-xs text-white/85">{post.author || <span className={EMPTY}>—</span>}</p>
          </div>
          <div className={cn(HUB_ELEVATED_INSET_CLASS, "rounded-2xl border border-white/[0.08] p-4")}>
            <p className="text-[11px] uppercase tracking-wider text-white/45">Category</p>
            <p className="mt-1 text-xs text-white/85">{post.category || <span className={EMPTY}>—</span>}</p>
          </div>
          <div className={cn(HUB_ELEVATED_INSET_CLASS, "rounded-2xl border border-white/[0.08] p-4")}>
            <p className="text-[11px] uppercase tracking-wider text-white/45">Published</p>
            <p className="mt-1 text-xs text-white/85">
              {post.publishedAt ? formatDate(post.publishedAt) : <span className={EMPTY}>Draft</span>}
            </p>
          </div>
        </div>
        {post.tags.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <Pill key={tag}>{tag}</Pill>
            ))}
          </div>
        ) : null}
      </Panel>

      {post.coverImage ? (
        <Panel title="Cover image" icon={ImageIcon}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.coverImage}
            alt={post.title}
            className="max-h-72 w-full rounded-2xl bg-[#171717] object-cover"
          />
          <p className="mt-2 font-mono text-[10px] break-all text-white/45">{post.coverImage}</p>
        </Panel>
      ) : null}

      <Panel title="Excerpt & Content" description="Article summary and full body." icon={FileText}>
        <div className="space-y-4">
          <div className={cn(HUB_ELEVATED_INSET_CLASS, "rounded-2xl border border-white/[0.08] p-4")}>
            <p className="text-[11px] uppercase tracking-wider text-white/45">Excerpt</p>
            <p className="mt-2 text-sm leading-relaxed text-white/80">
              {post.excerpt || <span className={EMPTY}>No excerpt</span>}
            </p>
          </div>
          <div className={cn(HUB_ELEVATED_INSET_CLASS, "rounded-2xl border border-white/[0.08] p-4")}>
            <p className="text-[11px] uppercase tracking-wider text-white/45">Content</p>
            {post.content ? (
              <div
                className="prose prose-invert mt-2 max-w-none text-xs leading-relaxed text-white/75"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />
            ) : (
              <p className="mt-2 text-xs text-white/40">No content.</p>
            )}
          </div>
        </div>
      </Panel>

      <Panel title="SEO details" description="Search engine metadata for this post." icon={Globe}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className={cn(HUB_ELEVATED_INSET_CLASS, "rounded-2xl border border-white/[0.08] p-4")}>
            <p className="text-[11px] uppercase tracking-wider text-white/45">SEO Title</p>
            <p className="mt-1 text-xs text-white/85">{post.seoTitle || <span className={EMPTY}>Not set</span>}</p>
          </div>
          <div className={cn(HUB_ELEVATED_INSET_CLASS, "rounded-2xl border border-white/[0.08] p-4")}>
            <p className="text-[11px] uppercase tracking-wider text-white/45">Focus Keyword</p>
            <p className="mt-1 text-xs text-white/85">{post.focusKeyword || <span className={EMPTY}>Not set</span>}</p>
          </div>
          <div className={cn(HUB_ELEVATED_INSET_CLASS, "rounded-2xl border border-white/[0.08] p-4 sm:col-span-2")}>
            <p className="text-[11px] uppercase tracking-wider text-white/45">SEO Description</p>
            <p className="mt-1 text-xs leading-relaxed text-white/80">
              {post.seoDescription || <span className={EMPTY}>Not set</span>}
            </p>
          </div>
        </div>
      </Panel>
    </div>
  );
}