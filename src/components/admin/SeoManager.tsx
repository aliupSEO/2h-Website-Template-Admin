"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Loader2,
  Save,
} from "lucide-react";
import { AdminPremiumHeader } from "@/components/admin/AdminPremiumHeader";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import {
  HUB_CARD_WASH_TOP,
  HUB_ELEVATED_CARD_CLASS,
  HUB_FIELD_CLASS,
} from "@/lib/surfaces";
import type { CmsPage, SiteSettings } from "@/lib/types";
import { cn } from "@/lib/utils";

type Props = {
  initialSettings: SiteSettings;
  pages: CmsPage[];
};

export function SeoManager({ initialSettings, pages }: Props) {
  const router = useRouter();
  const [seoTitle, setSeoTitle] = useState(initialSettings.seoTitle);
  const [seoDescription, setSeoDescription] = useState(
    initialSettings.seoDescription
  );
  const [ogImage, setOgImage] = useState(initialSettings.ogImage);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seoTitle, seoDescription, ogImage }),
      });
      if (res.ok) {
        setSaved(true);
        router.refresh();
        setTimeout(() => setSaved(false), 2500);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={Globe}
        title="SEO & Metadata"
        eyebrow="Search"
        stats={[
          { label: "pages", value: pages.length },
          {
            label: "indexed",
            value: pages.filter((p) => !p.noIndex).length,
            tone: "live",
          },
        ]}
        actions={
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-black shadow-[0_8px_18px_-10px_rgba(198,245,50,0.65)] transition-transform hover:scale-[1.02] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : saved ? (
              <Check className="size-3.5" />
            ) : (
              <Save className="size-3.5" />
            )}
            {saving ? "Saving..." : saved ? "Saved!" : "Save Global SEO"}
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div
          className={cn("space-y-4 rounded-2xl p-6 lg:col-span-7", HUB_ELEVATED_CARD_CLASS)}
        >
          <h2 className="text-base font-semibold text-white">
            Global Defaults
          </h2>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/70">
              Default Meta Title
            </label>
            <input
              type="text"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className={HUB_FIELD_CLASS}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/70">
              Default Meta Description
            </label>
            <textarea
              rows={3}
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className={cn(HUB_FIELD_CLASS, "h-auto py-3")}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/70">
              OpenGraph / Social Share Image
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={ogImage}
                onChange={(e) => setOgImage(e.target.value)}
                placeholder="/uploads/og-image.png"
                className={HUB_FIELD_CLASS}
              />
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="shrink-0 cursor-pointer rounded-xl border border-primary/30 bg-primary/10 px-4 text-xs font-semibold text-primary hover:bg-primary hover:text-black"
              >
                Pick Image
              </button>
            </div>
          </div>
        </div>

        {/* Google & Social Preview */}
        <div
          className={cn("space-y-4 rounded-2xl p-6 lg:col-span-5", HUB_ELEVATED_CARD_CLASS)}
        >
          <h2 className="text-base font-semibold text-white">
            Search Preview
          </h2>
          <div className="rounded-xl border border-white/[0.08] bg-[#141414] p-4">
            <p className="truncate text-xs text-primary">
              {initialSettings.siteUrl}
            </p>
            <p className="mt-1 line-clamp-1 text-base font-semibold text-white">
              {seoTitle || initialSettings.siteName}
            </p>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/60">
              {seoDescription || "Add a meta description for search engines."}
            </p>
          </div>
          {ogImage ? (
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#141414]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ogImage}
                alt="OG Preview"
                className="aspect-[1200/630] w-full object-cover"
              />
            </div>
          ) : (
            <div className="flex aspect-[1200/630] flex-col items-center justify-center rounded-xl border border-dashed border-white/12 bg-[#141414] text-white/35">
              <ImageIcon className="mb-1.5 size-6" />
              <span className="text-xs">No OG image set (1200×630)</span>
            </div>
          )}
        </div>
      </div>

      {/* Per-Page SEO Table */}
      <div className={cn("overflow-hidden rounded-2xl", HUB_ELEVATED_CARD_CLASS)}>
        <div className="border-b border-white/[0.08] px-6 py-4">
          <h2 className="text-base font-semibold text-white">
            Page SEO Overview ({pages.length})
          </h2>
        </div>
        {pages.length === 0 ? (
          <div className="p-8 text-center text-xs text-muted-foreground">
            No pages yet. Pages created in the CMS will appear here with their
            SEO status.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {pages.map((page) => (
              <div
                key={page.id}
                className="flex flex-wrap items-center justify-between gap-4 px-6 py-3.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-white">
                    {page.seoTitle || page.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-white/50">
                    /{page.slug} &middot;{" "}
                    {page.seoDescription || "Missing meta description"}
                  </p>
                </div>
                <Link
                  href={`/admin/pages/${page.id}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  Edit SEO
                  <ExternalLink className="size-3" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(item) => {
          setOgImage(item.url);
          setPickerOpen(false);
        }}
      />
    </div>
  );
}
