import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar } from "lucide-react";
import { HeroImageSlider } from "@/components/site/HeroImageSlider";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { getAdminSession } from "@/lib/auth";
import {
  getPageBySlug,
  getPublishedNavPages,
  getSectionsByPageSlug,
  readCmsDb,
} from "@/lib/cms-store";
import { renderMarkdownToHtml } from "@/lib/markdown";
import { HUB_CARD_WASH_TOP, HUB_ELEVATED_CARD_CLASS } from "@/lib/surfaces";
import { cn, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPageBySlug(slug);
  if (!page) {
    return { title: "Page Not Found" };
  }
  return {
    title: page.seoTitle || page.title,
    description: page.seoDescription || page.excerpt,
    keywords: page.focusKeyword ? [page.focusKeyword] : undefined,
    robots: page.noIndex ? { index: false, follow: false } : undefined,
    alternates: page.canonicalUrl ? { canonical: page.canonicalUrl } : undefined,
    openGraph: page.coverImage
      ? { images: [{ url: page.coverImage }] }
      : undefined,
  };
}

export default async function DynamicCmsPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const [db, navPages, page, pageSections] = await Promise.all([
    readCmsDb(),
    getPublishedNavPages(),
    getPageBySlug(slug),
    getSectionsByPageSlug(slug),
  ]);

  if (!page) {
    notFound();
  }

  const isPreview = query.preview === "1";
  if (page.status !== "published") {
    const session = isPreview ? await getAdminSession() : null;
    if (!session) {
      notFound();
    }
  }

  const html = renderMarkdownToHtml(page.content);

  return (
    <div className="flex min-h-screen flex-col bg-black text-foreground">
      <SiteHeader settings={db.settings} navPages={navPages} />

      <main className="relative flex-1">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[24rem] bg-[radial-gradient(ellipse_65%_50%_at_50%_-10%,rgba(198,245,50,0.12)_0%,transparent_65%)]"
        />

        <article className="relative mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
          {page.status !== "published" ? (
            <div className="mb-6 flex items-center justify-between rounded-xl border border-primary/35 bg-primary/10 px-4 py-2.5 text-xs text-primary">
              <span>
                <strong>Draft Preview</strong> — Only visible because you are signed in to /admin.
              </span>
              <Link
                href={`/admin/pages/${page.id}`}
                className="font-semibold underline underline-offset-4"
              >
                Edit Page
              </Link>
            </div>
          ) : null}

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#1a1a1a] px-3.5 py-1.5 text-xs font-medium text-white/75 transition-colors hover:border-white/25 hover:text-white"
          >
            <ArrowLeft className="size-3.5" />
            Back to Home
          </Link>

          <header className="mt-7">
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              {page.title}
            </h1>
            {page.excerpt ? (
              <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
                {page.excerpt}
              </p>
            ) : null}
            <div className="mt-5 flex items-center gap-4 text-xs text-white/45">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-3.5 text-primary" />
                Updated {formatDate(page.updatedAt)}
              </span>
              <span>/{page.slug}</span>
            </div>
          </header>

          {(() => {
            const heroImages =
              page.heroImages && page.heroImages.length > 0
                ? page.heroImages
                : page.coverImage
                  ? [page.coverImage]
                  : [];
            return heroImages.length > 0 ? (
              <HeroImageSlider images={heroImages} title={page.title} />
            ) : null;
          })()}

          <div
            className={cn(
              "relative mt-10 overflow-hidden rounded-3xl p-6 sm:p-10",
              HUB_ELEVATED_CARD_CLASS
            )}
          >
            <div aria-hidden className={HUB_CARD_WASH_TOP} />
            <div
              className="relative max-w-none"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>

          {/* Dynamic CMS Sections managed from /admin/sections */}
          {pageSections.length > 0 ? (
            <div className="mt-10 space-y-6">
              {pageSections.map((section) => (
                <section
                  key={section.id}
                  className={cn(
                    "relative overflow-hidden rounded-3xl p-6 sm:p-8",
                    HUB_ELEVATED_CARD_CLASS
                  )}
                >
                  <div aria-hidden className={HUB_CARD_WASH_TOP} />
                  <div
                    className={cn(
                      "relative grid gap-6",
                      section.imageUrl ? "md:grid-cols-2 md:items-center" : ""
                    )}
                  >
                    <div>
                      {section.subtitle ? (
                        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
                          {section.subtitle}
                        </p>
                      ) : null}
                      {section.title ? (
                        <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white">
                          {section.title}
                        </h2>
                      ) : null}
                      {section.body ? (
                        <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-muted-foreground sm:text-base">
                          {section.body}
                        </p>
                      ) : null}
                      {section.ctaLabel && section.ctaHref ? (
                        <Link
                          href={section.ctaHref}
                          className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-black"
                        >
                          {section.ctaLabel}
                        </Link>
                      ) : null}
                    </div>
                    {section.imageUrl ? (
                      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#141414]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={section.imageUrl}
                          alt={section.imageAlt || section.title}
                          className="aspect-[16/10] w-full object-cover"
                        />
                      </div>
                    ) : null}
                  </div>
                </section>
              ))}
            </div>
          ) : null}
        </article>
      </main>

      <SiteFooter settings={db.settings} navPages={navPages} />
    </div>
  );
}
