import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { getPublishedNavPages, readCmsDb } from "@/lib/cms-store";
import { HUB_ELEVATED_CARD_CLASS } from "@/lib/surfaces";
import { cn, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function BlogIndexPage() {
  const [db, navPages] = await Promise.all([readCmsDb(), getPublishedNavPages()]);
  const posts = db.posts
    .filter((p) => p.status === "published")
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );

  return (
    <div className="flex min-h-screen flex-col bg-black text-foreground">
      <SiteHeader settings={db.settings} navPages={navPages} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6">
        <div className="mb-10">
          <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
            Blog
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Latest Articles
          </h1>
        </div>

        {posts.length === 0 ? (
          <div className={cn("rounded-2xl p-12 text-center", HUB_ELEVATED_CARD_CLASS)}>
            <p className="text-sm text-muted-foreground">
              No articles published yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className={cn(
                  "group flex flex-col overflow-hidden rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:outline-primary/40",
                  HUB_ELEVATED_CARD_CLASS
                )}
              >
                {post.coverImage ? (
                  <div className="mb-4 aspect-[16/9] overflow-hidden rounded-xl border border-white/10 bg-[#141414]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                ) : null}
                <span className="w-fit rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                  {post.category}
                </span>
                <h2 className="mt-3 text-lg font-semibold tracking-tight text-white group-hover:text-primary">
                  {post.title}
                </h2>
                {post.excerpt ? (
                  <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted-foreground">
                    {post.excerpt}
                  </p>
                ) : null}
                <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-3.5 text-xs text-white/50">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="size-3.5 text-primary" />
                    {formatDate(post.publishedAt)}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-primary">
                    Read <ArrowRight className="size-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
      <SiteFooter settings={db.settings} navPages={navPages} />
    </div>
  );
}
