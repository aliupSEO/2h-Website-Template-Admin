"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Link2, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { AdminPremiumHeader } from "@/components/admin/AdminPremiumHeader";
import {
  HUB_CARD_WASH_TOP,
  HUB_ELEVATED_CARD_CLASS,
  HUB_FIELD_CLASS,
} from "@/lib/surfaces";
import type { NavigationConfig, NavLinkItem } from "@/lib/types";
import { cn } from "@/lib/utils";

type Props = {
  initialNavigation: NavigationConfig;
};

export function NavigationManager({ initialNavigation }: Props) {
  const router = useRouter();
  const [nav, setNav] = useState<NavigationConfig>(initialNavigation);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  function addLink(target: "headerLinks" | "footerLinks") {
    const item: NavLinkItem = {
      id: `${target}-${Date.now()}`,
      label: "New Link",
      href: "/",
      openInNewTab: false,
    };
    setNav((prev) => ({ ...prev, [target]: [...prev[target], item] }));
  }

  function updateLink(
    target: "headerLinks" | "footerLinks",
    index: number,
    patch: Partial<NavLinkItem>
  ) {
    setNav((prev) => ({
      ...prev,
      [target]: prev[target].map((item, i) =>
        i === index ? { ...item, ...patch } : item
      ),
    }));
  }

  function removeLink(target: "headerLinks" | "footerLinks", index: number) {
    setNav((prev) => ({
      ...prev,
      [target]: prev[target].filter((_, i) => i !== index),
    }));
  }

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      const res = await fetch("/api/admin/navigation", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nav),
      });
      if (!res.ok) {
        setError("Failed to save navigation.");
      } else {
        setSaved(true);
        router.refresh();
        setTimeout(() => setSaved(false), 2500);
      }
    } catch {
      setError("Network error while saving navigation.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={Link2}
        title="Navigation & Menus"
        eyebrow="Structure"
        stats={[
          { label: "header links", value: nav.headerLinks.length },
          { label: "footer links", value: nav.footerLinks.length },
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
            {saving ? "Saving..." : saved ? "Saved!" : "Save Navigation"}
          </button>
        }
      />

      {error ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Header Links */}
        <div className={cn("rounded-2xl p-6", HUB_ELEVATED_CARD_CLASS)}>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">
                Header Links
              </h2>
              <p className="text-xs text-muted-foreground">
                Top navigation bar links
              </p>
            </div>
            <button
              type="button"
              onClick={() => addLink("headerLinks")}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/12 bg-[#2a2a2a] px-3 py-1.5 text-xs font-medium text-white hover:border-primary/40 hover:text-primary"
            >
              <Plus className="size-3.5" />
              Add Link
            </button>
          </div>

          <div className="space-y-3">
            {nav.headerLinks.map((link, idx) => (
              <div
                key={link.id}
                className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#141414] p-2.5"
              >
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) =>
                    updateLink("headerLinks", idx, { label: e.target.value })
                  }
                  placeholder="Label"
                  className={cn(HUB_FIELD_CLASS, "h-9 text-xs")}
                />
                <input
                  type="text"
                  value={link.href}
                  onChange={(e) =>
                    updateLink("headerLinks", idx, { href: e.target.value })
                  }
                  placeholder="/contact"
                  className={cn(HUB_FIELD_CLASS, "h-9 text-xs")}
                />
                <button
                  type="button"
                  onClick={() => removeLink("headerLinks", idx)}
                  className="shrink-0 cursor-pointer rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                  aria-label="Remove link"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-5 grid gap-3 border-t border-white/[0.08] pt-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/70">
                Header CTA Label
              </label>
              <input
                type="text"
                value={nav.headerCtaLabel}
                onChange={(e) =>
                  setNav((p) => ({ ...p, headerCtaLabel: e.target.value }))
                }
                placeholder="Get in Touch"
                className={HUB_FIELD_CLASS}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/70">
                Header CTA Link
              </label>
              <input
                type="text"
                value={nav.headerCtaHref}
                onChange={(e) =>
                  setNav((p) => ({ ...p, headerCtaHref: e.target.value }))
                }
                placeholder="/contact"
                className={HUB_FIELD_CLASS}
              />
            </div>
          </div>
        </div>

        {/* Footer Links */}
        <div className={cn("rounded-2xl p-6", HUB_ELEVATED_CARD_CLASS)}>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">
                Footer Links
              </h2>
              <p className="text-xs text-muted-foreground">
                Legal, privacy, and quick links in the site footer
              </p>
            </div>
            <button
              type="button"
              onClick={() => addLink("footerLinks")}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/12 bg-[#2a2a2a] px-3 py-1.5 text-xs font-medium text-white hover:border-primary/40 hover:text-primary"
            >
              <Plus className="size-3.5" />
              Add Link
            </button>
          </div>

          <div className="space-y-3">
            {nav.footerLinks.map((link, idx) => (
              <div
                key={link.id}
                className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#141414] p-2.5"
              >
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) =>
                    updateLink("footerLinks", idx, { label: e.target.value })
                  }
                  placeholder="Label"
                  className={cn(HUB_FIELD_CLASS, "h-9 text-xs")}
                />
                <input
                  type="text"
                  value={link.href}
                  onChange={(e) =>
                    updateLink("footerLinks", idx, { href: e.target.value })
                  }
                  placeholder="/privacy"
                  className={cn(HUB_FIELD_CLASS, "h-9 text-xs")}
                />
                <button
                  type="button"
                  onClick={() => removeLink("footerLinks", idx)}
                  className="shrink-0 cursor-pointer rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                  aria-label="Remove link"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
