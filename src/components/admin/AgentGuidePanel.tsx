"use client";

import { useState } from "react";
import { Bot, Check, Copy, Download } from "lucide-react";
import { AdminPremiumHeader } from "@/components/admin/AdminPremiumHeader";
import { HUB_CARD_WASH_TOP, HUB_ELEVATED_CARD_CLASS } from "@/lib/surfaces";
import { cn } from "@/lib/utils";

const AGENT_PROMPT = `When building or updating pages in this Next.js CMS Template:
1. Store ALL editable page text, headings, buttons, and image URLs inside data/cms-data.json (under "pages", "sections", "landing", "navigation", and "settings").
2. Use readCmsDb() / getSectionsByPageSlug(slug) from "@/lib/cms-store" in Server Components (or GET /api/cms/content) so every page renders live from the CMS.
3. Never hardcode final client text or images in JSX if the user should be able to edit them from /admin -> Page Sections, Pages, Landing Page, Navigation, or Media Library.`;

type Props = {
  counts: {
    pages: number;
    sections: number;
    media: number;
  };
};

export function AgentGuidePanel({ counts }: Props) {
  const [copied, setCopied] = useState(false);

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(AGENT_PROMPT);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  }

  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={Bot}
        title="AI Agent & CMS Guide"
        eyebrow="Automation"
        stats={[
          { label: "pages", value: counts.pages },
          { label: "sections", value: counts.sections },
          { label: "media", value: counts.media, tone: "live" },
        ]}
        actions={
          <a
            href="/api/admin/export"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-black shadow-[0_8px_18px_-10px_rgba(198,245,50,0.65)] transition-transform hover:scale-[1.02]"
          >
            <Download className="size-3.5" />
            Export Full JSON
          </a>
        }
      />

      {/* Live CMS Endpoints */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className={cn("rounded-2xl p-6", HUB_ELEVATED_CARD_CLASS)}>
          <h2 className="text-base font-semibold text-white">
            Live CMS Endpoints
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Current store: {counts.pages} pages &middot; {counts.sections}{" "}
            sections &middot; {counts.media} media files
          </p>
          <div className="mt-4 space-y-2.5 font-mono text-xs">
            {[
              { method: "GET", path: "/api/cms/content", desc: "Public read-only JSON of all live site content" },
              { method: "PUT", path: "/api/admin/sections", desc: "Update all page sections (text & images)" },
              { method: "PUT", path: "/api/admin/navigation", desc: "Update header & footer links" },
              { method: "POST", path: "/api/admin/pages", desc: "Create a new CMS page" },
              { method: "PUT", path: "/api/admin/landing", desc: "Update landing page hero & steps" },
              { method: "POST", path: "/api/admin/media", desc: "Upload images to Media Library" },
            ].map((ep) => (
              <div
                key={ep.path}
                className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#141414] px-3.5 py-2.5"
              >
                <div>
                  <span className="mr-2 rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                    {ep.method}
                  </span>
                  <span className="text-white">{ep.path}</span>
                  <p className="mt-1 font-sans text-[11px] text-white/50">
                    {ep.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Copyable Agent Prompt */}
        <div className={cn("flex flex-col rounded-2xl p-6", HUB_ELEVATED_CARD_CLASS)}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-white">
                AI Agent Instructions
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Paste into your AI agent prompt when generating a new site
              </p>
            </div>
            <button
              type="button"
              onClick={copyPrompt}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary hover:text-black"
            >
              {copied ? (
                <>
                  <Check className="size-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="size-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>
          <pre className="mt-4 flex-1 overflow-x-auto rounded-xl border border-white/[0.08] bg-[#141414] p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-white/80">
            {AGENT_PROMPT}
          </pre>
        </div>
      </div>
    </div>
  );
}
