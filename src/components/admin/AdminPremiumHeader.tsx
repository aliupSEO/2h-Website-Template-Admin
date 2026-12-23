"use client";

import type { LucideIcon } from "lucide-react";
import { Search, X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type AdminHeaderStat = {
  label: string;
  value: number | string;
  tone?: "default" | "live";
};

type AdminPremiumHeaderProps = {
  icon: LucideIcon;
  title: string;
  eyebrow?: string;
  badgeLabel?: string;
  stats?: AdminHeaderStat[];
  actions?: ReactNode;
  searchQuery?: string;
  onSearchQueryChange?: (query: string) => void;
  searchPlaceholder?: string;
  filters?: ReactNode;
};

export function AdminPremiumHeader({
  icon: Icon,
  title,
  eyebrow = "Workspace",
  badgeLabel = "CMS",
  stats,
  actions,
  searchQuery,
  onSearchQueryChange,
  searchPlaceholder = "Search…",
  filters,
}: AdminPremiumHeaderProps) {
  const showControls = Boolean(onSearchQueryChange || filters);
  const hasQuery = Boolean(searchQuery && searchQuery.trim().length > 0);

  return (
    <section
      className={cn(
        "relative rounded-[1.75rem]",
        "bg-[linear-gradient(160deg,#181818_0%,#111111_45%,#141414_100%)]",
        "outline outline-1 outline-white/[0.12]"
      )}
    >
      {/* Ambient lime washes */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[1.75rem]"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_8%_-5%,rgba(198,245,50,0.16)_0%,transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_100%_100%,rgba(198,245,50,0.07)_0%,transparent_50%)]" />
      </div>

      <div className="relative flex flex-col gap-5 p-5 sm:gap-6 sm:p-6">
        {/* Top Row: Icon + Title + Stats + Actions */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div className="flex min-w-0 items-center gap-4 sm:gap-5">
            <span
              className={cn(
                "relative flex size-[3.5rem] shrink-0 items-center justify-center rounded-[1.25rem]",
                "bg-[linear-gradient(145deg,#f4ffa8_0%,#c6f532_40%,#8fc914_100%)] text-black",
                "shadow-[inset_0_1px_0_rgba(255,255,255,0.5),inset_0_-1px_0_rgba(0,0,0,0.12)]"
              )}
            >
              <span
                aria-hidden
                className="absolute inset-0 rounded-[1.25rem] bg-[radial-gradient(circle_at_28%_22%,rgba(255,255,255,0.5),transparent_55%)]"
              />
              <span
                aria-hidden
                className="absolute inset-[3px] rounded-[1.05rem] outline outline-1 outline-black/10"
              />
              <Icon className="relative size-6" strokeWidth={1.75} />
            </span>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold tracking-[0.16em] text-black uppercase">
                  <span className="size-1 rounded-full bg-black" />
                  {badgeLabel}
                </span>
                <span className="size-1 rounded-full bg-white/20" />
                <span className="text-[11px] font-medium tracking-[0.04em] text-white/45">
                  {eyebrow}
                </span>
              </div>

              <h1 className="mt-2 text-2xl leading-none font-semibold tracking-[-0.035em] text-white sm:text-3xl">
                {title}
              </h1>

              {stats && stats.length > 0 ? (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {stats.map((stat) => (
                    <span
                      key={stat.label}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                        stat.tone === "live"
                          ? "bg-primary text-black"
                          : "bg-white/[0.04] text-white/60 outline outline-1 outline-white/[0.09]"
                      )}
                    >
                      {stat.tone === "live" ? (
                        <span className="relative flex size-1.5">
                          <span className="absolute inset-0 animate-ping rounded-full bg-black/45" />
                          <span className="relative size-1.5 rounded-full bg-black" />
                        </span>
                      ) : null}
                      <span>{stat.value}</span>
                      <span
                        className={
                          stat.tone === "live"
                            ? "font-medium opacity-75"
                            : "font-normal text-white/40"
                        }
                      >
                        {stat.label}
                      </span>
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          {actions ? (
            <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
          ) : null}
        </div>

        {/* Bottom Row: Integrated Search + Filters */}
        {showControls ? (
          <div className="flex flex-col gap-3 border-t border-white/[0.08] pt-4 sm:flex-row sm:items-center sm:justify-between">
            {onSearchQueryChange ? (
              <div className="relative w-full sm:max-w-sm">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-white/40" />
                <input
                  type="text"
                  value={searchQuery ?? ""}
                  onChange={(e) => onSearchQueryChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="h-10 w-full rounded-xl bg-white/[0.04] pr-9 pl-10 text-xs text-white outline outline-1 outline-white/[0.1] placeholder:text-white/35 transition-colors focus:bg-white/[0.06] focus:outline-primary/60"
                />
                {hasQuery ? (
                  <button
                    type="button"
                    onClick={() => onSearchQueryChange("")}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-md p-1 text-white/45 hover:text-white"
                    aria-label="Clear search"
                  >
                    <X className="size-3.5" />
                  </button>
                ) : null}
              </div>
            ) : (
              <div />
            )}

            {filters ? (
              <div className="flex flex-wrap items-center gap-2">{filters}</div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
