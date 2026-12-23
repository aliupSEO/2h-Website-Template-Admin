"use client";

import { useMemo } from "react";
import { CheckCircle2, Wand2, XCircle } from "lucide-react";
import { getSeoReport, stripHtml } from "@/lib/seo-score";
import { HUB_ELEVATED_CARD_CLASS, HUB_FIELD_CLASS } from "@/lib/surfaces";
import { cn } from "@/lib/utils";

export interface RankMathSeoPanelProps {
  pageTitle: string;
  slug: string;
  contentHtml: string;
  coverImage?: string;
  seoTitle: string;
  seoDescription: string;
  focusKeyword: string;
  canonicalUrl: string;
  noIndex: boolean;
  readOnly?: boolean;
  onSeoTitleChange?: (value: string) => void;
  onSeoDescriptionChange?: (value: string) => void;
  onFocusKeywordChange?: (value: string) => void;
  onCanonicalUrlChange?: (value: string) => void;
  onNoIndexChange?: (value: boolean) => void;
}

export function RankMathSeoPanel({
  pageTitle,
  slug,
  contentHtml,
  seoTitle,
  seoDescription,
  focusKeyword,
  readOnly = false,
  onSeoTitleChange,
  onSeoDescriptionChange,
  onFocusKeywordChange,
}: RankMathSeoPanelProps) {
  const report = useMemo(
    () => getSeoReport({ pageTitle, seoTitle, seoDescription, focusKeyword, content: contentHtml }),
    [pageTitle, seoTitle, seoDescription, focusKeyword, contentHtml]
  );
  const {
    title: effectiveTitle,
    description: effectiveDesc,
    checks,
    passedCount,
    score,
    label: scoreLabel,
    color: scoreRingColor,
  } = report;

  const ringCircumference = 2 * Math.PI * 16;
  const ringOffset = ringCircumference * (1 - score / 100);

  const handleAutoFill = () => {
    if (readOnly) return;
    if (!seoTitle.trim() && pageTitle.trim()) {
      onSeoTitleChange?.(pageTitle.trim().slice(0, 60));
    }
    if (!seoDescription.trim()) {
      const generated = (stripHtml(contentHtml) || pageTitle || "").slice(0, 155).trim();
      if (generated) {
        onSeoDescriptionChange?.(
          generated.length === 155 ? `${generated}...` : generated
        );
      }
    }
    if (!focusKeyword.trim() && pageTitle.trim()) {
      onFocusKeywordChange?.(
        pageTitle
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, "")
          .split(/\s+/)
          .slice(0, 3)
          .join(" ")
      );
    }
  };

  return (
    <div className={cn("overflow-hidden rounded-[1.5rem] border border-white/[0.1]", HUB_ELEVATED_CARD_CLASS)}>
      {/* Header */}
      <div className="border-b border-white/[0.08] bg-[#1a1a1a] p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative flex size-12 shrink-0 items-center justify-center">
              <svg className="size-12 -rotate-90" viewBox="0 0 40 40">
                <circle
                  cx="20"
                  cy="20"
                  r="16"
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="3.5"
                />
                <circle
                  cx="20"
                  cy="20"
                  r="16"
                  fill="none"
                  stroke={scoreRingColor}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-300"
                />
              </svg>
              <span className="absolute font-mono text-xs font-bold text-white">
                {score}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-white">SEO Score</h2>
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                  style={{
                    backgroundColor: scoreRingColor,
                    color: score >= 50 ? "#0a0a0a" : "#ffffff",
                  }}
                >
                  {scoreLabel}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-white/45">
                {passedCount} of {checks.length} checks passed
              </p>
            </div>
          </div>

          {!readOnly ? (
            <button
              type="button"
              onClick={handleAutoFill}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/12 bg-[#141414] px-2.5 py-1 text-[11px] font-medium text-white/80 transition-colors hover:border-primary/45 hover:text-primary"
            >
              <Wand2 className="size-3 text-primary" />
              Auto-Fill
            </button>
          ) : null}
        </div>

        {/* Score bar */}
        <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${score}%`, backgroundColor: scoreRingColor }}
          />
        </div>
      </div>

      {/* Body */}
      <div className="space-y-4 p-4">
        {/* Authentic Google SERP Preview */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#121212] p-3.5">
          <div className="flex items-center gap-2">
            <span className="flex size-5 items-center justify-center rounded-full bg-white/[0.08] text-[10px] font-bold text-white/70">
              G
            </span>
            <p className="truncate font-mono text-[10px] text-white/45">
              yoursite.com/{slug}
            </p>
          </div>
          <p className="mt-1.5 line-clamp-1 text-sm font-semibold text-[#8ab4f8]">
            {effectiveTitle}
          </p>
          <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-white/60">
            {effectiveDesc || "Add a short description for Google search."}
          </p>
        </div>

        {/* Focus Keyword */}
        <div className="space-y-1.5">
          <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-white/45">
            Focus Keyword
          </label>
          {readOnly ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {focusKeyword ? (
                <span className="inline-flex items-center rounded-full bg-primary px-3 py-1 text-xs font-bold text-black">
                  {focusKeyword}
                </span>
              ) : (
                <span className="text-xs text-white/35">Not set</span>
              )}
            </div>
          ) : (
            <input
              type="text"
              value={focusKeyword}
              onChange={(e) => onFocusKeywordChange?.(e.target.value)}
              placeholder="e.g. web design agency"
              className={cn(HUB_FIELD_CLASS, "h-9 text-xs")}
            />
          )}
        </div>

        {/* SEO Title */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/45">SEO Title</label>
            <span
              className={cn(
                "font-mono text-[10px] font-bold",
                effectiveTitle.length > 60
                  ? "text-red-400"
                  : effectiveTitle.length >= 25
                    ? "text-primary"
                    : "text-white/45"
              )}
            >
              {effectiveTitle.length}/60
            </span>
          </div>
          {readOnly ? (
            <div className="rounded-xl border border-white/[0.08] bg-[#141414] px-3 py-2.5 text-xs leading-relaxed text-white/90">
              {seoTitle || pageTitle || <span className="text-white/35">Not set</span>}
            </div>
          ) : (
            <input
              type="text"
              value={seoTitle}
              onChange={(e) => onSeoTitleChange?.(e.target.value)}
              placeholder={pageTitle || "Page title for Google"}
              className={cn(HUB_FIELD_CLASS, "h-9 text-xs")}
            />
          )}
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${Math.min(100, Math.round((effectiveTitle.length / 60) * 100))}%`,
                backgroundColor:
                  effectiveTitle.length > 60
                    ? "#ef4444"
                    : effectiveTitle.length >= 25
                      ? "#c6f532"
                      : "#f59e0b",
              }}
            />
          </div>
        </div>

        {/* Meta Description */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/45">
              Meta Description
            </label>
            <span
              className={cn(
                "font-mono text-[10px] font-bold",
                effectiveDesc.length > 160
                  ? "text-red-400"
                  : effectiveDesc.length >= 100
                    ? "text-primary"
                    : "text-white/45"
              )}
            >
              {effectiveDesc.length}/160
            </span>
          </div>
          {readOnly ? (
            <div className="rounded-xl border border-white/[0.08] bg-[#141414] px-3 py-2.5 text-xs leading-relaxed text-white/80">
              {seoDescription || <span className="text-white/35">Not set</span>}
            </div>
          ) : (
            <textarea
              rows={3}
              value={seoDescription}
              onChange={(e) => onSeoDescriptionChange?.(e.target.value)}
              placeholder="Short summary for Google search..."
              className="w-full rounded-xl bg-[#141414] p-2.5 text-xs text-white outline outline-1 outline-white/[0.12] placeholder:text-white/35 focus:outline-primary/60"
            />
          )}
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${Math.min(100, Math.round((effectiveDesc.length / 160) * 100))}%`,
                backgroundColor:
                  effectiveDesc.length > 160
                    ? "#ef4444"
                    : effectiveDesc.length >= 100
                      ? "#c6f532"
                      : "#f59e0b",
              }}
            />
          </div>
        </div>

        {/* SEO Checklist */}
        <details open={readOnly} className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141414]">
          <summary className="flex cursor-pointer list-none items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-white">
            <span>SEO Checklist</span>
            <span className="rounded-full bg-[#242424] px-2 py-0.5 font-mono text-[10px] font-bold text-primary">
              {passedCount}/{checks.length}
            </span>
          </summary>
          <div className="divide-y divide-white/[0.05] border-t border-white/[0.06]">
            {checks.map((check) => (
              <div
                key={check.id}
                className="flex items-center justify-between gap-2 px-3.5 py-2 text-[11px]"
              >
                <div className="flex min-w-0 items-center gap-2">
                  {check.passed ? (
                    <CheckCircle2 className="size-3.5 shrink-0 text-primary" />
                  ) : (
                    <XCircle className="size-3.5 shrink-0 text-red-400" />
                  )}
                  <span
                    className={cn(
                      "truncate",
                      check.passed ? "text-white/85" : "text-white/45"
                    )}
                  >
                    {check.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </details>
      </div>
    </div>
  );
}
