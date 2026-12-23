"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Image as ImageIcon, Loader2, Save, Trash2 } from "lucide-react";
import { AdminSelect } from "@/components/admin/AdminSelect";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { RankMathSeoPanel } from "@/components/admin/RankMathSeoPanel";
import { HUB_ELEVATED_CARD_CLASS, HUB_FIELD_CLASS } from "@/lib/surfaces";
import type { BlogPost, PageStatus } from "@/lib/types";
import { cn, slugify } from "@/lib/utils";

type Props = {
  mode: "create" | "edit";
  initialPost?: BlogPost;
};

export function PostEditor({ mode, initialPost }: Props) {
  const router = useRouter();
  const [title, setTitle] = useState(initialPost?.title ?? "");
  const [slug, setSlug] = useState(initialPost?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt ?? "");
  const [content, setContent] = useState(initialPost?.content ?? "");
  const [coverImage, setCoverImage] = useState(initialPost?.coverImage ?? "");
  const [category, setCategory] = useState(initialPost?.category ?? "General");
  const [tagsText, setTagsText] = useState(
    (initialPost?.tags ?? []).join(", ")
  );
  const [author, setAuthor] = useState(initialPost?.author ?? "Admin");
  const [status, setStatus] = useState<PageStatus>(
    initialPost?.status ?? "published"
  );
  const [seoTitle, setSeoTitle] = useState(initialPost?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(
    initialPost?.seoDescription ?? ""
  );
  const [focusKeyword, setFocusKeyword] = useState(
    initialPost?.focusKeyword ?? ""
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      title,
      slug: slug || slugify(title),
      excerpt,
      content,
      coverImage,
      category,
      tags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      author,
      status,
      seoTitle,
      seoDescription,
      focusKeyword,
    };

    try {
      const url =
        mode === "create"
          ? "/api/admin/posts"
          : `/api/admin/posts/${initialPost?.id}`;
      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { post?: BlogPost; error?: string };
      if (!res.ok) {
        setError(data.error || "Failed to save post.");
        setSaving(false);
        return;
      }
      if (mode === "create" && data.post) {
        router.push(`/admin/posts/${data.post.id}`);
      } else {
        router.refresh();
      }
    } catch {
      setError("Network error while saving post.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!initialPost || !window.confirm("Delete this post permanently?")) return;
    await fetch(`/api/admin/posts/${initialPost.id}`, { method: "DELETE" });
    router.push("/admin/posts");
    router.refresh();
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/posts"
          className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#1f1f1f] px-3.5 py-1.5 text-xs font-medium text-white/75 hover:border-white/25 hover:text-white"
        >
          <ArrowLeft className="size-3.5" />
          All Posts
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-black shadow-[0_8px_18px_-10px_rgba(198,245,50,0.65)] transition-transform hover:scale-[1.02] disabled:opacity-60"
        >
          {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
          {mode === "create" ? "Publish Post" : "Save Post"}
        </button>
      </div>

      {error ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <div className={cn("space-y-4 rounded-2xl p-5", HUB_ELEVATED_CARD_CLASS)}>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/75">
                Post Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!slugTouched) setSlug(slugify(e.target.value));
                }}
                placeholder="e.g. How to Launch Faster with Next.js"
                className={cn(HUB_FIELD_CLASS, "text-base font-medium")}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/75">
                Post URL
              </label>
              <div className="flex items-center overflow-hidden rounded-xl bg-[#141414] outline outline-1 outline-white/[0.12]">
                <span className="border-r border-white/10 px-3 text-xs text-white/45">
                  /blog/
                </span>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(slugify(e.target.value));
                  }}
                  className="h-10 w-full bg-transparent px-3 font-mono text-xs text-white outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/75">
                Excerpt
              </label>
              <textarea
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Short summary shown on the blog index..."
                className="w-full rounded-xl bg-[#141414] p-3 text-sm text-white outline outline-1 outline-white/[0.12] placeholder:text-white/35 focus:outline-primary/60"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/75">
                Article Content
              </label>
              <textarea
                rows={16}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your article in Markdown..."
                className="w-full rounded-xl bg-[#141414] p-4 font-mono text-sm leading-relaxed text-white outline outline-1 outline-white/[0.12] placeholder:text-white/35 focus:outline-primary/60"
              />
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-5">
          <div className={cn("space-y-4 rounded-2xl p-5", HUB_ELEVATED_CARD_CLASS)}>
            <h2 className="text-sm font-semibold text-white">Post Settings</h2>
            <div>
              <label className="mb-1.5 block text-xs text-white/65">Status</label>
              <AdminSelect
                value={status}
                onChange={setStatus}
                options={[
                  { value: "published", label: "Published (Live)" },
                  { value: "draft", label: "Draft (Hidden)" },
                ]}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-white/65">Category</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. News, Guides, Case Studies"
                className={HUB_FIELD_CLASS}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-white/65">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="nextjs, seo, design"
                className={HUB_FIELD_CLASS}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-white/65">Author</label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className={HUB_FIELD_CLASS}
              />
            </div>
            {mode === "edit" ? (
              <button
                type="button"
                onClick={handleDelete}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 py-2 text-xs font-medium text-red-300 hover:bg-destructive/20"
              >
                <Trash2 className="size-3.5" />
                Delete Post
              </button>
            ) : null}
          </div>

          <div className={cn("space-y-3 rounded-2xl p-5", HUB_ELEVATED_CARD_CLASS)}>
            <h2 className="text-sm font-semibold text-white">Cover Image</h2>
            {coverImage ? (
              <div className="overflow-hidden rounded-xl border border-white/10 bg-[#141414]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverImage}
                  alt="Cover"
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex aspect-[16/9] flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#141414] text-xs text-white/45">
                <ImageIcon className="mb-1.5 size-5" />
                No cover image
              </div>
            )}
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="w-full cursor-pointer rounded-xl border border-white/14 bg-[#2a2a2a] py-2 text-xs font-medium text-white hover:border-primary/40 hover:text-primary"
            >
              {coverImage ? "Change Cover Image" : "Select Cover Image"}
            </button>
          </div>

          <RankMathSeoPanel
            pageTitle={title}
            slug={`blog/${slug}`}
            contentHtml={content}
            coverImage={coverImage}
            seoTitle={seoTitle}
            seoDescription={seoDescription}
            focusKeyword={focusKeyword}
            canonicalUrl=""
            noIndex={false}
            onSeoTitleChange={setSeoTitle}
            onSeoDescriptionChange={setSeoDescription}
            onFocusKeywordChange={setFocusKeyword}
            onCanonicalUrlChange={() => {}}
            onNoIndexChange={() => {}}
          />
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(item) => {
          setCoverImage(item.url);
          setPickerOpen(false);
        }}
        selectedUrl={coverImage || undefined}
      />
    </form>
  );
}
