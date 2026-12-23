"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Facebook,
  Github,
  Globe,
  Instagram,
  Link2,
  Linkedin,
  Mail,
  Palette,
  Quote,
  Settings,
  Twitter,
  Type,
  type LucideIcon,
} from "lucide-react";
import { AdminPremiumHeader } from "@/components/admin/AdminPremiumHeader";
import { HUB_ELEVATED_CARD_CLASS, HUB_ICON_WELL_CLASS } from "@/lib/surfaces";
import type { SiteSettings, SocialLinks } from "@/lib/types";
import { cn } from "@/lib/utils";

const SOCIALS: { key: keyof SocialLinks; label: string; Icon: LucideIcon }[] = [
  { key: "linkedin", label: "LinkedIn", Icon: Linkedin },
  { key: "instagram", label: "Instagram", Icon: Instagram },
  { key: "twitter", label: "X / Twitter", Icon: Twitter },
  { key: "github", label: "GitHub", Icon: Github },
  { key: "facebook", label: "Facebook", Icon: Facebook },
];

function Card({
  title,
  description,
  icon: Icon,
  aside,
  className,
  children,
}: {
  title: string;
  description?: string;
  icon: LucideIcon;
  aside?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        HUB_ELEVATED_CARD_CLASS,
        "relative overflow-hidden rounded-[1.5rem] p-5 sm:p-6",
        className
      )}
    >
      <header className="mb-5 flex items-start gap-3">
        <span
          className={cn(
            HUB_ICON_WELL_CLASS,
            "flex size-10 shrink-0 items-center justify-center rounded-xl"
          )}
        >
          <Icon className="size-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] font-semibold text-white">{title}</h2>
          {description ? <p className="mt-0.5 text-xs text-white/45">{description}</p> : null}
        </div>
        {aside}
      </header>
      {children}
    </section>
  );
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={`Copy ${label}`}
      onClick={() => {
        void navigator.clipboard.writeText(value).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        });
      }}
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-lg transition-colors",
        copied
          ? "bg-primary/15 text-primary"
          : "text-white/35 opacity-0 group-hover:opacity-100 hover:bg-white/[0.08] hover:text-white focus-visible:opacity-100"
      )}
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
    </button>
  );
}

function Swatch({ label, color }: { label: string; color?: string }) {
  return (
    <div className="group min-w-0 rounded-2xl bg-white/[0.03] p-2 outline outline-1 outline-white/[0.07] transition-[outline-color] hover:outline-white/[0.16]">
      <div
        className="h-16 rounded-xl shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]"
        style={
          color
            ? { backgroundColor: color }
            : {
                backgroundImage:
                  "repeating-linear-gradient(45deg, rgba(255,255,255,0.05) 0 6px, transparent 6px 12px)",
              }
        }
      />
      <div className="mt-2 flex items-center justify-between gap-1 px-1">
        <div className="min-w-0">
          <p className="truncate text-[11px] text-white/55">{label}</p>
          <p className="font-mono text-[11px] font-semibold text-white/90 uppercase">
            {color || "Not set"}
          </p>
        </div>
        {color ? <CopyButton value={color} label={`${label} color`} /> : null}
      </div>
    </div>
  );
}

export function SettingsView({ settings }: { settings: SiteSettings }) {
  const accent = settings.accentColor;
  const connected = SOCIALS.filter(({ key }) => settings.socialLinks[key]).length;
  const identity: { label: string; value: string; Icon: LucideIcon; mono?: boolean }[] = [
    { label: "Site name", value: settings.siteName, Icon: Type },
    { label: "Tagline", value: settings.tagline, Icon: Quote },
    { label: "Site URL", value: settings.siteUrl, Icon: Link2, mono: true },
    { label: "Contact email", value: settings.contactEmail, Icon: Mail, mono: true },
    { label: "Footer text", value: settings.footerText, Icon: Type },
  ];

  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={Settings}
        title="Settings & Branding"
        eyebrow="Read-only view"
        badgeLabel="View only"
        stats={[
          { label: "accent", value: accent.toUpperCase() },
          { label: "maintenance", value: settings.maintenanceMode ? "on" : "off" },
        ]}
      />

      <section className={cn(HUB_ELEVATED_CARD_CLASS, "relative overflow-hidden rounded-[1.75rem]")}>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 60% 90% at 0% 0%, ${accent}2e 0%, transparent 60%)`,
          }}
        />
        <div className="relative flex flex-wrap items-center gap-6 p-6 sm:p-7">
          <div
            className="flex size-24 shrink-0 items-center justify-center rounded-3xl bg-[#121212] p-4 outline outline-1 outline-white/[0.1]"
            style={{ boxShadow: `0 20px 40px -18px ${accent}80` }}
          >
            {settings.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={settings.logoUrl} alt={settings.siteName} className="max-h-full max-w-full object-contain" />
            ) : (
              <span className="text-3xl font-bold text-white">{settings.siteName.charAt(0)}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-[10px] font-bold tracking-[0.18em] text-white/40 uppercase">
              <Palette className="size-3.5" style={{ color: accent }} />
              Brand
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {settings.siteName || "Untitled site"}
            </h2>
            {settings.tagline ? (
              <p className="mt-1 max-w-xl text-sm text-white/55">{settings.tagline}</p>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-3 py-1 font-mono text-white/70">
                <Globe className="size-3" />
                {settings.siteUrl.replace(/^https?:\/\//, "")}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-3 py-1 font-mono text-white/50">
                {settings.logoUrl || "No logo file"}
              </span>
            </div>
          </div>
          {settings.faviconUrl ? (
            <div className="flex flex-col items-center gap-2 rounded-2xl bg-white/[0.03] px-4 py-3 outline outline-1 outline-white/[0.07]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={settings.faviconUrl} alt="Favicon" className="size-8 rounded-md" />
              <span className="text-[10px] text-white/45">Favicon</span>
            </div>
          ) : null}
        </div>
        <div className="relative grid grid-cols-2 gap-3 border-t border-white/[0.06] p-4 sm:grid-cols-4 sm:p-5">
          <Swatch label="Primary" color={accent} />
          <Swatch label="Secondary" color={settings.secondaryColor} />
          <Swatch label="Background" color={settings.backgroundColor} />
          <Swatch label="Text" color={settings.textColor} />
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Site identity" description="Name, tagline, URL and contact basics." icon={Type}>
          <dl className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl bg-white/[0.02] outline outline-1 outline-white/[0.06]">
            {identity.map(({ label, value, Icon, mono }) => (
              <div key={label} className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/[0.03]">
                <Icon className="size-4 shrink-0 text-white/30" />
                <dt className="w-28 shrink-0 text-xs text-white/45">{label}</dt>
                <dd
                  className={cn(
                    "min-w-0 flex-1 truncate text-[13px] text-white/90",
                    mono && "font-mono text-xs"
                  )}
                  title={value}
                >
                  {value || <span className="text-white/30">Not set</span>}
                </dd>
                {value ? <CopyButton value={value} label={label} /> : <span className="size-7" />}
              </div>
            ))}
          </dl>
        </Card>

        <Card
          title="Social links"
          description="Profiles linked from the footer."
          icon={Globe}
          aside={
            <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] font-semibold text-white/60 tabular-nums">
              {connected}/{SOCIALS.length} connected
            </span>
          }
        >
          <div className="grid gap-2 sm:grid-cols-2">
            {SOCIALS.map(({ key, label, Icon }) => {
              const url = settings.socialLinks[key];
              return (
                <div
                  key={key}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl p-3 outline outline-1 transition-colors",
                    url
                      ? "bg-primary/[0.05] outline-primary/20"
                      : "bg-white/[0.02] outline-dashed outline-white/[0.1]"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-xl",
                      url ? "bg-primary/15 text-primary" : "bg-white/[0.05] text-white/35"
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-white/85">{label}</p>
                    <p className={cn("truncate text-[11px]", url ? "font-mono text-white/55" : "text-white/30")}>
                      {url || "Not linked yet"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
