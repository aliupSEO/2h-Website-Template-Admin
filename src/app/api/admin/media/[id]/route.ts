import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { ADMIN_VIEW_ONLY, getAdminSession, viewOnlyResponse } from "@/lib/auth";
import { readCmsDb, UPLOADS_DIR, writeCmsDb } from "@/lib/cms-store";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  if (ADMIN_VIEW_ONLY) return viewOnlyResponse();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as { alt?: string; caption?: string };
    const db = await readCmsDb();
    const index = db.media.findIndex((m) => m.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Media item not found." }, { status: 404 });
    }

    db.media[index] = {
      ...db.media[index],
      alt: body.alt !== undefined ? body.alt.trim() : db.media[index].alt,
      caption:
        body.caption !== undefined
          ? body.caption.trim()
          : db.media[index].caption,
    };

    await writeCmsDb(db);
    return NextResponse.json({ item: db.media[index] });
  } catch {
    return NextResponse.json(
      { error: "Failed to update media item." },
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
  const target = db.media.find((m) => m.id === id);
  if (!target) {
    return NextResponse.json({ error: "Media item not found." }, { status: 404 });
  }

  db.media = db.media.filter((m) => m.id !== id);
  await writeCmsDb(db);

  // Best-effort file cleanup
  try {
    const filePath = path.join(UPLOADS_DIR, path.basename(target.filename));
    await fs.unlink(filePath);
  } catch {
    // File may already be missing
  }

  return NextResponse.json({ ok: true });
}
