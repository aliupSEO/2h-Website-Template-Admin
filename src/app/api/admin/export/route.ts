import { NextResponse } from "next/server";
import { ADMIN_VIEW_ONLY, getAdminSession, viewOnlyResponse } from "@/lib/auth";
import { readCmsDb, writeCmsDb } from "@/lib/cms-store";
import type { CmsDatabase } from "@/lib/types";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await readCmsDb();
  const payload = {
    version: db.version,
    exportedAt: new Date().toISOString(),
    settings: db.settings,
    landing: db.landing,
    navigation: db.navigation,
    pages: db.pages,
    posts: db.posts,
    leads: db.leads,
    sections: db.sections,
    media: db.media,
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="site-template-export.json"`,
    },
  });
}

export async function POST(request: Request) {
  if (ADMIN_VIEW_ONLY) return viewOnlyResponse();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const incoming = (await request.json()) as Partial<CmsDatabase>;
    if (!incoming.settings || !incoming.landing || !Array.isArray(incoming.pages)) {
      return NextResponse.json(
        { error: "Invalid template JSON format." },
        { status: 400 }
      );
    }

    const currentDb = await readCmsDb();
    const merged: CmsDatabase = {
      version: currentDb.version,
      admin: currentDb.admin,
      settings: {
        ...currentDb.settings,
        ...incoming.settings,
      },
      landing: {
        ...currentDb.landing,
        ...incoming.landing,
      },
      navigation: {
        ...currentDb.navigation,
        ...(incoming.navigation ?? {}),
      },
      pages: incoming.pages,
      posts: Array.isArray(incoming.posts) ? incoming.posts : currentDb.posts,
      leads: Array.isArray(incoming.leads) ? incoming.leads : currentDb.leads,
      sections: Array.isArray(incoming.sections)
        ? incoming.sections
        : currentDb.sections,
      media: Array.isArray(incoming.media) ? incoming.media : currentDb.media,
    };

    await writeCmsDb(merged);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Could not import template JSON." },
      { status: 500 }
    );
  }
}
