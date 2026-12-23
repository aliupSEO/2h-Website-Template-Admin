import { NextResponse } from "next/server";
import crypto from "crypto";
import { ADMIN_VIEW_ONLY, getAdminSession, viewOnlyResponse } from "@/lib/auth";
import { readCmsDb, writeCmsDb } from "@/lib/cms-store";
import type { CmsPage } from "@/lib/types";
import { slugify } from "@/lib/utils";

const RESERVED_SLUGS = new Set(["admin", "api", "login", "_next", "uploads"]);

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await readCmsDb();
  const sorted = [...db.pages].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
  return NextResponse.json({ pages: sorted });
}

export async function POST(request: Request) {
  if (ADMIN_VIEW_ONLY) return viewOnlyResponse();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<CmsPage>;
    const title = (body.title ?? "").trim();
    if (!title) {
      return NextResponse.json(
        { error: "Page title is required." },
        { status: 400 }
      );
    }

    const slug = slugify(body.slug?.trim() || title);
    if (!slug) {
      return NextResponse.json(
        { error: "A valid URL slug is required." },
        { status: 400 }
      );
    }

    if (RESERVED_SLUGS.has(slug)) {
      return NextResponse.json(
        { error: `The slug "/${slug}" is reserved. Please choose another.` },
        { status: 400 }
      );
    }

    const db = await readCmsDb();
    if (db.pages.some((p) => p.slug === slug)) {
      return NextResponse.json(
        { error: `A page with slug "/${slug}" already exists.` },
        { status: 409 }
      );
    }

    const heroImages = Array.isArray(body.heroImages)
      ? body.heroImages
          .filter((u): u is string => typeof u === "string")
          .map((u) => u.trim())
          .filter(Boolean)
      : [];
    const coverImage = (body.coverImage ?? heroImages[0] ?? "").trim();

    const now = new Date().toISOString();
    const newPage: CmsPage = {
      id: `page-${crypto.randomBytes(6).toString("hex")}`,
      title,
      slug,
      excerpt: (body.excerpt ?? "").trim(),
      content: body.content ?? "",
      coverImage,
      heroImages: heroImages.length > 0 ? heroImages : coverImage ? [coverImage] : [],
      status: body.status === "published" ? "published" : "draft",
      showInNav: Boolean(body.showInNav),
      navOrder:
        typeof body.navOrder === "number"
          ? body.navOrder
          : db.pages.length + 1,
      seoTitle: (body.seoTitle ?? title).trim(),
      seoDescription: (body.seoDescription ?? body.excerpt ?? "").trim(),
      focusKeyword: (body.focusKeyword ?? "").trim(),
      canonicalUrl: (body.canonicalUrl ?? "").trim(),
      noIndex: Boolean(body.noIndex),
      createdAt: now,
      updatedAt: now,
    };

    db.pages.unshift(newPage);
    await writeCmsDb(db);

    return NextResponse.json({ page: newPage }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create page." },
      { status: 500 }
    );
  }
}
