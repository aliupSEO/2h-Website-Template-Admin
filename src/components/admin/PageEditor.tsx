"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  Bold,
  ChevronLeft,
  ChevronRight,
  Eye,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Plus,
  Quote,
  Redo2,
  Save,
  Trash2,
  Underline,
  Undo2,
  Video,
  X,
} from "lucide-react";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { RankMathSeoPanel } from "@/components/admin/RankMathSeoPanel";
import { renderMarkdownToHtml } from "@/lib/markdown";
import { HUB_ELEVATED_CARD_CLASS, HUB_FIELD_CLASS } from "@/lib/surfaces";
import type { CmsPage, MediaItem, PageStatus } from "@/lib/types";
import { cn, slugify } from "@/lib/utils";

type PageEditorProps = {
  mode: "create" | "edit";
  initialPage?: CmsPage;
};

export function PageEditor({ mode, initialPage }: PageEditorProps) {
  const router = useRouter();
  const editorRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);

  const [title, setTitle] = useState(initialPage?.title ?? "");
  const [slug, setSlug] = useState(initialPage?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [excerpt, setExcerpt] = useState(initialPage?.excerpt ?? "");
  const [content, setContent] = useState(() =>
    initialPage?.content ? renderMarkdownToHtml(initialPage.content) : ""
  );
  const [heroImages, setHeroImages] = useState<string[]>(() => {
    if (initialPage?.heroImages && initialPage.heroImages.length > 0) {
      return initialPage.heroImages;
    }
    return initialPage?.coverImage ? [initialPage.coverImage] : [];
  });
  const coverImage = heroImages[0] ?? "";
  const [status, setStatus] = useState<PageStatus>(
    initialPage?.status ?? "published"
  );
  const [showInNav, setShowInNav] = useState(initialPage?.showInNav ?? true);
  const [navOrder, setNavOrder] = useState(initialPage?.navOrder ?? 1);
  const [seoTitle, setSeoTitle] = useState(initialPage?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(
    initialPage?.seoDescription ?? ""
  );
  const [focusKeyword, setFocusKeyword] = useState(
    initialPage?.focusKeyword ?? ""
  );
  const [canonicalUrl, setCanonicalUrl] = useState(
    initialPage?.canonicalUrl ?? ""
  );
  const [noIndex, setNoIndex] = useState(initialPage?.noIndex ?? false);

  const [tab, setTab] = useState<"write" | "preview">("write");
  const [sidebarTab, setSidebarTab] = useState<"page" | "seo">("page");
  const [selectedMedia, setSelectedMedia] = useState<HTMLElement | null>(null);
  const [pickerTarget, setPickerTarget] = useState<
    "cover" | "inline-image" | "inline-video" | null
  >(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!slugTouched) {
      setSlug(slugify(value));
    }
  };

  useEffect(() => {
    if (tab === "write" && editorRef.current && !initializedRef.current) {
      editorRef.current.innerHTML = content;
      initializedRef.current = true;
    }
    if (tab === "preview") {
      initializedRef.current = false;
    }
  }, [tab, content]);

  const syncFromEditor = () => {
    if (editorRef.current) {
      setContent(editorRef.current.innerHTML);
    }
  };

  const execFormat = (command: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    syncFromEditor();
  };

  const insertHtmlAtCursor = (html: string) => {
    const el = editorRef.current;
    if (!el) {
      setContent((prev) => `${prev}${html}`);
      return;
    }
    el.focus();
    document.execCommand("insertHTML", false, html);
    syncFromEditor();
  };

  const handleMediaSelect = (item: MediaItem) => {
    const isVideo =
      item.mimeType?.startsWith("video/") ||
      /\.(mp4|webm|mov)(\?.*)?$/i.test(item.url);
    if (pickerTarget === "cover") {
      setHeroImages((prev) =>
        prev.includes(item.url) ? prev : [...prev, item.url]
      );
    } else if (
      pickerTarget === "inline-video" ||
      (pickerTarget === "inline-image" && isVideo)
    ) {
      insertHtmlAtCursor(
        `<video src="${item.url}" controls playsinline style="width:66%;max-height:360px;" class="my-4 rounded-xl border border-white/10 bg-black"></video><p><br/></p>`
      );
    } else if (pickerTarget === "inline-image") {
      const safeAlt = (item.alt || item.originalName).replace(/"/g, "&quot;");
      insertHtmlAtCursor(
        `<img src="${item.url}" alt="${safeAlt}" style="width:50%;max-height:340px;" class="my-4 rounded-xl border border-white/10 object-contain" /><p><br/></p>`
      );
    }
    setPickerTarget(null);
  };

  const handleEditorClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.tagName === "IMG" || target.tagName === "VIDEO") {
      setSelectedMedia(target);
    } else {
      setSelectedMedia(null);
    }
  };

  const resizeSelectedMedia = (width: string) => {
    if (!selectedMedia) return;
    selectedMedia.style.width = width;
    selectedMedia.style.maxHeight = width === "100%" ? "480px" : "340px";
    syncFromEditor();
  };

  const alignSelectedMedia = (align: "left" | "center") => {
    if (!selectedMedia) return;
    selectedMedia.style.display = "block";
    selectedMedia.style.marginLeft = align === "center" ? "auto" : "0";
    selectedMedia.style.marginRight = align === "center" ? "auto" : "0";
    syncFromEditor();
  };

  const removeSelectedMedia = () => {
    if (!selectedMedia) return;
    selectedMedia.remove();
    setSelectedMedia(null);
    syncFromEditor();
  };

  const plainText = content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const wordCount = plainText ? plainText.split(" ").length : 0;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSavedMsg("");
    setSaving(true);

    const payload = {
      title,
      slug: slug || slugify(title),
      excerpt,
      content,
      coverImage,
      heroImages,
      status,
      showInNav,
      navOrder: Number(navOrder) || 1,
      seoTitle,
      seoDescription,
      focusKeyword,
      canonicalUrl,
      noIndex,
    };

    try {
      const url =
        mode === "create"
          ? "/api/admin/pages"
          : `/api/admin/pages/${initialPage!.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { page?: CmsPage; error?: string };
      if (!res.ok || !data.page) {
        setError(data.error || "Could not save page.");
        setSaving(false);
        return;
      }

      if (mode === "create") {
        router.push(`/admin/pages/${data.page.id}`);
        router.refresh();
      } else {
        setSavedMsg("Page saved successfully.");
        router.refresh();
      }
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!initialPage) return;
    if (!window.confirm(`Delete "${initialPage.title}" permanently?`)) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/pages/${initialPage.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        router.push("/admin/pages");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/pages"
            className="flex size-9 items-center justify-center rounded-xl border border-white/12 bg-[#1a1a1a] text-white/70 transition-colors hover:border-white/25 hover:text-white"
            aria-label="Back to pages"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
              {mode === "create" ? "Create New Page" : `Edit: ${title || "Page"}`}
            </h1>
            <p className="text-xs text-muted-foreground">
              URL: <code className="text-primary">/{slug || "your-slug"}</code>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {mode === "edit" && initialPage ? (
            <Link
              href={
                status === "published"
                  ? `/${slug || initialPage.slug}`
                  : `/${slug || initialPage.slug}?preview=1`
              }
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/14 bg-[#2a2a2a] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-white/25"
            >
              <Eye className="size-3.5" />
              {status === "published" ? "View Live" : "Preview Draft"}
            </Link>
          ) : null}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-black shadow-[0_8px_18px_-10px_rgba(198,245,50,0.65)] transition-transform hover:scale-[1.02] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Save className="size-3.5" />
            )}
            {mode === "create"
              ? status === "published"
                ? "Save & Publish"
                : "Save Draft"
              : "Save Changes"}
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      ) : null}

      {savedMsg ? (
        <div className="rounded-xl border border-primary/35 bg-primary/10 px-4 py-3 text-sm text-primary">
          {savedMsg}
        </div>
      ) : null}

      {/* WordPress-style 2-column layout */}
      <div className="grid items-start gap-5 lg:grid-cols-3">
        {/* Main Content Column */}
        <div className="space-y-4 lg:col-span-2">
          {/* Content Editor Card */}
          <div className={cn("overflow-hidden rounded-2xl", HUB_ELEVATED_CARD_CLASS)}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] px-4 py-3">
              {/* Formatting Toolbar */}
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => execFormat("formatBlock", "H2")}
                  className="cursor-pointer rounded-lg p-1.5 text-white/65 hover:bg-white/[0.08] hover:text-white"
                  title="Heading 2"
                >
                  <Heading2 className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat("formatBlock", "H3")}
                  className="cursor-pointer rounded-lg p-1.5 text-white/65 hover:bg-white/[0.08] hover:text-white"
                  title="Heading 3"
                >
                  <Heading3 className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat("bold")}
                  className="cursor-pointer rounded-lg p-1.5 text-white/65 hover:bg-white/[0.08] hover:text-white"
                  title="Bold"
                >
                  <Bold className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat("italic")}
                  className="cursor-pointer rounded-lg p-1.5 text-white/65 hover:bg-white/[0.08] hover:text-white"
                  title="Italic"
                >
                  <Italic className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat("underline")}
                  className="cursor-pointer rounded-lg p-1.5 text-white/65 hover:bg-white/[0.08] hover:text-white"
                  title="Underline"
                >
                  <Underline className="size-4" />
                </button>
                <span className="mx-1 h-4 w-px bg-white/10" />
                <button
                  type="button"
                  onClick={() => execFormat("justifyLeft")}
                  className="cursor-pointer rounded-lg p-1.5 text-white/65 hover:bg-white/[0.08] hover:text-white"
                  title="Align Left"
                >
                  <AlignLeft className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat("justifyCenter")}
                  className="cursor-pointer rounded-lg p-1.5 text-white/65 hover:bg-white/[0.08] hover:text-white"
                  title="Align Center"
                >
                  <AlignCenter className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat("justifyRight")}
                  className="cursor-pointer rounded-lg p-1.5 text-white/65 hover:bg-white/[0.08] hover:text-white"
                  title="Align Right"
                >
                  <AlignRight className="size-4" />
                </button>
                <span className="mx-1 h-4 w-px bg-white/10" />
                <button
                  type="button"
                  onClick={() => execFormat("insertUnorderedList")}
                  className="cursor-pointer rounded-lg p-1.5 text-white/65 hover:bg-white/[0.08] hover:text-white"
                  title="Bullet list"
                >
                  <List className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat("insertOrderedList")}
                  className="cursor-pointer rounded-lg p-1.5 text-white/65 hover:bg-white/[0.08] hover:text-white"
                  title="Numbered list"
                >
                  <ListOrdered className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat("formatBlock", "BLOCKQUOTE")}
                  className="cursor-pointer rounded-lg p-1.5 text-white/65 hover:bg-white/[0.08] hover:text-white"
                  title="Blockquote"
                >
                  <Quote className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    insertHtmlAtCursor('<hr class="my-6 border-white/10" /><p><br/></p>')
                  }
                  className="cursor-pointer rounded-lg p-1.5 text-white/65 hover:bg-white/[0.08] hover:text-white"
                  title="Divider line"
                >
                  <Minus className="size-4" />
                </button>
                <span className="mx-1 h-4 w-px bg-white/10" />
                <button
                  type="button"
                  onClick={() => execFormat("undo")}
                  className="cursor-pointer rounded-lg p-1.5 text-white/65 hover:bg-white/[0.08] hover:text-white"
                  title="Undo"
                >
                  <Undo2 className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat("redo")}
                  className="cursor-pointer rounded-lg p-1.5 text-white/65 hover:bg-white/[0.08] hover:text-white"
                  title="Redo"
                >
                  <Redo2 className="size-4" />
                </button>
                <span className="mx-1 h-4 w-px bg-white/10" />
                <button
                  type="button"
                  onClick={() => {
                    const url = window.prompt("Enter link URL:", "https://");
                    if (url) execFormat("createLink", url);
                  }}
                  className="cursor-pointer rounded-lg p-1.5 text-white/65 hover:bg-white/[0.08] hover:text-white"
                  title="Insert link"
                >
                  <Link2 className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPickerTarget("inline-image")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-primary hover:bg-white/[0.12]"
                  title="Insert image from Media Library"
                >
                  <ImageIcon className="size-3.5" />
                  Add Image
                </button>
                <button
                  type="button"
                  onClick={() => setPickerTarget("inline-video")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-primary hover:bg-white/[0.12]"
                  title="Insert video from Media Library"
                >
                  <Video className="size-3.5" />
                  Add Video
                </button>
              </div>

              {/* Write / Preview Tabs */}
              <div className="inline-flex rounded-full bg-[#141414] p-0.5 outline outline-1 outline-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setTab("write")}
                  className={cn(
                    "cursor-pointer rounded-full px-3 py-1 text-xs font-medium",
                    tab === "write"
                      ? "bg-primary font-semibold text-black"
                      : "text-white/60 hover:text-white"
                  )}
                >
                  Write
                </button>
                <button
                  type="button"
                  onClick={() => setTab("preview")}
                  className={cn(
                    "cursor-pointer rounded-full px-3 py-1 text-xs font-medium",
                    tab === "preview"
                      ? "bg-primary font-semibold text-black"
                      : "text-white/60 hover:text-white"
                  )}
                >
                  Preview
                </button>
              </div>
            </div>

            {tab === "write" ? (
              <div className="relative bg-[#141414]">
                {/* Media Resize / Delete Bar when an image or video is clicked */}
                {selectedMedia ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-primary/25 bg-primary/[0.08] px-4 py-2 text-xs">
                    <span className="font-medium text-primary">
                      {selectedMedia.tagName === "VIDEO" ? "Video" : "Image"} selected
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => resizeSelectedMedia("33%")}
                        className="cursor-pointer rounded-md bg-white/10 px-2 py-1 text-white hover:bg-white/20"
                      >
                        Small
                      </button>
                      <button
                        type="button"
                        onClick={() => resizeSelectedMedia("66%")}
                        className="cursor-pointer rounded-md bg-white/10 px-2 py-1 text-white hover:bg-white/20"
                      >
                        Medium
                      </button>
                      <button
                        type="button"
                        onClick={() => resizeSelectedMedia("100%")}
                        className="cursor-pointer rounded-md bg-white/10 px-2 py-1 text-white hover:bg-white/20"
                      >
                        Full
                      </button>
                      <button
                        type="button"
                        onClick={() => alignSelectedMedia("left")}
                        className="cursor-pointer rounded-md bg-white/10 px-2 py-1 text-white hover:bg-white/20"
                      >
                        Left
                      </button>
                      <button
                        type="button"
                        onClick={() => alignSelectedMedia("center")}
                        className="cursor-pointer rounded-md bg-white/10 px-2 py-1 text-white hover:bg-white/20"
                      >
                        Center
                      </button>
                      <button
                        type="button"
                        onClick={removeSelectedMedia}
                        className="cursor-pointer rounded-md bg-red-500/20 px-2 py-1 text-red-300 hover:bg-red-500/35"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : null}

                {!content ? (
                  <p className="pointer-events-none absolute top-5 left-5 text-sm text-white/30">
                    Start writing your page content or click Add Image / Add Video above...
                  </p>
                ) : null}
                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={syncFromEditor}
                  onClick={handleEditorClick}
                  className="min-h-[40rem] w-full p-5 text-sm leading-relaxed text-white outline-none [&_a]:text-primary [&_a]:underline [&_blockquote]:my-4 [&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:text-white/80 [&_h2]:mt-6 [&_h2]:mb-2 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:text-xl [&_h3]:font-semibold [&_img]:my-4 [&_img]:max-h-[340px] [&_img]:max-w-full [&_img]:cursor-pointer [&_img]:rounded-xl [&_img]:object-contain [&_img]:transition-all [&_img]:hover:ring-2 [&_img]:hover:ring-primary/60 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_video]:my-4 [&_video]:max-h-[360px] [&_video]:max-w-full [&_video]:cursor-pointer [&_video]:rounded-xl [&_video]:hover:ring-2 [&_video]:hover:ring-primary/60"
                />

                {/* Footer Status Bar */}
                <div className="flex items-center justify-between border-t border-white/[0.06] bg-[#111111] px-4 py-2 text-[11px] text-white/40">
                  <span>Tip: Click any image or video to resize or remove</span>
                  <span>
                    {wordCount} {wordCount === 1 ? "word" : "words"}
                  </span>
                </div>
              </div>
            ) : (
              <div
                className="min-h-[40rem] bg-[#141414] p-6"
                dangerouslySetInnerHTML={{
                  __html:
                    renderMarkdownToHtml(content) ||
                    '<p class="text-sm text-white/40">Nothing to preview yet.</p>',
                }}
              />
            )}
          </div>
        </div>

        {/* WordPress Gutenberg–style Right Inspector Sidebar with Page / SEO tabs */}
        <div className="space-y-4 lg:sticky lg:top-4">
          {/* Inspector Tab Switcher */}
          <div className="grid grid-cols-2 gap-1 rounded-2xl border border-white/[0.08] bg-[#141414] p-1">
            <button
              type="button"
              onClick={() => setSidebarTab("page")}
              className={cn(
                "cursor-pointer rounded-xl py-2 text-xs font-semibold transition-colors",
                sidebarTab === "page"
                  ? "bg-primary text-black"
                  : "text-white/65 hover:text-white"
              )}
            >
              Page Settings
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab("seo")}
              className={cn(
                "cursor-pointer rounded-xl py-2 text-xs font-semibold transition-colors",
                sidebarTab === "seo"
                  ? "bg-primary text-black"
                  : "text-white/65 hover:text-white"
              )}
            >
              SEO Analyzer
            </button>
          </div>

          {sidebarTab === "page" ? (
            <div className={cn("divide-y divide-white/[0.06] rounded-2xl", HUB_ELEVATED_CARD_CLASS)}>
              {/* 1. Basic Info */}
              <div className="space-y-3 p-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-white/80">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g. About Us, Pricing, Contact"
                    className={cn(HUB_FIELD_CLASS, "h-9 text-sm font-medium")}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-white/70">
                    Page URL
                  </label>
                  <div className="flex items-center overflow-hidden rounded-xl bg-[#141414] outline outline-1 outline-white/[0.12] focus-within:outline-primary/60">
                    <span className="border-r border-white/10 px-2.5 text-xs text-white/40">
                      /
                    </span>
                    <input
                      type="text"
                      required
                      value={slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setSlug(slugify(e.target.value));
                      }}
                      placeholder="about-us"
                      className="h-9 w-full bg-transparent px-2.5 font-mono text-xs text-white outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-white/70">
                    Short Summary <span className="text-white/35">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    placeholder="Brief description of this page..."
                    className={cn(HUB_FIELD_CLASS, "h-9 text-xs")}
                  />
                </div>
              </div>

              {/* 2. Visibility & Menu */}
              <div className="space-y-3 p-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-white/70">
                    Status
                  </label>
                  <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/[0.08] bg-[#141414] p-1">
                    <button
                      type="button"
                      onClick={() => setStatus("published")}
                      className={cn(
                        "cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-colors",
                        status === "published"
                          ? "bg-primary text-black"
                          : "text-white/60 hover:text-white"
                      )}
                    >
                      Published
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus("draft")}
                      className={cn(
                        "cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-colors",
                        status === "draft"
                          ? "bg-white/15 text-white"
                          : "text-white/60 hover:text-white"
                      )}
                    >
                      Draft
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#141414] px-3 py-2">
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-white/80">
                    <input
                      type="checkbox"
                      checked={showInNav}
                      onChange={(e) => setShowInNav(e.target.checked)}
                      className="size-3.5 accent-[#c6f532]"
                    />
                    <span>Show in Menu</span>
                  </label>
                  {showInNav ? (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-white/40">Order</span>
                      <input
                        type="number"
                        min={1}
                        max={99}
                        value={navOrder}
                        onChange={(e) => setNavOrder(Number(e.target.value))}
                        className="h-7 w-12 rounded-lg border border-white/12 bg-[#1f1f1f] px-2 text-center text-xs text-white outline-none focus:border-primary/60"
                      />
                    </div>
                  ) : null}
                </div>
              </div>

              {/* 3. Cover / Hero Images */}
              <div className="space-y-2.5 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-white/80">
                    Cover / Hero Images
                  </span>
                  {heroImages.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setHeroImages([])}
                      className="cursor-pointer text-[11px] text-white/45 hover:text-red-400"
                    >
                      Clear ({heroImages.length})
                    </button>
                  ) : null}
                </div>

                {heroImages.length > 0 ? (
                  <div className="grid grid-cols-3 gap-2">
                    {heroImages.map((imgUrl, idx) => (
                      <div
                        key={`${imgUrl}-${idx}`}
                        className={cn(
                          "group relative overflow-hidden rounded-lg border bg-[#141414]",
                          idx === 0 ? "border-primary/45" : "border-white/10"
                        )}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imgUrl}
                          alt={`Hero slide ${idx + 1}`}
                          className="aspect-[16/10] w-full object-cover"
                        />
                        <span className="absolute left-1 top-1 rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-semibold text-white/90">
                          {idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setHeroImages((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          title="Remove image"
                          className="absolute right-1 top-1 flex size-4 cursor-pointer items-center justify-center rounded-full bg-black/75 text-white/80 transition-colors hover:bg-red-500 hover:text-white"
                        >
                          <X className="size-2.5" />
                        </button>
                        {heroImages.length > 1 ? (
                          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/70 px-1 py-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() =>
                                setHeroImages((prev) => {
                                  if (idx === 0) return prev;
                                  const next = [...prev];
                                  [next[idx - 1], next[idx]] = [
                                    next[idx],
                                    next[idx - 1],
                                  ];
                                  return next;
                                })
                              }
                              title="Move left"
                              className="cursor-pointer rounded p-0.5 text-white/80 hover:text-primary disabled:opacity-30"
                            >
                              <ChevronLeft className="size-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === heroImages.length - 1}
                              onClick={() =>
                                setHeroImages((prev) => {
                                  if (idx === prev.length - 1) return prev;
                                  const next = [...prev];
                                  [next[idx], next[idx + 1]] = [
                                    next[idx + 1],
                                    next[idx],
                                  ];
                                  return next;
                                })
                              }
                              title="Move right"
                              className="cursor-pointer rounded p-0.5 text-white/80 hover:text-primary disabled:opacity-30"
                            >
                              <ChevronRight className="size-3" />
                            </button>
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : null}

                <button
                  type="button"
                  onClick={() => setPickerTarget("cover")}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-[#141414] py-2.5 text-xs font-medium text-white/75 transition-colors hover:border-primary/45 hover:text-primary"
                >
                  <Plus className="size-3.5" />
                  {heroImages.length > 0
                    ? "Add Another Image"
                    : "Add Cover / Hero Image"}
                </button>
              </div>

              {mode === "edit" ? (
                <div className="p-4">
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-destructive/25 bg-destructive/10 py-2 text-xs font-medium text-red-300 transition-colors hover:bg-destructive/20"
                  >
                    <Trash2 className="size-3.5" />
                    Delete Page
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            /* Rank Math–style SEO Panel in Right Sidebar */
            <RankMathSeoPanel
              pageTitle={title}
              slug={slug}
              contentHtml={content}
              coverImage={coverImage}
              seoTitle={seoTitle}
              seoDescription={seoDescription}
              focusKeyword={focusKeyword}
              canonicalUrl={canonicalUrl}
              noIndex={noIndex}
              onSeoTitleChange={setSeoTitle}
              onSeoDescriptionChange={setSeoDescription}
              onFocusKeywordChange={setFocusKeyword}
              onCanonicalUrlChange={setCanonicalUrl}
              onNoIndexChange={setNoIndex}
            />
          )}
        </div>
      </div>

      <MediaPickerModal
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        onSelect={handleMediaSelect}
        selectedUrl={pickerTarget === "cover" ? coverImage : undefined}
      />
    </form>
  );
}
