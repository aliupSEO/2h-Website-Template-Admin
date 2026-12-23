import { NextResponse } from "next/server";
import { ADMIN_VIEW_ONLY, getAdminSession, viewOnlyResponse } from "@/lib/auth";
import { readCmsDb, writeCmsDb } from "@/lib/cms-store";
import type { LeadStatus } from "@/lib/types";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = await readCmsDb();
  return NextResponse.json({ leads: db.leads });
}

export async function PATCH(request: Request) {
  if (ADMIN_VIEW_ONLY) return viewOnlyResponse();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { id?: string; status?: LeadStatus };
    if (!body.id || !body.status) {
      return NextResponse.json({ error: "Missing id or status." }, { status: 400 });
    }
    const db = await readCmsDb();
    const target = db.leads.find((l) => l.id === body.id);
    if (!target) {
      return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    }
    target.status = body.status;
    await writeCmsDb(db);
    return NextResponse.json({ lead: target });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  if (ADMIN_VIEW_ONLY) return viewOnlyResponse();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing lead id." }, { status: 400 });
  }

  const db = await readCmsDb();
  db.leads = db.leads.filter((l) => l.id !== id);
  await writeCmsDb(db);
  return NextResponse.json({ ok: true });
}
