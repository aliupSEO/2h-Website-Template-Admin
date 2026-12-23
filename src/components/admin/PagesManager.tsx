"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  FilePlus2,
  FileText,
  Pencil,
  Trash2,
} from "lucide-react";
import { AdminPremiumHeader } from "@/components/admin/AdminPremiumHeader";
import { HUB_ELEVATED_CARD_CLASS } from "@/lib/surfaces";
import type { CmsPage } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

type PagesManagerProps = {
  initialPages: CmsPage[];
};

export function PagesManager({ initialPages }: PagesManagerProps) {
  const [pages, setPages] = useState<CmsPage[]>(initialPages);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return pages.filter((p) => {
      if (filter !== "all" && p.status !== filter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q)
      );
    });
  }, [pages, search, filter]);

  const handleToggleStatus = async (page: CmsPage) => {
    setBusyId(page.id);
    const nextStatus = page.status === "published" ? "draft" : "published";
    try {
      const res = await fetch(`/api/admin/pages/${page.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        const data = (await res.json()) as { page: CmsPage };
        setPages((prev) =>
          prev.map((item) => (item.id === page.id ? data.page : item))
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (page: CmsPage) => {
    if (!window.confirm(`Delete "${page.title}"? This cannot be undone.`)) {
      return;
    }
    setBusyId(page.id);
    try {
      const res = await fetch(`/api/admin/pages/${page.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setPages((prev) => prev.filter((item) => item.id !== page.id));
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={FileText}
        title="Pages"
        eyebrow="Content"
        stats={[
          { label: "total", value: pages.length },
          {
            label: "published",
            value: pages.filter((p) => p.status === "published").length,
            tone: "live",
          },
        ]}
        searchQuery={search}
        onSearchQueryChange={setSearch}
        searchPlaceholder="Search pages by title or slug..."
        actions={
          <Link
            href="/admin/pages/new"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-black shadow-[0_8px_18px_-10px_rgba(198,245,50,0.65)] transition-transform hover:scale-[1.02]"
          >
            <FilePlus2 className="size-4" />
            Add New Page
          </Link>
        }
        filters={
          <div className="inline-flex rounded-full bg-[#141414] p-1 outline outline-1 outline-white/[0.08]">
            {(["all", "published", "draft"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={cn(
                  "cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors",
                  filter === tab
                    ? "bg-primary font-semibold text-black"
                    : "text-white/60 hover:text-white"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        }
      />

      {/* Pages Table */}
      <div className={cn("overflow-hidden rounded-2xl", HUB_ELEVATED_CARD_CLASS)}>
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="mx-auto mb-3 size-8 text-white/25" />
            <p className="text-sm font-medium text-white/80">No pages found</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {search
                ? "Try adjusting your search or status filter."
                : "Create your first page to publish content to your website."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs font-medium text-white/45">
                  <th className="px-5 py-3.5">Page Title</th>
                  <th className="px-4 py-3.5">URL Slug</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Navbar</th>
                  <th className="px-4 py-3.5">Updated</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filtered.map((page) => {
                  const liveHref =
                    page.slug === "home"
                      ? page.status === "published"
                        ? "/"
                        : "/?preview=1"
                      : page.status === "published"
                        ? `/${page.slug}`
                        : `/${page.slug}?preview=1`;

                  return (
                    <tr
                      key={page.id}
                      className="transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/admin/pages/${page.id}`}
                          className="font-medium text-white hover:text-primary"
                        >
                          {page.title}
                        </Link>
                        {page.excerpt ? (
                          <p className="mt-0.5 max-w-xs truncate text-xs text-white/45">
                            {page.excerpt}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-white/65">
                        {page.slug === "home" ? "/" : `/${page.slug}`}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          disabled={busyId === page.id}
                          onClick={() => handleToggleStatus(page)}
                          className={cn(
                            "cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition-opacity hover:opacity-85",
                            page.status === "published"
                              ? "bg-primary/15 text-primary"
                              : "bg-white/10 text-white/65"
                          )}
                          title="Click to toggle Published / Draft"
                        >
                          {page.status === "published" ? "Published" : "Draft"}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-white/60">
                        {page.showInNav ? "Visible" : "Hidden"}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-white/50">
                        {formatDate(page.updatedAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={liveHref}
                            target="_blank"
                            className="rounded-lg p-1.5 text-white/50 hover:bg-white/[0.06] hover:text-white"
                            title={
                              page.status === "published"
                                ? "View live page"
                                : "Preview draft"
                            }
                          >
                            <ExternalLink className="size-4" />
                          </Link>
                          <Link
                            href={`/admin/pages/${page.id}`}
                            className="rounded-lg p-1.5 text-white/50 hover:bg-white/[0.06] hover:text-primary"
                            title="Edit page"
                          >
                            <Pencil className="size-4" />
                          </Link>
                          <button
                            type="button"
                            disabled={busyId === page.id}
                            onClick={() => handleDelete(page)}
                            className="cursor-pointer rounded-lg p-1.5 text-white/50 hover:bg-red-500/10 hover:text-red-400"
                            title="Delete page"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
