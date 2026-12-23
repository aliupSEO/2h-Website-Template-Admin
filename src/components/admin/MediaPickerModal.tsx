"use client";

import { useEffect, useState } from "react";
import { Check, Image as ImageIcon, Loader2, Upload, X } from "lucide-react";
import { HUB_DIALOG_SHELL_CLASS } from "@/lib/surfaces";
import type { MediaItem } from "@/lib/types";
import { cn, formatBytes } from "@/lib/utils";

type MediaPickerModalProps = {
  open: boolean;
  onClose: () => void;
  onSelect: (item: MediaItem) => void;
  selectedUrl?: string;
};

export function MediaPickerModal({
  open,
  onClose,
  onSelect,
  selectedUrl,
}: MediaPickerModalProps) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError("");
    fetch("/api/admin/media")
      .then((res) => res.json())
      .then((data: { media?: MediaItem[] }) => {
        setItems(data.media ?? []);
      })
      .catch(() => setError("Could not load media library."))
      .finally(() => setLoading(false));
  }, [open]);

  if (!open) return null;

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", files[0]);
      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { item?: MediaItem; error?: string };
      if (!res.ok || !data.item) {
        setError(data.error || "Upload failed.");
      } else {
        setItems((prev) => [data.item!, ...prev]);
        onSelect(data.item);
        onClose();
      }
    } catch {
      setError("Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div
        className={cn(
          "flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl",
          HUB_DIALOG_SHELL_CLASS
        )}
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-white">
              Select or Upload Image
            </h2>
            <p className="text-xs text-muted-foreground">
              Choose an existing image from your library or upload a new one.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-white/50 hover:bg-white/[0.06] hover:text-white"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-black transition-opacity hover:opacity-90">
            {uploading ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Upload className="size-3.5" />
            )}
            {uploading ? "Uploading..." : "Upload New Image"}
            <input
              type="file"
              accept="image/*,video/mp4,video/webm,video/quicktime"
              className="hidden"
              disabled={uploading}
              onChange={(e) => handleUpload(e.target.files)}
            />
          </label>
          <span className="text-xs text-white/45">
            {items.length} {items.length === 1 ? "image" : "images"} available
          </span>
        </div>

        {error ? (
          <div className="mx-5 mt-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2 text-xs text-red-300">
            {error}
          </div>
        ) : null}

        <div className="hub-scrollbar flex-1 overflow-y-auto p-5">
          {loading ? (
            <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
              <Loader2 className="mr-2 size-4 animate-spin text-primary" />
              Loading media...
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#141414] text-center">
              <ImageIcon className="mb-2 size-7 text-white/30" />
              <p className="text-sm font-medium text-white/75">
                No images uploaded yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Upload your first image using the button above.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {items.map((item) => {
                const isSelected = selectedUrl === item.url;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelect(item);
                      onClose();
                    }}
                    className={cn(
                      "group relative cursor-pointer overflow-hidden rounded-xl border bg-[#141414] text-left transition-all",
                      isSelected
                        ? "border-primary ring-2 ring-primary/40"
                        : "border-white/10 hover:border-primary/50"
                    )}
                  >
                    <div className="aspect-square overflow-hidden bg-black">
                      {item.mimeType?.startsWith("video/") ? (
                        <video
                          src={item.url}
                          muted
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
                    {isSelected ? (
                      <span className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-primary text-black">
                        <Check className="size-3.5" />
                      </span>
                    ) : null}
                    <div className="p-2">
                      <p className="truncate text-[11px] font-medium text-white">
                        {item.originalName}
                      </p>
                      <p className="text-[10px] text-white/45">
                        {formatBytes(item.size)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
