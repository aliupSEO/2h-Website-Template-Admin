import { NextResponse } from "next/server";
import { ADMIN_VIEW_ONLY, getAdminSession, viewOnlyResponse } from "@/lib/auth";
import { readCmsDb, writeCmsDb } from "@/lib/cms-store";
import type { CmsPage } from "@/lib/types";
import { slugify } from "@/lib/utils";

const RESERVED_SLUGS = new Set(["admin", "api", "login", "_next", "uploads"]);

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const db = await readCmsDb();
  const page = db.pages.find((p) => p.id === id);
  if (!page) {
    return NextResponse.json({ error: "Page not found." }, { status: 404 });
  }

  return NextResponse.json({ page });
}

export async function PATCH(request: Request, context: RouteContext) {
  if (ADMIN_VIEW_ONLY) return viewOnlyResponse();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as Partial<CmsPage>;
    const db = await readCmsDb();
    const index = db.pages.findIndex((p) => p.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Page not found." }, { status: 404 });
    }

    const existing = db.pages[index];
    const nextTitle =
      body.title !== undefined ? body.title.trim() : existing.title;
    if (!nextTitle) {
      return NextResponse.json(
        { error: "Page title cannot be empty." },
        { status: 400 }
      );
    }

    const nextSlug =
      body.slug !== undefined ? slugify(body.slug) : existing.slug;
    if (!nextSlug) {
      return NextResponse.json(
        { error: "A valid URL slug is required." },
        { status: 400 }
      );
    }

    if (RESERVED_SLUGS.has(nextSlug)) {
      return NextResponse.json(
        { error: `The slug "/${nextSlug}" is reserved.` },
        { status: 400 }
      );
    }

    if (db.pages.some((p) => p.slug === nextSlug && p.id !== id)) {
      return NextResponse.json(
        { error: `Another page already uses "/${nextSlug}".` },
        { status: 409 }
      );
    }

    const nextHeroImages =
      body.heroImages !== undefined
        ? Array.isArray(body.heroImages)
          ? body.heroImages
              .filter((u): u is string => typeof u === "string")
              .map((u) => u.trim())
              .filter(Boolean)
          : []
        : existing.heroImages;

    const nextCoverImage =
      body.coverImage !== undefined
        ? body.coverImage.trim()
        : nextHeroImages !== undefined
          ? (nextHeroImages[0] ?? "")
          : existing.coverImage;

    const updated: CmsPage = {
      ...existing,
      title: nextTitle,
      slug: nextSlug,
      excerpt:
        body.excerpt !== undefined ? body.excerpt.trim() : existing.excerpt,
      content: body.content !== undefined ? body.content : existing.content,
      coverImage: nextCoverImage,
      heroImages: nextHeroImages,
      status:
        body.status === "published" || body.status === "draft"
          ? body.status
          : existing.status,
      showInNav:
        body.showInNav !== undefined
          ? Boolean(body.showInNav)
          : existing.showInNav,
      navOrder:
        typeof body.navOrder === "number" ? body.navOrder : existing.navOrder,
      seoTitle:
        body.seoTitle !== undefined ? body.seoTitle.trim() : existing.seoTitle,
      seoDescription:
        body.seoDescription !== undefined
          ? body.seoDescription.trim()
          : existing.seoDescription,
      focusKeyword:
        body.focusKeyword !== undefined
          ? body.focusKeyword.trim()
          : existing.focusKeyword,
      canonicalUrl:
        body.canonicalUrl !== undefined
          ? body.canonicalUrl.trim()
          : existing.canonicalUrl,
      noIndex:
        body.noIndex !== undefined ? Boolean(body.noIndex) : existing.noIndex,
      updatedAt: new Date().toISOString(),
    };

    db.pages[index] = updated;
    await writeCmsDb(db);

    return NextResponse.json({ page: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update page." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  if (ADMIN_VIEW_ONLY) return viewOnlyResponse();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const db = await readCmsDb();
  const nextPages = db.pages.filter((p) => p.id !== id);
  if (nextPages.length === db.pages.length) {
    return NextResponse.json({ error: "Page not found." }, { status: 404 });
  }

  db.pages = nextPages;
  await writeCmsDb(db);
  return NextResponse.json({ ok: true });
}
