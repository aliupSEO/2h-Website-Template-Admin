"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Download,
  Globe,
  Image as ImageIcon,
  Loader2,
  Palette,
  Save,
  Settings,
  Shield,
  Upload,
} from "lucide-react";
import { AdminPremiumHeader } from "@/components/admin/AdminPremiumHeader";
import { ColorPickerPopover } from "@/components/admin/ColorPickerPopover";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import {
  HUB_ELEVATED_CARD_CLASS,
  HUB_ELEVATED_INSET_CLASS,
  HUB_FIELD_CLASS,
} from "@/lib/surfaces";
import type { SiteSettings } from "@/lib/types";
import { cn } from "@/lib/utils";

type SettingsManagerProps = {
  initialSettings: SiteSettings;
  initialAdmin: { email: string; name: string };
};

type SettingsTab = "general" | "branding" | "seo" | "account";

export function SettingsManager({
  initialSettings,
  initialAdmin,
}: SettingsManagerProps) {
  const router = useRouter();
  const [tab, setTab] = useState<SettingsTab>("general");
  const tabTrackRef = useRef<HTMLDivElement>(null);
  const tabBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number }>({
    left: 4,
    width: 96,
  });

  useEffect(() => {
    const updatePill = () => {
      const btn = tabBtnRefs.current[tab];
      const track = tabTrackRef.current;
      if (!btn || !track) return;
      const trackRect = track.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      setPillStyle({
        left: btnRect.left - trackRect.left,
        width: btnRect.width,
      });
    };
    updatePill();
    window.addEventListener("resize", updatePill);
    return () => window.removeEventListener("resize", updatePill);
  }, [tab]);
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);

  // Account fields
  const [adminName, setAdminName] = useState(initialAdmin.name);
  const [adminEmail, setAdminEmail] = useState(initialAdmin.email);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [pickerTarget, setPickerTarget] = useState<
    "logo" | "favicon" | "og" | null
  >(null);
  const [uploadingBrand, setUploadingBrand] = useState<
    "logo" | "favicon" | null
  >(null);
  const [logoPreviewBg, setLogoPreviewBg] = useState<"dark" | "light">("dark");
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleBrandUpload = async (
    target: "logo" | "favicon",
    files: FileList | null
  ) => {
    const file = files?.[0];
    if (!file) return;
    setUploadingBrand(target);
    setError("");
    setMessage("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append(
        "alt",
        target === "logo" ? `${settings.siteName} Logo` : `${settings.siteName} Favicon`
      );
      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        item?: { url: string };
        error?: string;
      };
      if (!res.ok || !data.item?.url) {
        setError(data.error ?? "Upload failed.");
        return;
      }
      if (target === "logo") {
        setSettings((prev) => ({ ...prev, logoUrl: data.item!.url }));
      } else {
        setSettings((prev) => ({ ...prev, faviconUrl: data.item!.url }));
      }
      setMessage(
        `${target === "logo" ? "Logo" : "Favicon"} uploaded. Click Save Settings to apply.`
      );
    } catch {
      setError("Network error while uploading.");
    } finally {
      setUploadingBrand(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const payload: Record<string, unknown> = { settings };
      if (tab === "account") {
        payload.account = {
          name: adminName,
          email: adminEmail,
          ...(newPassword
            ? { currentPassword, newPassword }
            : {}),
        };
      }

      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not save settings.");
      } else {
        setMessage("Settings saved successfully.");
        setCurrentPassword("");
        setNewPassword("");
        router.refresh();
      }
    } catch {
      setError("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleImportJson = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setImporting(true);
    setMessage("");
    setError("");
    try {
      const text = await files[0].text();
      const parsed = JSON.parse(text);
      const res = await fetch("/api/admin/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Failed to import template JSON.");
      } else {
        setMessage("Template JSON imported! Reloading site data...");
        router.refresh();
        window.location.reload();
      }
    } catch {
      setError("Invalid JSON file selected.");
    } finally {
      setImporting(false);
    }
  };

  const tabs: { id: SettingsTab; label: string; icon: typeof Settings }[] = [
    { id: "general", label: "General", icon: Settings },
    { id: "branding", label: "Branding & Theme", icon: Palette },
    { id: "seo", label: "Social Links", icon: Globe },
    { id: "account", label: "Account & Template", icon: Shield },
  ];

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <AdminPremiumHeader
        icon={Settings}
        title="Site Settings"
        eyebrow="Configuration"
        actions={
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-black shadow-[0_8px_18px_-10px_rgba(198,245,50,0.65)] transition-transform hover:scale-[1.02] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Save className="size-3.5" />
            )}
            Save Settings
          </button>
        }
        filters={
          <div
            ref={tabTrackRef}
            className="relative inline-flex flex-wrap items-center gap-0.5 rounded-full bg-[#222222] p-1 shadow-[inset_0_1px_3px_rgba(0,0,0,0.35)] outline outline-1 outline-white/[0.1] backdrop-blur-md"
          >
            {/* Liquid sliding pill */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-gradient-to-b from-[#dcff63] via-primary to-[#a8d91d] shadow-[inset_0_1px_1px_rgba(255,255,255,0.75),0_8px_24px_-6px_rgba(198,245,50,0.75)]"
              style={{
                transform: `translate3d(${pillStyle.left}px, 0, 0)`,
                width: `${pillStyle.width}px`,
                transition:
                  "transform 440ms cubic-bezier(0.22, 1.35, 0.36, 1), width 380ms cubic-bezier(0.22, 1.35, 0.36, 1)",
              }}
            />
            {tabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    tabBtnRefs.current[item.id] = el;
                  }}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setMessage("");
                    setError("");
                  }}
                  className={cn(
                    "relative z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-colors duration-200",
                    active
                      ? "font-semibold text-black"
                      : "text-white/60 hover:text-white"
                  )}
                >
                  <Icon className="size-3.5" />
                  {item.label}
                </button>
              );
            })}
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

      {/* General Tab */}
      {tab === "general" ? (
        <div className={cn("space-y-6 rounded-2xl p-6", HUB_ELEVATED_CARD_CLASS)}>
          <div className="border-b border-white/[0.06] pb-4">
            <h2 className="text-base font-semibold text-white">
              General Settings
            </h2>
            <p className="mt-0.5 text-xs text-white/50">
              Manage your site&apos;s core identity, public URL, contact email, and visibility controls.
            </p>
          </div>

          {/* Site Identity & Contact Card */}
          <div className={cn("space-y-5 rounded-2xl p-5", HUB_ELEVATED_INSET_CLASS)}>
            <div>
              <h3 className="text-sm font-semibold text-white">
                Site Identity &amp; Contact
              </h3>
              <p className="mt-0.5 text-xs text-white/45">
                Used in the header, footer, browser title, and contact links across your website.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-white/75">
                  Site Name
                </label>
                <input
                  type="text"
                  value={settings.siteName}
                  onChange={(e) =>
                    setSettings({ ...settings, siteName: e.target.value })
                  }
                  placeholder="Your Brand Name"
                  className={HUB_FIELD_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-white/75">
                  Tagline
                </label>
                <input
                  type="text"
                  value={settings.tagline}
                  onChange={(e) =>
                    setSettings({ ...settings, tagline: e.target.value })
                  }
                  placeholder="Short one-line description"
                  className={HUB_FIELD_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-white/75">
                  Site URL
                </label>
                <input
                  type="url"
                  value={settings.siteUrl}
                  onChange={(e) =>
                    setSettings({ ...settings, siteUrl: e.target.value })
                  }
                  placeholder="https://example.com"
                  className={HUB_FIELD_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-white/75">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={settings.contactEmail}
                  onChange={(e) =>
                    setSettings({ ...settings, contactEmail: e.target.value })
                  }
                  placeholder="hello@example.com"
                  className={HUB_FIELD_CLASS}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-white/75">
                Footer Copyright Text
              </label>
              <input
                type="text"
                value={settings.footerText}
                onChange={(e) =>
                  setSettings({ ...settings, footerText: e.target.value })
                }
                placeholder="© 2026 Your Company. All rights reserved."
                className={HUB_FIELD_CLASS}
              />
            </div>
          </div>

          {/* Site Controls Card */}
          <div className={cn("space-y-4 rounded-2xl p-5", HUB_ELEVATED_INSET_CLASS)}>
            <div>
              <h3 className="text-sm font-semibold text-white">
                Site Controls
              </h3>
              <p className="mt-0.5 text-xs text-white/45">
                Toggle public site availability and quick admin access.
              </p>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <button
                type="button"
                role="switch"
                aria-checked={settings.maintenanceMode}
                onClick={() =>
                  setSettings({
                    ...settings,
                    maintenanceMode: !settings.maintenanceMode,
                  })
                }
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-white/[0.1] bg-[#1f1f1f] px-4 py-3.5 text-left transition-colors hover:border-white/20"
                )}
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-white">
                      Maintenance Mode
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        settings.maintenanceMode
                          ? "bg-primary text-black"
                          : "bg-[#2b2b2b] text-white/60"
                      )}
                    >
                      {settings.maintenanceMode ? "On" : "Off"}
                    </span>
                  </div>
                  <p className="text-[11px] text-white/45">
                    Show a temporary maintenance screen on /
                  </p>
                </div>
                <span
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200",
                    settings.maintenanceMode ? "bg-primary" : "bg-white/15"
                  )}
                >
                  <span
                    className={cn(
                      "size-5 rounded-full bg-black shadow-sm transition-transform duration-200",
                      settings.maintenanceMode
                        ? "translate-x-5"
                        : "translate-x-0 bg-white/80"
                    )}
                  />
                </span>
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={settings.showAdminLink}
                onClick={() =>
                  setSettings({
                    ...settings,
                    showAdminLink: !settings.showAdminLink,
                  })
                }
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-white/[0.1] bg-[#1f1f1f] px-4 py-3.5 text-left transition-colors hover:border-white/20"
                )}
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-white">
                      Show Admin Link in Footer
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        settings.showAdminLink
                          ? "bg-primary text-black"
                          : "bg-[#2b2b2b] text-white/60"
                      )}
                    >
                      {settings.showAdminLink ? "Visible" : "Hidden"}
                    </span>
                  </div>
                  <p className="text-[11px] text-white/45">
                    Display a quick /admin link in the public footer
                  </p>
                </div>
                <span
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200",
                    settings.showAdminLink ? "bg-primary" : "bg-white/15"
                  )}
                >
                  <span
                    className={cn(
                      "size-5 rounded-full bg-black shadow-sm transition-transform duration-200",
                      settings.showAdminLink
                        ? "translate-x-5"
                        : "translate-x-0 bg-white/80"
                    )}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Branding & Theme Tab */}
      {tab === "branding" ? (
        <div className={cn("space-y-6 rounded-2xl p-6", HUB_ELEVATED_CARD_CLASS)}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-4">
            <div>
              <h2 className="text-base font-semibold text-white">
                Branding &amp; Theme
              </h2>
              <p className="mt-0.5 text-xs text-white/50">
                Upload your brand logo, browser tab favicon, and customize your site&apos;s accent color.
              </p>
            </div>
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] font-medium text-white/60">
              Live Preview Enabled
            </span>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {/* Site Logo Card */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[linear-gradient(165deg,#2a2a2a_0%,#222_100%)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-white">
                    Site Logo
                  </label>
                  <p className="text-xs text-white/45">
                    Shown in your header &amp; navigation. Transparent SVG or PNG works best.
                  </p>
                </div>
                <div className="inline-flex shrink-0 rounded-full border border-white/10 bg-[#18181b] p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setLogoPreviewBg("dark")}
                    className={cn(
                      "cursor-pointer rounded-full px-2.5 py-0.5 font-medium transition-colors",
                      logoPreviewBg === "dark"
                        ? "bg-white/15 text-white"
                        : "text-white/45 hover:text-white"
                    )}
                  >
                    Dark
                  </button>
                  <button
                    type="button"
                    onClick={() => setLogoPreviewBg("light")}
                    className={cn(
                      "cursor-pointer rounded-full px-2.5 py-0.5 font-medium transition-colors",
                      logoPreviewBg === "light"
                        ? "bg-white text-black"
                        : "text-white/45 hover:text-white"
                    )}
                  >
                    Light
                  </button>
                </div>
              </div>

              <div
                className={cn(
                  "flex h-28 items-center justify-center rounded-xl border border-dashed px-4 transition-colors",
                  logoPreviewBg === "dark"
                    ? "border-white/12 bg-[#1f1f1f]"
                    : "border-black/15 bg-[#f5f5f4]"
                )}
              >
                {settings.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={settings.logoUrl}
                    alt="Site Logo"
                    className="max-h-14 w-auto max-w-[15rem] object-contain"
                  />
                ) : (
                  <div
                    className={cn(
                      "flex flex-col items-center gap-1.5",
                      logoPreviewBg === "dark" ? "text-white/35" : "text-black/40"
                    )}
                  >
                    <ImageIcon className="size-5" />
                    <span className="text-xs font-medium">No logo uploaded yet</span>
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-black transition-opacity hover:opacity-90">
                    {uploadingBrand === "logo" ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Upload className="size-3.5" />
                    )}
                    {uploadingBrand === "logo" ? "Uploading..." : "Upload Logo"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploadingBrand !== null}
                      onChange={(e) => handleBrandUpload("logo", e.target.files)}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setPickerTarget("logo")}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/14 bg-[#1c1c20] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-primary/45 hover:text-primary"
                  >
                    <ImageIcon className="size-3.5" />
                    Media Library
                  </button>
                  {settings.logoUrl ? (
                    <button
                      type="button"
                      onClick={() => setSettings({ ...settings, logoUrl: "" })}
                      className="cursor-pointer rounded-xl border border-white/10 px-3 py-2 text-xs text-white/55 transition-colors hover:border-red-400/40 hover:text-red-400"
                    >
                      Remove
                    </button>
                  ) : null}
                </div>
                <input
                  type="text"
                  value={settings.logoUrl}
                  onChange={(e) =>
                    setSettings({ ...settings, logoUrl: e.target.value })
                  }
                  placeholder="Or paste logo URL (/uploads/logo.svg)"
                  className={cn(HUB_FIELD_CLASS, "text-xs")}
                />
              </div>
            </div>

            {/* Site Favicon Card */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[linear-gradient(165deg,#2a2a2a_0%,#222_100%)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
              <div className="space-y-1">
                <label className="block text-sm font-semibold text-white">
                  Site Favicon
                </label>
                <p className="text-xs text-white/45">
                  Appears in browser tabs &amp; bookmarks. Recommended: square 32×32 or 64×64 PNG, ICO, or SVG.
                </p>
              </div>

              {/* Realistic Browser Tab Mockup */}
              <div className="flex h-28 flex-col justify-center overflow-hidden rounded-xl border border-white/[0.08] bg-[#1f1f1f] px-4">
                <div className="mx-auto w-full max-w-sm overflow-hidden rounded-lg border border-white/10 bg-[#18181b] shadow-lg">
                  <div className="flex items-center gap-2 border-b border-white/[0.06] bg-[#121215] px-3 pt-2">
                    <div className="flex items-center gap-1 pb-2">
                      <span className="size-2 rounded-full bg-white/20" />
                      <span className="size-2 rounded-full bg-white/20" />
                      <span className="size-2 rounded-full bg-white/20" />
                    </div>
                    <div className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-t-md border border-b-0 border-white/10 bg-[#1f1f24] px-2.5 py-1.5">
                      <div className="flex min-w-0 items-center gap-2">
                        {settings.faviconUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={settings.faviconUrl}
                            alt="Favicon preview"
                            className="size-3.5 shrink-0 rounded-sm object-contain"
                          />
                        ) : (
                          <span
                            className="flex size-3.5 shrink-0 items-center justify-center rounded-sm text-[8px] font-bold text-black"
                            style={{
                              backgroundColor: settings.accentColor || "#c6f532",
                            }}
                          >
                            {(settings.siteName || "S").slice(0, 1).toUpperCase()}
                          </span>
                        )}
                        <span className="truncate text-[11px] font-medium text-white/90">
                          {settings.seoTitle || settings.siteName || "Your Website"}
                        </span>
                      </div>
                      <span className="text-[10px] text-white/35">×</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 bg-[#1f1f24] px-3 py-1.5">
                    <span className="truncate font-mono text-[10px] text-white/45">
                      {settings.siteUrl || "https://yourwebsite.com"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-black transition-opacity hover:opacity-90">
                    {uploadingBrand === "favicon" ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Upload className="size-3.5" />
                    )}
                    {uploadingBrand === "favicon"
                      ? "Uploading..."
                      : "Upload Favicon"}
                    <input
                      type="file"
                      accept="image/*,.ico"
                      className="hidden"
                      disabled={uploadingBrand !== null}
                      onChange={(e) =>
                        handleBrandUpload("favicon", e.target.files)
                      }
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setPickerTarget("favicon")}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/14 bg-[#1c1c20] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-primary/45 hover:text-primary"
                  >
                    <Globe className="size-3.5" />
                    Media Library
                  </button>
                  {settings.faviconUrl ? (
                    <button
                      type="button"
                      onClick={() =>
                        setSettings({ ...settings, faviconUrl: "" })
                      }
                      className="cursor-pointer rounded-xl border border-white/10 px-3 py-2 text-xs text-white/55 transition-colors hover:border-red-400/40 hover:text-red-400"
                    >
                      Remove
                    </button>
                  ) : null}
                </div>
                <input
                  type="text"
                  value={settings.faviconUrl ?? ""}
                  onChange={(e) =>
                    setSettings({ ...settings, faviconUrl: e.target.value })
                  }
                  placeholder="Or paste favicon URL (/uploads/favicon.png)"
                  className={cn(HUB_FIELD_CLASS, "text-xs")}
                />
              </div>
            </div>
          </div>

          {/* Theme Palette Card (Primary, Secondary, Background, Text) */}
          <div className="space-y-5 rounded-2xl border border-white/[0.08] bg-[linear-gradient(165deg,#2a2a2a_0%,#222_100%)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <label className="block text-sm font-semibold text-white">
                  Theme Palette
                </label>
                <p className="mt-0.5 text-xs text-white/45">
                  Define your site&apos;s Primary, Secondary, Background, and Text colors. All pages fetch these values from the CMS.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(
                [
                  {
                    key: "accentColor",
                    label: "Primary",
                    desc: "Buttons, CTAs, highlights",
                    value: settings.accentColor || "",
                    placeholder: "#c6f532",
                  },
                  {
                    key: "secondaryColor",
                    label: "Secondary",
                    desc: "Cards, surfaces, pills",
                    value: settings.secondaryColor ?? "",
                    placeholder: "#18181b",
                  },
                  {
                    key: "backgroundColor",
                    label: "Background",
                    desc: "Main page canvas",
                    value: settings.backgroundColor ?? "",
                    placeholder: "#050506",
                  },
                  {
                    key: "textColor",
                    label: "Text",
                    desc: "Headings & body copy",
                    value: settings.textColor ?? "",
                    placeholder: "#fafafa",
                  },
                ] as const
              ).map((swatch) => (
                <ColorPickerPopover
                  key={swatch.key}
                  label={swatch.label}
                  desc={swatch.desc}
                  value={swatch.value}
                  placeholder={swatch.placeholder}
                  onChange={(hex) =>
                    setSettings({
                      ...settings,
                      [swatch.key]: hex,
                    })
                  }
                />
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* SEO & Social Tab */}
      {tab === "seo" ? (
        <div className={cn("space-y-5 rounded-2xl p-6", HUB_ELEVATED_CARD_CLASS)}>
          <h2 className="text-base font-semibold text-white">Social Links</h2>

          <div className="grid gap-4 pt-2 sm:grid-cols-2">
            {(
              [
                ["linkedin", "LinkedIn URL"],
                ["instagram", "Instagram URL"],
                ["twitter", "X / Twitter URL"],
                ["github", "GitHub URL"],
                ["facebook", "Facebook URL"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="space-y-1.5">
                <label className="block text-xs font-medium text-white/75">
                  {label}
                </label>
                <input
                  type="url"
                  value={settings.socialLinks[key]}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      socialLinks: {
                        ...settings.socialLinks,
                        [key]: e.target.value,
                      },
                    })
                  }
                  placeholder="https://..."
                  className={HUB_FIELD_CLASS}
                />
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Account & Reusable Template Tab */}
      {tab === "account" ? (
        <div className="space-y-6">
          <div className={cn("space-y-4 rounded-2xl p-6", HUB_ELEVATED_CARD_CLASS)}>
            <h2 className="text-base font-semibold text-white">
              Admin Login Credentials
            </h2>
            <p className="text-xs text-muted-foreground">
              Update the administrator name, email, or password used to access{" "}
              <code className="text-primary">/admin</code>.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-white/75">
                  Display Name
                </label>
                <input
                  type="text"
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  className={HUB_FIELD_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-white/75">
                  Admin Email
                </label>
                <input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className={HUB_FIELD_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-white/75">
                  Current Password (required to change password)
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Leave blank to keep current password"
                  className={HUB_FIELD_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-white/75">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className={HUB_FIELD_CLASS}
                />
              </div>
            </div>
          </div>

          {/* Reusable Multi-Website Export / Import */}
          <div className={cn("space-y-4 rounded-2xl p-6", HUB_ELEVATED_CARD_CLASS)}>
            <div>
              <h2 className="text-base font-semibold text-white">
                Reusable Website Template Export & Import
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Export all pages, landing page content, and site settings as a
                single JSON blueprint to clone across multiple client websites.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="/api/admin/export"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-black"
              >
                <Download className="size-3.5" />
                Export Site Blueprint (.json)
              </a>

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/14 bg-[#2a2a2a] px-5 py-2.5 text-xs font-medium text-white hover:border-primary/40 hover:text-primary">
                {importing ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Upload className="size-3.5" />
                )}
                {importing ? "Importing..." : "Import Blueprint (.json)"}
                <input
                  type="file"
                  accept="application/json"
                  className="hidden"
                  disabled={importing}
                  onChange={(e) => handleImportJson(e.target.files)}
                />
              </label>
            </div>
          </div>
        </div>
      ) : null}

      <MediaPickerModal
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        onSelect={(item) => {
          if (pickerTarget === "logo") {
            setSettings({ ...settings, logoUrl: item.url });
          } else if (pickerTarget === "favicon") {
            setSettings({ ...settings, faviconUrl: item.url });
          } else if (pickerTarget === "og") {
            setSettings({ ...settings, ogImage: item.url });
          }
          setPickerTarget(null);
        }}
        selectedUrl={
          pickerTarget === "logo"
            ? settings.logoUrl
            : pickerTarget === "favicon"
              ? (settings.faviconUrl ?? "")
              : settings.ogImage
        }
      />
    </form>
  );
}
