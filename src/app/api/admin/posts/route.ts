import { NextResponse } from "next/server";
import crypto from "crypto";
import { ADMIN_VIEW_ONLY, getAdminSession, viewOnlyResponse } from "@/lib/auth";
import { readCmsDb, writeCmsDb } from "@/lib/cms-store";
import type { BlogPost } from "@/lib/types";
import { slugify } from "@/lib/utils";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = await readCmsDb();
  const sorted = [...db.posts].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
  return NextResponse.json({ posts: sorted });
}

export async function POST(request: Request) {
  if (ADMIN_VIEW_ONLY) return viewOnlyResponse();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<BlogPost>;
    const title = (body.title ?? "").trim();
    if (!title) {
      return NextResponse.json({ error: "Post title is required." }, { status: 400 });
    }

    const slug = slugify(body.slug?.trim() || title);
    if (!slug) {
      return NextResponse.json({ error: "Valid slug is required." }, { status: 400 });
    }

    const db = await readCmsDb();
    if (db.posts.some((p) => p.slug === slug)) {
      return NextResponse.json(
        { error: `A post with slug "/blog/${slug}" already exists.` },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const post: BlogPost = {
      id: `post-${crypto.randomBytes(6).toString("hex")}`,
      title,
      slug,
      excerpt: (body.excerpt ?? "").trim(),
      content: body.content ?? "",
      coverImage: (body.coverImage ?? "").trim(),
      category: (body.category ?? "General").trim() || "General",
      tags: Array.isArray(body.tags)
        ? body.tags.map((t) => String(t).trim()).filter(Boolean)
        : [],
      author: (body.author ?? db.admin.name ?? "Admin").trim(),
      status: body.status === "published" ? "published" : "draft",
      seoTitle: (body.seoTitle ?? title).trim(),
      seoDescription: (body.seoDescription ?? body.excerpt ?? "").trim(),
      focusKeyword: (body.focusKeyword ?? "").trim(),
      publishedAt: body.publishedAt || now,
      createdAt: now,
      updatedAt: now,
    };

    db.posts.unshift(post);
    await writeCmsDb(db);
    return NextResponse.json({ post }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create post." }, { status: 500 });
  }
}
