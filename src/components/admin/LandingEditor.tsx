"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import { AdminPremiumHeader } from "@/components/admin/AdminPremiumHeader";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { HUB_ELEVATED_CARD_CLASS, HUB_FIELD_CLASS } from "@/lib/surfaces";
import type { LandingConfig } from "@/lib/types";
import { cn } from "@/lib/utils";

type LandingEditorProps = {
  initialLanding: LandingConfig;
};

export function LandingEditor({ initialLanding }: LandingEditorProps) {
  const [form, setForm] = useState<LandingConfig>(initialLanding);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleFeatureChange = (
    index: number,
    key: "title" | "description",
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.map((f, i) =>
        i === index ? { ...f, [key]: value } : f
      ),
    }));
  };

  const addFeature = () => {
    setForm((prev) => ({
      ...prev,
      features: [
        ...prev.features,
        {
          id: `feat-${Date.now()}`,
          title: "New Highlight",
          description: "Describe a key strength or upcoming launch detail.",
        },
      ],
    }));
  };

  const removeFeature = (index: number) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/admin/landing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        setError("Failed to save landing page changes.");
      } else {
        setMessage("Temporary landing page updated live.");
      }
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <AdminPremiumHeader
        icon={Sparkles}
        title="Landing Page"
        eyebrow="Homepage"
        actions={
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/14 bg-[#2a2a2a] px-4 py-2 text-xs font-medium text-white hover:border-white/25"
            >
              Preview Home
              <ExternalLink className="size-3.5" />
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-black shadow-[0_8px_18px_-10px_rgba(198,245,50,0.65)] transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Save className="size-3.5" />
              )}
              Save Landing Page
            </button>
          </div>
        }
      />

      {message ? (
        <div className="rounded-xl border border-primary/35 bg-primary/10 px-4 py-3 text-sm text-primary">
          {message}
        </div>
      ) : null}
      {error ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      ) : null}

      {/* Hero Section */}
      <div className={cn("space-y-4 rounded-2xl p-6", HUB_ELEVATED_CARD_CLASS)}>
        <h2 className="text-base font-semibold text-white">Hero Section</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-white/75">
              Status Pill
            </label>
            <input
              type="text"
              value={form.statusLabel}
              onChange={(e) => setForm({ ...form, statusLabel: e.target.value })}
              placeholder="Launching Soon"
              className={HUB_FIELD_CLASS}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-white/75">
              Announcement Badge
            </label>
            <input
              type="text"
              value={form.badge}
              onChange={(e) => setForm({ ...form, badge: e.target.value })}
              placeholder="New Website In Progress"
              className={HUB_FIELD_CLASS}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-white/75">
            Headline
          </label>
          <input
            type="text"
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            className={HUB_FIELD_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-white/75">
            Subheadline
          </label>
          <textarea
            rows={3}
            value={form.subheadline}
            onChange={(e) => setForm({ ...form, subheadline: e.target.value })}
            className="w-full rounded-xl bg-[#141414] p-3.5 text-sm text-white outline outline-1 outline-white/[0.12] focus:outline-primary/60"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-white/75">
              Primary Button Label
            </label>
            <input
              type="text"
              value={form.primaryCtaLabel}
              onChange={(e) =>
                setForm({ ...form, primaryCtaLabel: e.target.value })
              }
              className={HUB_FIELD_CLASS}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-white/75">
              Primary Button Link
            </label>
            <input
              type="text"
              value={form.primaryCtaHref}
              onChange={(e) =>
                setForm({ ...form, primaryCtaHref: e.target.value })
              }
              placeholder="/about"
              className={HUB_FIELD_CLASS}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-white/75">
              Secondary Button Label
            </label>
            <input
              type="text"
              value={form.secondaryCtaLabel}
              onChange={(e) =>
                setForm({ ...form, secondaryCtaLabel: e.target.value })
              }
              className={HUB_FIELD_CLASS}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-white/75">
              Secondary Button Link
            </label>
            <input
              type="text"
              value={form.secondaryCtaHref}
              onChange={(e) =>
                setForm({ ...form, secondaryCtaHref: e.target.value })
              }
              placeholder="#contact"
              className={HUB_FIELD_CLASS}
            />
          </div>
        </div>

        {/* Hero Image */}
        <div className="space-y-2 pt-2">
          <label className="block text-xs font-medium text-white/75">
            Hero Showcase Image (Optional)
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/14 bg-[#2a2a2a] px-4 py-2.5 text-xs font-medium text-white hover:border-primary/40 hover:text-primary"
            >
              <ImageIcon className="size-4" />
              {form.heroImage ? "Change Hero Image" : "Select from Media Library"}
            </button>
            {form.heroImage ? (
              <button
                type="button"
                onClick={() => setForm({ ...form, heroImage: "" })}
                className="cursor-pointer rounded-xl border border-white/10 px-3 py-2 text-xs text-white/60 hover:text-red-400"
              >
                Remove
              </button>
            ) : null}
          </div>
          {form.heroImage ? (
            <div className="mt-2 max-w-md overflow-hidden rounded-xl border border-white/10 bg-[#141414]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.heroImage}
                alt="Hero preview"
                className="max-h-48 w-full object-cover"
              />
            </div>
          ) : null}
        </div>
      </div>

      {/* Feature Cards */}
      <div className={cn("space-y-4 rounded-2xl p-6", HUB_ELEVATED_CARD_CLASS)}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-white">
              Feature Highlights
            </h2>
            <p className="text-xs text-muted-foreground">
              Cards displayed below the hero section.
            </p>
          </div>
          <button
            type="button"
            onClick={addFeature}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/14 bg-[#2a2a2a] px-3.5 py-1.5 text-xs font-medium text-white hover:border-primary/40 hover:text-primary"
          >
            <Plus className="size-3.5" />
            Add Card
          </button>
        </div>

        <div className="space-y-3">
          {form.features.map((feat, idx) => (
            <div
              key={feat.id || idx}
              className="rounded-xl border border-white/[0.08] bg-[#141414] p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-medium text-primary">
                  Highlight #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeFeature(idx)}
                  className="cursor-pointer rounded-lg p-1 text-white/45 hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={feat.title}
                  onChange={(e) =>
                    handleFeatureChange(idx, "title", e.target.value)
                  }
                  placeholder="Title"
                  className={cn(HUB_FIELD_CLASS, "h-10 bg-[#1e1e1e] text-xs")}
                />
                <input
                  type="text"
                  value={feat.description}
                  onChange={(e) =>
                    handleFeatureChange(idx, "description", e.target.value)
                  }
                  placeholder="Short description"
                  className={cn(HUB_FIELD_CLASS, "h-10 bg-[#1e1e1e] text-xs")}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Contact Block */}
      <div className={cn("space-y-4 rounded-2xl p-6", HUB_ELEVATED_CARD_CLASS)}>
        <h2 className="text-base font-semibold text-white">Contact CTA Section</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-white/75">
              Section Title
            </label>
            <input
              type="text"
              value={form.contactTitle}
              onChange={(e) =>
                setForm({ ...form, contactTitle: e.target.value })
              }
              className={HUB_FIELD_CLASS}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-white/75">
              Contact Email
            </label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) =>
                setForm({ ...form, contactEmail: e.target.value })
              }
              className={HUB_FIELD_CLASS}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-white/75">
            Subtitle
          </label>
          <textarea
            rows={2}
            value={form.contactSubtitle}
            onChange={(e) =>
              setForm({ ...form, contactSubtitle: e.target.value })
            }
            className="w-full rounded-xl bg-[#141414] p-3.5 text-sm text-white outline outline-1 outline-white/[0.12] focus:outline-primary/60"
          />
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(item) => setForm({ ...form, heroImage: item.url })}
        selectedUrl={form.heroImage}
      />
    </form>
  );
}
