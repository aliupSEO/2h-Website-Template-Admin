import { NextResponse } from "next/server";
import { ADMIN_VIEW_ONLY, getAdminSession, viewOnlyResponse } from "@/lib/auth";
import { readCmsDb, updateLanding } from "@/lib/cms-store";
import type { LandingConfig } from "@/lib/types";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await readCmsDb();
  return NextResponse.json({ landing: db.landing });
}

export async function PUT(request: Request) {
  if (ADMIN_VIEW_ONLY) return viewOnlyResponse();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<LandingConfig>;
    const landing = await updateLanding(body);
    return NextResponse.json({ landing });
  } catch {
    return NextResponse.json(
      { error: "Failed to save landing page settings." },
      { status: 500 }
    );
  }
}
