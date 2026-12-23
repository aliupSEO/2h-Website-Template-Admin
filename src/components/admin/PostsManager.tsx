"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  FilePlus2,
  Newspaper,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import { AdminPremiumHeader } from "@/components/admin/AdminPremiumHeader";
import { HUB_ELEVATED_CARD_CLASS } from "@/lib/surfaces";
import type { BlogPost } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

type Props = {
  initialPosts: BlogPost[];
};

export function PostsManager({ initialPosts }: Props) {
  const router = useRouter();
  const [posts, setPosts] = useState<BlogPost[]>(initialPosts);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");

  const filtered = posts.filter((post) => {
    if (statusFilter !== "all" && post.status !== statusFilter) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      post.title.toLowerCase().includes(q) ||
      post.category.toLowerCase().includes(q) ||
      post.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this blog post permanently?")) return;
    setPosts((prev) => prev.filter((p) => p.id !== id));
    await fetch(`/api/admin/posts/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={Newspaper}
        title="Blog Posts"
        eyebrow="Editorial"
        stats={[
          { label: "total", value: posts.length },
          {
            label: "published",
            value: posts.filter((p) => p.status === "published").length,
            tone: "live",
          },
        ]}
        searchQuery={query}
        onSearchQueryChange={setQuery}
        searchPlaceholder="Search posts, categories, tags..."
        actions={
          <Link
            href="/admin/posts/new"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-black shadow-[0_8px_18px_-10px_rgba(198,245,50,0.65)] transition-transform hover:scale-[1.02]"
          >
            <FilePlus2 className="size-4" />
            New Post
          </Link>
        }
        filters={
          <div className="inline-flex rounded-full bg-[#141414] p-1 outline outline-1 outline-white/[0.08]">
            {(["all", "published", "draft"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={cn(
                  "cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors",
                  statusFilter === s
                    ? "bg-primary font-semibold text-black"
                    : "text-white/60 hover:text-white"
                )}
              >
                {s}
              </button>
            ))}
          </div>
        }
      />

      {filtered.length === 0 ? (
        <div
          className={cn(
            "flex flex-col items-center justify-center rounded-2xl px-6 py-14 text-center",
            HUB_ELEVATED_CARD_CLASS
          )}
        >
          <Newspaper className="mb-3 size-8 text-primary/70" />
          <p className="text-sm font-medium text-white">No blog posts yet</p>
          <p className="mt-1 max-w-md text-xs text-muted-foreground">
            Create your first article with categories, tags, cover image, and
            live SEO scoring.
          </p>
          <Link
            href="/admin/posts/new"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-black"
          >
            <FilePlus2 className="size-3.5" />
            Create First Post
          </Link>
        </div>
      ) : (
        <div className={cn("divide-y divide-white/[0.06] overflow-hidden rounded-2xl", HUB_ELEVATED_CARD_CLASS)}>
          {filtered.map((post) => (
            <div
              key={post.id}
              className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-white/[0.02]"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3.5">
                {post.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="size-12 shrink-0 rounded-xl border border-white/10 object-cover"
                  />
                ) : null}
                <div className="min-w-0">
                  <Link
                    href={`/admin/posts/${post.id}`}
                    className="block truncate text-sm font-semibold text-white hover:text-primary"
                  >
                    {post.title}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-white/50">
                    <span className="rounded bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                      {post.category}
                    </span>
                    <span>/blog/{post.slug}</span>
                    <span>&middot; {formatDate(post.updatedAt)}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                    post.status === "published"
                      ? "bg-primary/15 text-primary"
                      : "bg-white/10 text-white/60"
                  )}
                >
                  {post.status === "published" ? "Published" : "Draft"}
                </span>
                {post.status === "published" ? (
                  <Link
                    href={`/blog/${post.slug}`}
                    target="_blank"
                    className="rounded-lg p-1.5 text-white/50 hover:bg-white/[0.06] hover:text-white"
                    title="View live post"
                  >
                    <ExternalLink className="size-4" />
                  </Link>
                ) : null}
                <Link
                  href={`/admin/posts/${post.id}`}
                  className="rounded-lg p-1.5 text-white/50 hover:bg-white/[0.06] hover:text-primary"
                  title="Edit post"
                >
                  <Pencil className="size-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(post.id)}
                  className="cursor-pointer rounded-lg p-1.5 text-red-400/80 hover:bg-red-500/15 hover:text-red-300"
                  title="Delete post"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
