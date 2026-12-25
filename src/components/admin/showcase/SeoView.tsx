"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Globe,
  KeyRound,
  MoreVertical,
  Sparkles,
  X,
} from "lucide-react";
import { AdminPremiumHeader } from "@/components/admin/AdminPremiumHeader";
import { getPageSeoText, getSeoReport, type SeoReport } from "@/lib/seo-score";
import { HUB_CARD_WASH_BOTTOM, HUB_CARD_WASH_TOP, HUB_ELEVATED_CARD_CLASS } from "@/lib/surfaces";
import type { CmsPage, LandingConfig, PageSection } from "@/lib/types";
import { cn } from "@/lib/utils";

const RING = 2 * Math.PI * 16;

const CHECK_NAMES: Record<string, string> = {
  "kw-set": "Focus keyword missing",
  "kw-title": "Keyword not in SEO title",
  "kw-desc": "Keyword not in meta description",
  "kw-body": "Keyword not in page content",
  "title-len": "SEO title length",
  "desc-len": "Meta description length",
  words: "Not enough page content",
};

function hintFor(id: string, keyword: string): string {
  const kw = keyword ? `“${keyword}”` : "your focus keyword";
  switch (id) {
    case "kw-set":
      return "Pick one phrase people search for and set it as the focus keyword.";
    case "kw-title":
      return `Add ${kw} to the SEO title, ideally near the start.`;
    case "kw-desc":
      return `Mention ${kw} naturally in the meta description.`;
    case "kw-body":
      return `Use ${kw} in the page text or a section heading.`;
    case "title-len":
      return "Keep the SEO title between 25 and 60 characters.";
    case "desc-len":
      return "Aim for 100–160 characters so Google doesn't cut it off.";
    case "words":
      return "Add at least 100 words so Google understands the page.";
    default:
      return "";
  }
}

function scoreColor(score: number) {
  return score >= 80 ? "#c6f532" : score >= 50 ? "#f59e0b" : "#ef4444";
}

function ScoreRing({
  score,
  color,
  size = "md",
}: {
  score: number;
  color: string;
  size?: "md" | "lg";
}) {
  const id = `ring-${size}-${score}-${color.slice(1)}`;
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-full",
        size === "lg" ? "size-28" : "size-14"
      )}
      style={{ background: `radial-gradient(circle, ${color}14 0%, transparent 70%)` }}
    >
      <svg aria-hidden className="size-full -rotate-90" viewBox="0 0 40 40">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={color} />
            <stop offset="100%" stopColor={color} stopOpacity="0.55" />
          </linearGradient>
        </defs>
        <circle cx="20" cy="20" r="16" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={size === "lg" ? 2.5 : 3} />
        <circle
          cx="20"
          cy="20"
          r="16"
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth={size === "lg" ? 2.5 : 3}
          strokeLinecap="round"
          strokeDasharray={RING}
          strokeDashoffset={RING * (1 - score / 100)}
          style={{ filter: `drop-shadow(0 0 6px ${color}55)` }}
        />
      </svg>
      <span className="absolute flex items-baseline leading-none">
        <span className={cn("font-bold tracking-tight text-white", size === "lg" ? "text-4xl" : "text-base")}>
          {score}
        </span>
        {size === "lg" ? <span className="ml-0.5 text-xs font-medium text-white/40">%</span> : null}
      </span>
    </div>
  );
}

function Highlight({ text, keyword }: { text: string; keyword: string }) {
  const kw = keyword.trim();
  if (!kw) return <>{text}</>;
  const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return (
    <>
      {text.split(new RegExp(`(${escaped})`, "gi")).map((part, i) =>
        part.toLowerCase() === kw.toLowerCase() ? (
          <strong key={i} className="font-semibold text-[#202124]">
            {part}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

function GooglePreview({
  host,
  siteUrl,
  slug,
  report,
  keyword,
}: {
  host: string;
  siteUrl: string;
  slug: string | null;
  report: SeoReport;
  keyword: string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-[0_20px_40px_-20px_rgba(0,0,0,0.8)]">
      <div className="flex items-center gap-2 border-b border-[#ececec] bg-[#f8f9fa] px-4 py-2">
        <span className="flex gap-1">
          <span className="size-2 rounded-full bg-[#ff5f57]" />
          <span className="size-2 rounded-full bg-[#febc2e]" />
          <span className="size-2 rounded-full bg-[#28c840]" />
        </span>
        <span className="ml-2 text-[11px] font-medium text-[#5f6368]">Google search preview</span>
      </div>
      <div className="px-5 py-4 font-[arial,sans-serif]">
        <div className="flex items-center gap-3">
          <span className="flex size-7 items-center justify-center rounded-full border border-[#e3e3e3] bg-[#f1f3f4] text-[11px] font-bold text-[#202124] uppercase">
            {host.charAt(0)}
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm text-[#202124]">{host}</p>
            <p className="truncate text-xs text-[#4d5156]">
              {siteUrl}
              {slug ? ` › ${slug}` : ""}
            </p>
          </div>
          <MoreVertical className="size-4 text-[#5f6368]" />
        </div>
        <p className="mt-2.5 text-xl leading-snug text-[#1a0dab] hover:underline">{report.title}</p>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[#4d5156]">
          {report.description ? (
            <Highlight text={report.description} keyword={keyword} />
          ) : (
            <span className="italic text-[#9aa0a6]">No meta description set.</span>
          )}
        </p>
      </div>
    </div>
  );
}

function LengthMeter({ label, length, min, max }: { label: string; length: number; min: number; max: number }) {
  const ok = length >= min && length <= max;
  const tone = ok ? "#c6f532" : length > max ? "#f87171" : "#fbbf24";
  return (
    <div className="min-w-0 flex-1 overflow-hidden rounded-xl bg-white/[0.03] outline outline-1 outline-white/[0.06]">
      <div className="flex items-center justify-between px-3.5 pt-3 text-[11px]">
        <span className="font-medium text-white/55">{label}</span>
        <span className="font-semibold tabular-nums" style={{ color: tone }}>
          {length}
          <span className="text-white/30"> / {max}</span>
        </span>
      </div>
      <div className="px-3.5 pt-2.5 pb-3">
        <div className="relative h-1.5 overflow-hidden rounded-full bg-white/[0.12]">
          <span
            className="absolute inset-y-0 rounded-full bg-white/[0.06]"
            style={{ left: `${(min / max) * 100}%`, right: 0 }}
          />
          <span
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              width: `${Math.min(100, (length / max) * 100)}%`,
              background: `linear-gradient(90deg, ${tone}99, ${tone})`,
              boxShadow: `0 0 8px ${tone}66`,
            }}
          />
        </div>
      </div>
    </div>
  );
}

function PageCard({
  page,
  path,
  report,
  host,
  siteUrl,
  defaultOpen,
}: {
  page: CmsPage;
  path: string;
  report: SeoReport;
  host: string;
  siteUrl: string;
  defaultOpen: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const failed = report.checks.filter((c) => !c.passed);
  const passed = report.checks.filter((c) => c.passed);
  const keyword = page.focusKeyword ?? "";

  return (
    <article
      className={cn(
        HUB_ELEVATED_CARD_CLASS,
        "relative overflow-hidden rounded-[1.5rem] transition-[outline-color,box-shadow] duration-300",
        open ? "outline-white/[0.2] shadow-[0_24px_60px_-30px_rgba(0,0,0,0.9)]" : "hover:outline-white/[0.2]"
      )}
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-1"
        style={{ background: `linear-gradient(180deg, ${report.color}, transparent)` }}
      />
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full flex-wrap items-center gap-4 px-5 py-4 text-left"
      >
        <ScoreRing score={report.score} color={report.color} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-white">{page.title}</h2>
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase"
              style={{ backgroundColor: `${report.color}1a`, color: report.color }}
            >
              {report.label}
            </span>
            {page.noIndex ? (
              <span className="rounded-full bg-[#f28c6b]/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#f28c6b] uppercase">
                Hidden from Google
              </span>
            ) : null}
          </div>
          <p className="mt-1 truncate font-mono text-[11px] text-white/40">{path}</p>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          {failed.length ? (
            <span className="rounded-full bg-red-500/10 px-2.5 py-1 text-[11px] font-semibold text-red-300">
              {failed.length} to fix
            </span>
          ) : null}
          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
            {passed.length} passed
          </span>
        </div>
        <span
          className={cn(
            "flex size-8 items-center justify-center rounded-full bg-white/[0.05] text-white/60 transition-transform duration-300",
            open && "rotate-180 bg-white/[0.1] text-white"
          )}
        >
          <ChevronDown className="size-4" />
        </span>
      </button>

      <div
        className={cn(
          "grid transition-[grid-template-rows] duration-300 ease-out",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        )}
      >
        <div className="overflow-hidden">
          <div className="grid gap-5 border-t border-white/[0.06] p-5 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="min-w-0 space-y-3">
              <GooglePreview
                host={host}
                siteUrl={siteUrl}
                slug={path === "/" ? null : page.slug}
                report={report}
                keyword={keyword}
              />
              <div className="flex flex-col gap-3 sm:flex-row">
                <LengthMeter label="SEO title" length={report.title.length} min={25} max={60} />
                <LengthMeter label="Meta description" length={report.description.length} min={100} max={160} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <KeyRound className="size-3.5 text-white/40" />
                  <span className="text-white/50">Focus keyword</span>
                  {keyword ? (
                    <span className="rounded-full bg-primary/10 px-3 py-1 font-semibold text-primary ring-1 ring-primary/25">
                      {keyword}
                    </span>
                  ) : (
                    <span className="rounded-full bg-white/[0.06] px-3 py-1 text-white/50">Not set</span>
                  )}
                </div>
                <Link
                  href={`/admin/pages/${page.id}`}
                  aria-label={`Edit SEO for ${page.title}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-black shadow-[0_8px_20px_-8px_rgba(198,245,50,0.6)] transition-transform hover:-translate-y-0.5"
                >
                  {failed.length ? "Fix in editor" : "Open page"}
                  <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            </div>

            <div className="space-y-2">
              {failed.map((check) => (
                <div
                  key={check.id}
                  className="flex gap-3 rounded-xl bg-[linear-gradient(135deg,rgba(239,68,68,0.09),rgba(239,68,68,0.02))] p-3 ring-1 ring-red-500/15"
                >
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-red-500/20">
                    <X aria-label="Not passed" className="size-3 text-red-300" strokeWidth={3} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white">{check.label}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-white/50">
                      {hintFor(check.id, keyword)}
                    </p>
                  </div>
                </div>
              ))}
              {passed.length ? (
                <div className="rounded-xl bg-white/[0.02] p-3 ring-1 ring-white/[0.06]">
                  <p className="mb-2 text-[10px] font-bold tracking-[0.14em] text-white/35 uppercase">Passed</p>
                  <ul className="space-y-2">
                    {passed.map((check) => (
                      <li key={check.id} className="flex items-center gap-2.5 text-xs text-white/60">
                        <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-primary/15">
                          <Check aria-label="Passed" className="size-2.5 text-primary" strokeWidth={3} />
                        </span>
                        {check.label}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function SeoView({
  pages,
  sections,
  landing,
  siteUrl,
}: {
  pages: CmsPage[];
  sections: PageSection[];
  landing: LandingConfig;
  siteUrl: string;
}) {
  const cleanUrl = siteUrl.replace(/\/+$/, "");
  const host = cleanUrl.replace(/^https?:\/\//, "");
  const rows = [...pages]
    .sort((a, b) => a.navOrder - b.navOrder)
    .map((page) => ({
      page,
      path: page.slug === "home" ? "/" : `/${page.slug}`,
      report: getSeoReport({
        pageTitle: page.title,
        seoTitle: page.seoTitle,
        seoDescription: page.seoDescription,
        focusKeyword: page.focusKeyword ?? "",
        content: getPageSeoText(page, sections, landing),
      }),
    }));
  const average = rows.length
    ? Math.round(rows.reduce((sum, r) => sum + r.report.score, 0) / rows.length)
    : 0;
  const totalIssues = rows.reduce((sum, r) => sum + (r.report.checks.length - r.report.passedCount), 0);

  const buckets = [
    { label: "Great", color: "#c6f532", value: rows.filter((r) => r.report.label === "Great").length },
    { label: "Good", color: "#f59e0b", value: rows.filter((r) => r.report.label === "Good").length },
    { label: "Needs work", color: "#ef4444", value: rows.filter((r) => r.report.label === "Needs Work").length },
  ];

  const issueCounts = new Map<string, number>();
  for (const { report } of rows) {
    for (const c of report.checks) {
      if (!c.passed) issueCounts.set(c.id, (issueCounts.get(c.id) ?? 0) + 1);
    }
  }
  const topIssues = [...issueCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);

  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={Globe}
        title="SEO"
        eyebrow="How your pages look on Google"
        badgeLabel="View only"
        stats={[
          { label: "average score", value: average },
          { label: "pages", value: rows.length },
        ]}
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section className={cn(HUB_ELEVATED_CARD_CLASS, "relative overflow-hidden rounded-[1.5rem] p-6")}>
          <div className={HUB_CARD_WASH_TOP} />
          <div className="relative flex flex-wrap items-center gap-6">
            <ScoreRing score={average} color={scoreColor(average)} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold tracking-[0.18em] text-white/40 uppercase">Site health</p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-white">
                {totalIssues === 0 ? "Everything looks great" : `${totalIssues} things to improve`}
              </p>
              <p className="mt-1 text-xs text-white/50">
                Based on {rows.length} {rows.length === 1 ? "page" : "pages"} and 7 checks each
              </p>
            </div>
          </div>
          <div className="relative mt-6">
            <div className="flex h-2 overflow-hidden rounded-full bg-white/[0.06]">
              {buckets.map((b) =>
                b.value ? (
                  <span
                    key={b.label}
                    style={{ width: `${(b.value / rows.length) * 100}%`, backgroundColor: b.color }}
                    className="h-full first:rounded-l-full last:rounded-r-full"
                  />
                ) : null
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {buckets.map((b) => (
                <span key={b.label} className="flex items-center gap-2 text-xs text-white/55">
                  <span className="size-2 rounded-full" style={{ backgroundColor: b.color }} />
                  {b.label}
                  <span className="font-bold text-white tabular-nums">{b.value}</span>
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className={cn(HUB_ELEVATED_CARD_CLASS, "relative overflow-hidden rounded-[1.5rem] p-6")}>
          <div className={HUB_CARD_WASH_BOTTOM} />
          <div className="relative">
            <p className="flex items-center gap-2 text-[10px] font-bold tracking-[0.18em] text-white/40 uppercase">
              <Sparkles className="size-3.5 text-primary" />
              Most common issues
            </p>
            {topIssues.length ? (
              <ul className="mt-4 space-y-3">
                {topIssues.map(([id, n]) => (
                  <li key={id}>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-white/80">{CHECK_NAMES[id] ?? id}</span>
                      <span className="text-white/45 tabular-nums">
                        {n}/{rows.length} pages
                      </span>
                    </div>
                    <div className="h-1 overflow-hidden rounded-full bg-white/[0.06]">
                      <span
                        className="block h-full rounded-full bg-gradient-to-r from-red-400/60 to-red-400"
                        style={{ width: `${(n / rows.length) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-white/60">No issues found. Nice work.</p>
            )}
          </div>
        </section>
      </div>

      <div className="flex items-center justify-between px-1">
        <h3 className="text-sm font-semibold text-white/80">Pages</h3>
        <p className="text-xs text-white/40">Click a page to see its details</p>
      </div>

      <div className="space-y-3">
        {rows.map(({ page, path, report }, i) => (
          <PageCard
            key={page.id}
            page={page}
            path={path}
            report={report}
            host={host}
            siteUrl={cleanUrl}
            defaultOpen={i === 0}
          />
        ))}
      </div>
    </div>
  );
}
