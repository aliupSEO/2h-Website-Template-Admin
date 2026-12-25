import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { getPostBySlug, getPublishedNavPages, readCmsDb } from "@/lib/cms-store";
import { renderMarkdownToHtml } from "@/lib/markdown";
import { generateCmsPostSlugParams } from "@/lib/static-params";
import { HUB_CARD_WASH_TOP, HUB_ELEVATED_CARD_CLASS } from "@/lib/surfaces";
import { cn, formatDate } from "@/lib/utils";

export const generateStaticParams = generateCmsPostSlugParams;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Post Not Found" };
  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    keywords: post.focusKeyword ? [post.focusKeyword] : undefined,
    openGraph: post.coverImage ? { images: [{ url: post.coverImage }] } : undefined,
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const [db, navPages, post] = await Promise.all([
    readCmsDb(),
    getPublishedNavPages(),
    getPostBySlug(slug),
  ]);

  if (!post || post.status !== "published") {
    notFound();
  }

  const html = renderMarkdownToHtml(post.content);

  return (
    <div className="flex min-h-screen flex-col bg-black text-foreground">
      <SiteHeader settings={db.settings} navPages={navPages} />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#1a1a1a] px-3.5 py-1.5 text-xs font-medium text-white/75 hover:border-white/25 hover:text-white"
        >
          <ArrowLeft className="size-3.5" />
          Back to Blog
        </Link>

        <header className="mt-7">
          <span className="inline-flex rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
            {post.category}
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            {post.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-white/50">
            <span className="inline-flex items-center gap-1.5">
              <User className="size-3.5 text-primary" />
              {post.author}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-3.5 text-primary" />
              {formatDate(post.publishedAt)}
            </span>
          </div>
        </header>

        {post.coverImage ? (
          <div className="mt-8 overflow-hidden rounded-3xl border border-white/12 bg-[#1a1a1a] p-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.coverImage}
              alt={post.title}
              className="max-h-[28rem] w-full rounded-2xl object-cover"
            />
          </div>
        ) : null}

        <article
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
        </article>
      </main>
      <SiteFooter settings={db.settings} navPages={navPages} />
    </div>
  );
}
