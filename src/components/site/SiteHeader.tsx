import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CmsPage, SiteSettings } from "@/lib/types";

type SiteHeaderProps = {
  settings: SiteSettings;
  navPages: CmsPage[];
};

export function SiteHeader({ settings, navPages }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-black/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-3 text-white transition-opacity hover:opacity-90"
        >
          {settings.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={settings.logoUrl}
              alt={settings.siteName}
              className="h-8 w-auto max-w-[10rem] object-contain"
            />
          ) : (
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-xs font-bold tracking-tight text-black">
              {settings.siteName.slice(0, 2).toUpperCase()}
            </span>
          )}
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight text-white">
              {settings.siteName}
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          <Link
            href="/"
            className="rounded-full px-3.5 py-1.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            Home
          </Link>
          {navPages.map((page) => (
            <Link
              key={page.id}
              href={`/${page.slug}`}
              className="rounded-full px-3.5 py-1.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              {page.title}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {settings.contactEmail ? (
            <a
              href={`mailto:${settings.contactEmail}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-black shadow-[0_8px_18px_-10px_rgba(198,245,50,0.65)] transition-transform hover:scale-[1.02]"
            >
              Get in touch
              <ArrowUpRight className="size-3.5" />
            </a>
          ) : null}
        </div>
      </div>
    </header>
  );
}
