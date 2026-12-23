import { NextResponse } from "next/server";
import { ADMIN_VIEW_ONLY, getAdminSession, viewOnlyResponse } from "@/lib/auth";
import { readCmsDb, updateSections } from "@/lib/cms-store";
import type { PageSection } from "@/lib/types";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = await readCmsDb();
  return NextResponse.json({ sections: db.sections });
}

export async function PUT(request: Request) {
  if (ADMIN_VIEW_ONLY) return viewOnlyResponse();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { sections?: PageSection[] };
    if (!Array.isArray(body.sections)) {
      return NextResponse.json(
        { error: "Expected a sections array." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const cleaned: PageSection[] = body.sections.map((section, index) => ({
      id: section.id || `sec-${Date.now()}-${index}`,
      pageSlug: (section.pageSlug || "/").trim(),
      key: (section.key || `section-${index + 1}`).trim(),
      type: section.type || "text-image",
      title: section.title || "",
      subtitle: section.subtitle || "",
      body: section.body || "",
      imageUrl: section.imageUrl || "",
      imageAlt: section.imageAlt || "",
      ctaLabel: section.ctaLabel || "",
      ctaHref: section.ctaHref || "",
      visible: section.visible !== false,
      order: typeof section.order === "number" ? section.order : index,
      updatedAt: now,
    }));

    const saved = await updateSections(cleaned);
    return NextResponse.json({ sections: saved });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
