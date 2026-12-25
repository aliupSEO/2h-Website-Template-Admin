"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Loader2,
  Plus,
  Save,
  Search,
  Trash2,
} from "lucide-react";
import { AdminPremiumHeader } from "@/components/admin/AdminPremiumHeader";
import { AdminSelect } from "@/components/admin/AdminSelect";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import {
  HUB_CARD_WASH_TOP,
  HUB_ELEVATED_CARD_CLASS,
  HUB_FIELD_CLASS,
} from "@/lib/surfaces";
import type { CmsPage, PageSection, SectionType } from "@/lib/types";
import { cn } from "@/lib/utils";

const SECTION_TYPES: { value: SectionType; label: string }[] = [
  { value: "hero", label: "Hero Banner" },
  { value: "text-image", label: "Text + Image" },
  { value: "features", label: "Features / Cards" },
  { value: "cta", label: "Call to Action" },
  { value: "gallery", label: "Gallery" },
  { value: "custom", label: "Custom Block" },
];

type Props = {
  initialSections: PageSection[];
  pages: CmsPage[];
};

export function SectionsManager({ initialSections, pages }: Props) {
  const router = useRouter();
  const [sections, setSections] = useState<PageSection[]>(initialSections);
  const [filterSlug, setFilterSlug] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(
    initialSections[0]?.id ?? null
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [pickerIndex, setPickerIndex] = useState<number | null>(null);

  const pageOptions = [
    { slug: "/", label: "Home (/)" },
    ...pages.map((p) => ({ slug: p.slug, label: `${p.title} (/${p.slug})` })),
  ];

  const filtered = sections
    .map((section, idx) => ({ section, idx }))
    .filter(({ section }) => {
      if (filterSlug !== "all" && section.pageSlug !== filterSlug) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        section.title.toLowerCase().includes(q) ||
        section.subtitle.toLowerCase().includes(q) ||
        section.body.toLowerCase().includes(q) ||
        section.key.toLowerCase().includes(q)
      );
    });

  function addSection() {
    const targetSlug = filterSlug === "all" ? "/" : filterSlug;
    const next: PageSection = {
      id: `sec-${Date.now()}`,
      pageSlug: targetSlug,
      key: `section-${sections.length + 1}`,
      type: "text-image",
      title: "New Section Heading",
      subtitle: "Section eyebrow or subtitle",
      body: "Edit this text from the Admin Panel and it will update on the live page.",
      imageUrl: "",
      imageAlt: "",
      ctaLabel: "",
      ctaHref: "",
      visible: true,
      order: sections.length,
      updatedAt: new Date().toISOString(),
    };
    setSections((prev) => [...prev, next]);
    setExpandedId(next.id);
  }

  function updateAt(index: number, patch: Partial<PageSection>) {
    setSections((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  }

  function removeAt(index: number) {
    setSections((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      const res = await fetch("/api/admin/sections", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sections }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error || "Failed to save sections.");
      } else {
        setSaved(true);
        router.refresh();
        setTimeout(() => setSaved(false), 2500);
      }
    } catch {
      setError("Network error while saving sections.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={LayoutGrid}
        title="Page Sections"
        eyebrow="Layout"
        stats={[
          { label: "total", value: sections.length },
          {
            label: "visible",
            value: sections.filter((s) => s.visible).length,
            tone: "live",
          },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={addSection}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-[#2a2a2a] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-primary/40 hover:text-primary"
            >
              <Plus className="size-3.5" />
              Add Section
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-black shadow-[0_8px_18px_-10px_rgba(198,245,50,0.65)] transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : saved ? (
                <Check className="size-3.5" />
              ) : (
                <Save className="size-3.5" />
              )}
              {saving ? "Saving..." : saved ? "Saved!" : "Save All Changes"}
            </button>
          </div>
        }
      />

      {/* Page Filter Pills + Search */}
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl px-6 py-4",
          HUB_ELEVATED_CARD_CLASS
        )}
      >
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-medium text-white/45">Page:</span>
            <button
              type="button"
              onClick={() => setFilterSlug("all")}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors",
                filterSlug === "all"
                  ? "bg-primary text-black"
                  : "bg-[#1a1a1a] text-white/70 hover:text-white"
              )}
            >
              All ({sections.length})
            </button>
            {pageOptions.map((opt) => {
              const count = sections.filter((s) => s.pageSlug === opt.slug).length;
              return (
                <button
                  key={opt.slug}
                  type="button"
                  onClick={() => setFilterSlug(opt.slug)}
                  className={cn(
                    "cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors",
                    filterSlug === opt.slug
                      ? "bg-primary text-black"
                      : "bg-[#1a1a1a] text-white/70 hover:text-white"
                  )}
                >
                  {opt.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sections..."
              className={cn(HUB_FIELD_CLASS, "h-9 pl-9 text-xs")}
            />
          </div>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      ) : null}

      {/* Sections List */}
      {filtered.length === 0 ? (
        <div
          className={cn(
            "flex flex-col items-center justify-center rounded-2xl px-6 py-14 text-center",
            HUB_ELEVATED_CARD_CLASS
          )}
        >
          <Layers className="mb-3 size-8 text-primary/70" />
          <p className="text-sm font-medium text-white">No sections yet</p>
          <p className="mt-1 max-w-md text-xs text-muted-foreground">
            Add a section here or let an AI agent register page sections in the
            CMS so you can edit every heading, paragraph, and image visually.
          </p>
          <button
            type="button"
            onClick={addSection}
            className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-black"
          >
            <Plus className="size-3.5" />
            Add First Section
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(({ section, idx }) => {
            const isOpen = expandedId === section.id;
            return (
              <div
                key={section.id}
                className={cn(
                  "overflow-hidden rounded-2xl transition-all",
                  HUB_ELEVATED_CARD_CLASS
                )}
              >
                {/* Collapsible Header Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : section.id)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                  >
                    <ChevronDown
                      className={cn(
                        "size-4 shrink-0 text-white/50 transition-transform duration-200",
                        isOpen ? "rotate-180 text-primary" : ""
                      )}
                    />
                    {section.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={section.imageUrl}
                        alt=""
                        className="size-9 shrink-0 rounded-lg border border-white/10 object-cover"
                      />
                    ) : null}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-white">
                          {section.title || "Untitled Section"}
                        </span>
                        <span className="rounded-md bg-primary/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
                          {section.pageSlug === "/" ? "/" : `/${section.pageSlug}`}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-white/45">
                        {section.subtitle || section.body || `#${section.key}`}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateAt(idx, { visible: !section.visible })
                      }
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                        section.visible
                          ? "border-primary/30 bg-primary/10 text-primary"
                          : "border-white/12 bg-[#1a1a1a] text-white/50"
                      )}
                    >
                      {section.visible ? (
                        <Eye className="size-3.5" />
                      ) : (
                        <EyeOff className="size-3.5" />
                      )}
                      {section.visible ? "Visible" : "Hidden"}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeAt(idx)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-[#1a1a1a] px-2.5 py-1 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/10"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>

                {/* Expanded Editor Body */}
                {isOpen ? (
                  <div className="grid gap-4 border-t border-white/[0.08] p-5 sm:p-6 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-8">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-white/70">
                        Page Slug
                      </label>
                      <input
                        type="text"
                        value={section.pageSlug}
                        onChange={(e) =>
                          updateAt(idx, { pageSlug: e.target.value })
                        }
                        placeholder="home or services"
                        className={HUB_FIELD_CLASS}
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-white/70">
                        Section Key
                      </label>
                      <input
                        type="text"
                        value={section.key}
                        onChange={(e) => updateAt(idx, { key: e.target.value })}
                        placeholder="hero-main"
                        className={HUB_FIELD_CLASS}
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-white/70">
                        Layout Type
                      </label>
                      <AdminSelect
                        value={section.type}
                        onChange={(val) => updateAt(idx, { type: val })}
                        options={SECTION_TYPES}
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-white/70">
                        Heading / Title
                      </label>
                      <input
                        type="text"
                        value={section.title}
                        onChange={(e) =>
                          updateAt(idx, { title: e.target.value })
                        }
                        placeholder="Section heading"
                        className={HUB_FIELD_CLASS}
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-white/70">
                        Subtitle / Eyebrow
                      </label>
                      <input
                        type="text"
                        value={section.subtitle}
                        onChange={(e) =>
                          updateAt(idx, { subtitle: e.target.value })
                        }
                        placeholder="Optional eyebrow text"
                        className={HUB_FIELD_CLASS}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-white/70">
                      Body Text
                    </label>
                    <textarea
                      rows={3}
                      value={section.body}
                      onChange={(e) => updateAt(idx, { body: e.target.value })}
                      placeholder="Write or edit the section copy..."
                      className={cn(HUB_FIELD_CLASS, "h-auto py-3")}
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-white/70">
                        Button Label
                      </label>
                      <input
                        type="text"
                        value={section.ctaLabel}
                        onChange={(e) =>
                          updateAt(idx, { ctaLabel: e.target.value })
                        }
                        placeholder="Learn More"
                        className={HUB_FIELD_CLASS}
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-white/70">
                        Button Link
                      </label>
                      <input
                        type="text"
                        value={section.ctaHref}
                        onChange={(e) =>
                          updateAt(idx, { ctaHref: e.target.value })
                        }
                        placeholder="/contact"
                        className={HUB_FIELD_CLASS}
                      />
                    </div>
                  </div>
                </div>

                {/* Image Picker Column */}
                <div className="flex flex-col justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#141414] p-4 lg:col-span-4">
                  <div>
                    <label className="mb-2 block text-xs font-medium text-white/70">
                      Section Image
                    </label>
                    {section.imageUrl ? (
                      <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-white/10 bg-black">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={section.imageUrl}
                          alt={section.imageAlt || section.title}
                          className="size-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-[16/10] flex-col items-center justify-center rounded-lg border border-dashed border-white/12 bg-[#1a1a1a] text-white/35">
                        <ImageIcon className="mb-1.5 size-6" />
                        <span className="text-xs">No image selected</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <input
                      type="text"
                      value={section.imageUrl}
                      onChange={(e) =>
                        updateAt(idx, { imageUrl: e.target.value })
                      }
                      placeholder="Image URL or pick from library"
                      className={cn(HUB_FIELD_CLASS, "h-9 text-xs")}
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setPickerIndex(idx)}
                        className="flex-1 cursor-pointer rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-black"
                      >
                        Choose from Media
                      </button>
                      {section.imageUrl ? (
                        <button
                          type="button"
                          onClick={() => updateAt(idx, { imageUrl: "" })}
                          className="cursor-pointer rounded-lg border border-white/10 px-3 py-2 text-xs text-white/60 hover:text-white"
                        >
                          Clear
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      <MediaPickerModal
        open={pickerIndex !== null}
        onClose={() => setPickerIndex(null)}
        onSelect={(item) => {
          if (pickerIndex !== null) {
            updateAt(pickerIndex, {
              imageUrl: item.url,
              imageAlt: item.alt || item.originalName,
            });
          }
          setPickerIndex(null);
        }}
      />
    </div>
  );
}
