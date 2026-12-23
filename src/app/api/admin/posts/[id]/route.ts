import { NextResponse } from "next/server";
import { ADMIN_VIEW_ONLY, getAdminSession, viewOnlyResponse } from "@/lib/auth";
import { readCmsDb, writeCmsDb } from "@/lib/cms-store";
import type { BlogPost } from "@/lib/types";
import { slugify } from "@/lib/utils";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const db = await readCmsDb();
  const post = db.posts.find((p) => p.id === id);
  if (!post) {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }
  return NextResponse.json({ post });
}

export async function PATCH(request: Request, context: RouteContext) {
  if (ADMIN_VIEW_ONLY) return viewOnlyResponse();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as Partial<BlogPost>;
    const db = await readCmsDb();
    const index = db.posts.findIndex((p) => p.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }

    const existing = db.posts[index];
    const nextTitle = body.title !== undefined ? body.title.trim() : existing.title;
    const nextSlug = body.slug !== undefined ? slugify(body.slug) : existing.slug;
    if (!nextTitle || !nextSlug) {
      return NextResponse.json({ error: "Title and slug are required." }, { status: 400 });
    }
    if (db.posts.some((p) => p.slug === nextSlug && p.id !== id)) {
      return NextResponse.json(
        { error: `Another post already uses "/blog/${nextSlug}".` },
        { status: 409 }
      );
    }

    const updated: BlogPost = {
      ...existing,
      title: nextTitle,
      slug: nextSlug,
      excerpt: body.excerpt !== undefined ? body.excerpt.trim() : existing.excerpt,
      content: body.content !== undefined ? body.content : existing.content,
      coverImage:
        body.coverImage !== undefined ? body.coverImage.trim() : existing.coverImage,
      category:
        body.category !== undefined ? body.category.trim() || "General" : existing.category,
      tags: Array.isArray(body.tags)
        ? body.tags.map((t) => String(t).trim()).filter(Boolean)
        : existing.tags,
      author: body.author !== undefined ? body.author.trim() : existing.author,
      status: body.status === "published" || body.status === "draft" ? body.status : existing.status,
      seoTitle: body.seoTitle !== undefined ? body.seoTitle.trim() : existing.seoTitle,
      seoDescription:
        body.seoDescription !== undefined
          ? body.seoDescription.trim()
          : existing.seoDescription,
      focusKeyword:
        body.focusKeyword !== undefined ? body.focusKeyword.trim() : existing.focusKeyword,
      updatedAt: new Date().toISOString(),
    };

    db.posts[index] = updated;
    await writeCmsDb(db);
    return NextResponse.json({ post: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update post." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  if (ADMIN_VIEW_ONLY) return viewOnlyResponse();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const db = await readCmsDb();
  db.posts = db.posts.filter((p) => p.id !== id);
  await writeCmsDb(db);
  return NextResponse.json({ ok: true });
}
