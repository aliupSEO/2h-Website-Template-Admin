import Link from "next/link";
import type { CmsPage, SiteSettings } from "@/lib/types";

type SiteFooterProps = {
  settings: SiteSettings;
  navPages: CmsPage[];
};

export function SiteFooter({ settings, navPages }: SiteFooterProps) {
  const socials = [
    { label: "LinkedIn", href: settings.socialLinks.linkedin },
    { label: "Instagram", href: settings.socialLinks.instagram },
    { label: "X / Twitter", href: settings.socialLinks.twitter },
    { label: "GitHub", href: settings.socialLinks.github },
    { label: "Facebook", href: settings.socialLinks.facebook },
  ].filter((item) => Boolean(item.href?.trim()));

  return (
    <footer className="border-t border-white/[0.08] bg-black">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-white">{settings.siteName}</p>
          <p className="text-xs text-muted-foreground">
            {settings.footerText ||
              `© ${new Date().getFullYear()} ${settings.siteName}. All rights reserved.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-white/60">
          {navPages.map((page) => (
            <Link
              key={page.id}
              href={`/${page.slug}`}
              className="transition-colors hover:text-primary"
            >
              {page.title}
            </Link>
          ))}
          {socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-primary"
            >
              {s.label}
            </a>
          ))}
          {settings.showAdminLink ? (
            <Link
              href="/admin"
              className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-medium text-white/80 transition-colors hover:border-primary/50 hover:text-primary"
            >
              Admin Panel
            </Link>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
