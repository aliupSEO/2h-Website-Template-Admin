"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Copy,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { AdminPremiumHeader } from "@/components/admin/AdminPremiumHeader";
import {
  HUB_DIALOG_SHELL_CLASS,
  HUB_ELEVATED_CARD_CLASS,
  HUB_FIELD_CLASS,
} from "@/lib/surfaces";
import type { MediaItem } from "@/lib/types";
import { cn, formatBytes, formatDate } from "@/lib/utils";

type MediaLibraryManagerProps = {
  initialMedia: MediaItem[];
};

export function MediaLibraryManager({ initialMedia }: MediaLibraryManagerProps) {
  const [items, setItems] = useState<MediaItem[]>(initialMedia);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "image" | "video">("all");
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<MediaItem | null>(null);
  const [editAlt, setEditAlt] = useState("");
  const [editCaption, setEditCaption] = useState("");
  const [savingMeta, setSavingMeta] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((m) => {
      const isVideo = m.mimeType?.startsWith("video/");
      if (typeFilter === "image" && isVideo) return false;
      if (typeFilter === "video" && !isVideo) return false;
      if (!q) return true;
      return (
        m.originalName.toLowerCase().includes(q) ||
        m.alt.toLowerCase().includes(q) ||
        m.caption.toLowerCase().includes(q)
      );
    });
  }, [items, search, typeFilter]);

  const uploadFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    setError("");

    const files = Array.from(fileList);
    for (const file of files) {
      try {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/admin/media", {
          method: "POST",
          body: formData,
        });
        const data = (await res.json()) as { item?: MediaItem; error?: string };
        if (!res.ok || !data.item) {
          setError(data.error || `Failed to upload ${file.name}`);
        } else {
          setItems((prev) => [data.item!, ...prev]);
        }
      } catch {
        setError(`Failed to upload ${file.name}`);
      }
    }
    setUploading(false);
  };

  const handleCopyUrl = async (item: MediaItem) => {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDelete = async (item: MediaItem) => {
    if (!window.confirm(`Delete "${item.originalName}" permanently?`)) return;
    const res = await fetch(`/api/admin/media/${item.id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((m) => m.id !== item.id));
    }
  };

  const openEdit = (item: MediaItem) => {
    setEditing(item);
    setEditAlt(item.alt);
    setEditCaption(item.caption);
  };

  const handleSaveMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingMeta(true);
    try {
      const res = await fetch(`/api/admin/media/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alt: editAlt, caption: editCaption }),
      });
      if (res.ok) {
        const data = (await res.json()) as { item: MediaItem };
        setItems((prev) =>
          prev.map((m) => (m.id === editing.id ? data.item : m))
        );
        setEditing(null);
      }
    } finally {
      setSavingMeta(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={ImageIcon}
        title="Media Library"
        eyebrow="Assets"
        stats={[
          { label: "files", value: items.length },
          {
            label: "showing",
            value: filtered.length,
            tone: filtered.length > 0 ? "live" : "default",
          },
        ]}
        searchQuery={search}
        onSearchQueryChange={setSearch}
        searchPlaceholder="Search by filename, alt text, or caption..."
        actions={
          <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-black shadow-[0_8px_18px_-10px_rgba(198,245,50,0.65)] transition-transform hover:scale-[1.02]">
            {uploading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Upload className="size-4" />
            )}
            {uploading ? "Uploading..." : "Upload Media"}
            <input
              type="file"
              accept="image/*,video/mp4,video/webm,video/quicktime"
              multiple
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                uploadFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        }
        filters={
          <div className="inline-flex rounded-full bg-[#141414] p-1 outline outline-1 outline-white/[0.08]">
            {(
              [
                { id: "all", label: "All" },
                { id: "image", label: "Images" },
                { id: "video", label: "Videos" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={cn(
                  "cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                  typeFilter === tab.id
                    ? "bg-primary font-semibold text-black"
                    : "text-white/60 hover:text-white"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        }
      />

      {error ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      ) : null}

      {/* Media Grid */}
      {filtered.length === 0 ? (
        <div
          className={cn(
            "rounded-2xl p-12 text-center",
            HUB_ELEVATED_CARD_CLASS
          )}
        >
          <ImageIcon className="mx-auto mb-3 size-8 text-white/25" />
          <p className="text-sm font-medium text-white/80">No media files found</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Click the upload box above or drag &amp; drop images or videos to populate the library.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className={cn(
                "group flex flex-col overflow-hidden rounded-2xl",
                HUB_ELEVATED_CARD_CLASS
              )}
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-black">
                {item.mimeType?.startsWith("video/") ? (
                  <video
                    src={item.url}
                    controls
                    playsInline
                    className="size-full object-cover"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.url}
                    alt={item.alt || item.originalName}
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                )}
              </div>

              <div className="flex flex-1 flex-col p-3.5">
                <p className="truncate text-xs font-semibold text-white">
                  {item.originalName}
                </p>
                <p className="mt-0.5 text-[11px] text-white/45">
                  {formatBytes(item.size)} · {formatDate(item.uploadedAt)}
                </p>

                <div className="mt-3 flex items-center justify-between gap-1.5 border-t border-white/[0.08] pt-2.5">
                  <button
                    type="button"
                    onClick={() => handleCopyUrl(item)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#141414] px-2.5 py-1.5 text-[11px] font-medium text-white/80 transition-colors hover:text-primary"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="size-3 text-primary" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="size-3" />
                        Copy URL
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="cursor-pointer rounded-lg p-1.5 text-white/50 hover:bg-white/[0.06] hover:text-primary"
                      title="Edit alt text & caption"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="cursor-pointer rounded-lg p-1.5 text-white/50 hover:bg-red-500/10 hover:text-red-400"
                      title="Delete image"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Metadata Modal */}
      {editing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSaveMeta}
            className={cn(
              "w-full max-w-md overflow-hidden rounded-2xl",
              HUB_DIALOG_SHELL_CLASS
            )}
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
              <h2 className="text-sm font-semibold text-white">
                Edit Image Details
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="cursor-pointer rounded-lg p-1 text-white/50 hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="space-y-4 p-5">
              <div className="aspect-[16/9] overflow-hidden rounded-xl border border-white/10 bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={editing.url}
                  alt={editing.alt}
                  className="size-full object-contain"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-white/75">
                  Alt Text (SEO & Accessibility)
                </label>
                <input
                  type="text"
                  value={editAlt}
                  onChange={(e) => setEditAlt(e.target.value)}
                  className={cn(HUB_FIELD_CLASS, "h-10 text-xs")}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-white/75">
                  Caption
                </label>
                <input
                  type="text"
                  value={editCaption}
                  onChange={(e) => setEditCaption(e.target.value)}
                  className={cn(HUB_FIELD_CLASS, "h-10 text-xs")}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-white/[0.08] px-5 py-3.5">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="cursor-pointer rounded-full border border-white/12 px-4 py-2 text-xs font-medium text-white/75 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingMeta}
                className="cursor-pointer rounded-full bg-primary px-5 py-2 text-xs font-semibold text-black disabled:opacity-60"
              >
                {savingMeta ? "Saving..." : "Save Details"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
