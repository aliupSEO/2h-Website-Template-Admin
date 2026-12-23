import { NextResponse } from "next/server";
import { ADMIN_VIEW_ONLY, getAdminSession, viewOnlyResponse } from "@/lib/auth";
import { readCmsDb, updateNavigation } from "@/lib/cms-store";
import type { NavigationConfig } from "@/lib/types";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = await readCmsDb();
  return NextResponse.json({ navigation: db.navigation });
}

export async function PUT(request: Request) {
  if (ADMIN_VIEW_ONLY) return viewOnlyResponse();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<NavigationConfig>;
    const saved = await updateNavigation({
      headerLinks: Array.isArray(body.headerLinks) ? body.headerLinks : [],
      headerCtaLabel: typeof body.headerCtaLabel === "string" ? body.headerCtaLabel : "",
      headerCtaHref: typeof body.headerCtaHref === "string" ? body.headerCtaHref : "",
      footerLinks: Array.isArray(body.footerLinks) ? body.footerLinks : [],
    });
    return NextResponse.json({ navigation: saved });
  } catch {
    return NextResponse.json(
      { error: "Invalid navigation payload." },
      { status: 400 }
    );
  }
}
