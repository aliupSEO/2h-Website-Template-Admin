import { NextResponse } from "next/server";
import { readCmsDb } from "@/lib/cms-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await readCmsDb();
  return NextResponse.json({
    settings: db.settings,
    landing: db.landing,
    navigation: db.navigation,
    pages: db.pages.filter((p) => p.status === "published"),
    sections: db.sections
      .filter((s) => s.visible)
      .sort((a, b) => a.order - b.order),
  });
}
