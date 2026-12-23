import Link from "next/link";
import {
  ArrowRight,
  Layers,
  Lock,
  Mail,
  Rocket,
  SlidersHorizontal,
  Sparkles,
  Wrench,
} from "lucide-react";
import { readCmsDb } from "@/lib/cms-store";
import { renderMarkdownToHtml } from "@/lib/markdown";
import {
  HUB_CARD_WASH_TOP,
  HUB_ELEVATED_CARD_CLASS,
  HUB_ICON_WELL_CLASS,
} from "@/lib/surfaces";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STEP_ICONS = [SlidersHorizontal, Layers, Rocket];
const STEP_HREFS = ["/admin/settings", "/admin/pages", "/admin"];

export default async function HomePage() {
  const db = await readCmsDb();
  const { settings, landing } = db;
  const homePage = db.pages.find((p) => p.slug === "home");
  const publishedPages = db.pages
    .filter((p) => p.status === "published" && p.slug !== "home")
    .sort((a, b) => a.navOrder - b.navOrder);
  const heroTitle =
    homePage?.title && homePage.title !== "Home"
      ? homePage.title
      : landing.headline || "Ready to Build";
  const heroSubtitle = homePage?.excerpt || landing.subheadline;
  const homeHtml = homePage?.content ? renderMarkdownToHtml(homePage.content) : "";

  if (settings.maintenanceMode) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-black px-4 py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(198,245,50,0.14)_0%,transparent_60%)]"
        />
        <div
          className={cn(
            "relative z-10 w-full max-w-xl overflow-hidden rounded-3xl p-8 text-center sm:p-12",
            HUB_ELEVATED_CARD_CLASS
          )}
        >
          <div aria-hidden="true" className={HUB_CARD_WASH_TOP} />
          <div
            className={cn(
              "mx-auto mb-6 flex size-14 items-center justify-center rounded-2xl",
              HUB_ICON_WELL_CLASS
            )}
          >
            <Wrench className="size-6" />
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <span className="size-1.5 rounded-full bg-primary" />
            Maintenance Mode
          </span>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {settings.siteName} is updating
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            We are making scheduled updates to the site. Please check back shortly
            or reach out directly.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {settings.contactEmail ? (
              <a
                href={`mailto:${settings.contactEmail}`}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-black"
              >
                <Mail className="size-4" />
                {settings.contactEmail}
              </a>
            ) : null}
            {settings.showAdminLink ? (
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-white hover:border-white/30"
              >
                Admin Login
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  const contactHref =
    landing.contactEmail || settings.contactEmail
      ? `mailto:${landing.contactEmail || settings.contactEmail}`
      : landing.secondaryCtaHref || "/admin";

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-[#050506] text-foreground selection:bg-primary selection:text-black">
      {/* Layered ambient lighting + subtle top spotlight beam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 50% -8%, rgba(198,245,50,0.22) 0%, transparent 65%), radial-gradient(ellipse 45% 30% at 20% 25%, rgba(134,239,172,0.06) 0%, transparent 60%), radial-gradient(ellipse 50% 35% at 50% 105%, rgba(198,245,50,0.09) 0%, transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-px w-[36rem] max-w-[90vw] -translate-x-1/2 bg-gradient-to-r from-transparent via-primary/70 to-transparent"
      />

      {/* Masked 48px architectural grid overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(198,245,50,0.75) 1px, transparent 1px), linear-gradient(90deg, rgba(198,245,50,0.75) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(ellipse 75% 65% at 50% 38%, black 25%, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 65% at 50% 38%, black 25%, transparent 80%)",
        }}
      />

      {/* Floating glass pill top bar */}
      <header className="relative z-20 mx-auto w-full max-w-4xl px-6 pt-5">
        <div className="flex items-center justify-between rounded-full border border-white/[0.09] bg-white/[0.03] px-3.5 py-2 shadow-[0_12px_40px_-16px_rgba(0,0,0,0.8)] backdrop-blur-xl">
          <div className="flex items-center gap-2.5">
            {settings.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={settings.logoUrl}
                alt={settings.siteName}
                className="h-6 w-auto object-contain"
              />
            ) : (
              <span className="flex size-7 items-center justify-center rounded-full bg-[linear-gradient(145deg,#f4ffa8_0%,#c6f532_45%,#8fc914_100%)] text-black shadow-[0_0_20px_-4px_rgba(198,245,50,0.75)]">
                <Sparkles className="size-3.5" />
              </span>
            )}
            <span className="text-sm font-semibold tracking-tight text-white">
              {settings.siteName}
            </span>
          </div>

          {settings.showAdminLink ? (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-zinc-100 transition-all hover:border-primary/50 hover:bg-primary/15 hover:text-primary"
            >
              <Lock className="size-3.5" />
              Admin Panel
            </Link>
          ) : null}
        </div>
      </header>

      {/* Main centered single-page splash */}
      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center overflow-hidden px-6 py-4 text-center sm:py-6">
        {/* Pulsing status pill */}
        <div className="relative mb-5 inline-flex items-center gap-2.5 rounded-full border border-primary/35 bg-primary/[0.09] px-4 py-1.5 text-xs font-semibold tracking-wide text-primary shadow-[0_0_32px_-8px_rgba(198,245,50,0.55)] backdrop-blur-md">
          <span className="relative flex size-2">
            <span
              className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-75"
              aria-hidden="true"
            />
            <span className="relative inline-flex size-2 rounded-full bg-primary" />
          </span>
          {landing.statusLabel || "Template is ready"}
        </div>

        {/* Display headline */}
        <h1 className="mb-4 text-5xl leading-[1.03] font-bold tracking-[-0.035em] text-white sm:text-6xl lg:text-[4.25rem]">
          {landing.badge || settings.siteName}
          <br />
          <span
            className="bg-clip-text text-transparent"
            style={{
              backgroundImage:
                "linear-gradient(135deg, #c6f532 0%, #9ef76e 48%, #e4ff97 100%)",
            }}
          >
            {heroTitle}
          </span>
        </h1>

        {/* Subheadline */}
        <p className="mb-7 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
          {heroSubtitle}
        </p>

        {homeHtml ? (
          <div
            className="prose prose-invert prose-sm mb-6 max-w-2xl text-zinc-300"
            dangerouslySetInnerHTML={{ __html: homeHtml }}
          />
        ) : null}

        {/* Action buttons */}
        {landing.primaryCtaLabel || landing.secondaryCtaLabel ? (
          <div className="mb-9 flex flex-wrap items-center justify-center gap-3">
            {landing.primaryCtaLabel ? (
              <Link
                href={landing.primaryCtaHref || "/admin"}
                className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-black shadow-[0_12px_34px_-10px_rgba(198,245,50,0.85)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-10px_rgba(198,245,50,1)]"
              >
                {landing.primaryCtaLabel}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            ) : null}

            {landing.secondaryCtaLabel ? (
              <a
                href={contactHref}
                className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-6 py-2.5 text-sm font-medium text-zinc-100 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-white/[0.07]"
              >
                <Mail className="size-4 text-primary" />
                {landing.secondaryCtaLabel}
              </a>
            ) : null}
          </div>
        ) : null}

        {/* Numbered 01 / 02 / 03 Interactive Bento Step Cards */}
        {landing.features.length > 0 ? (
          <div className="mb-5 grid w-full grid-cols-1 gap-3.5 sm:grid-cols-3">
            {landing.features.map((feature, index) => {
              const Icon = STEP_ICONS[index % STEP_ICONS.length];
              const href = STEP_HREFS[index % STEP_HREFS.length];
              return (
                <Link
                  key={feature.id || index}
                  href={href}
                  className="group relative flex flex-col gap-2.5 overflow-hidden rounded-2xl border border-white/[0.09] bg-gradient-to-b from-white/[0.055] to-white/[0.015] p-5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] backdrop-blur-md transition-all duration-200 hover:-translate-y-1 hover:border-primary/45 hover:shadow-[0_18px_45px_-18px_rgba(198,245,50,0.35)]"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_10%_0%,rgba(198,245,50,0.12)_0%,transparent_60%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                  />
                  <div className="relative flex items-center justify-between">
                    <span className="inline-flex items-center rounded-md border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-bold text-primary">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="flex size-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition-colors group-hover:border-primary/35 group-hover:bg-primary/10 group-hover:text-primary">
                      <Icon className="size-4" />
                    </span>
                  </div>
                  <div className="relative">
                    <h2 className="flex items-center justify-between text-sm font-semibold tracking-tight text-white">
                      <span>{feature.title}</span>
                      <ArrowRight className="size-3.5 text-primary opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      {feature.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : null}

        {/* Compact pill links if pages are published later via /admin */}
        {publishedPages.length > 0 ? (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {publishedPages.map((page) => (
              <Link
                key={page.id}
                href={`/${page.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur-sm transition-colors hover:border-primary/40 hover:text-primary"
              >
                {page.title}
                <ArrowRight className="size-3" />
              </Link>
            ))}
          </div>
        ) : null}
      </main>

      {/* Subtle footer line */}
      <footer className="relative z-10 pb-4 text-center text-[11px] text-zinc-600">
        {settings.footerText ||
          `© ${new Date().getFullYear()} ${settings.siteName}`}
      </footer>
    </div>
  );
}
