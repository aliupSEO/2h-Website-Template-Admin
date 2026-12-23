import { NextResponse } from "next/server";
import {
  ADMIN_VIEW_ONLY,
  getAdminSession,
  viewOnlyResponse,
  hashPassword,
  setAdminSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { readCmsDb, updateAdminAccount, updateSettings } from "@/lib/cms-store";
import type { SiteSettings } from "@/lib/types";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await readCmsDb();
  return NextResponse.json({
    settings: db.settings,
    admin: {
      email: db.admin.email,
      name: db.admin.name,
    },
  });
}

export async function PUT(request: Request) {
  if (ADMIN_VIEW_ONLY) return viewOnlyResponse();
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      settings?: Partial<SiteSettings>;
      account?: {
        name?: string;
        email?: string;
        currentPassword?: string;
        newPassword?: string;
      };
    };

    let updatedSettings;
    if (body.settings) {
      updatedSettings = await updateSettings(body.settings);
    }

    if (body.account) {
      const db = await readCmsDb();
      const nextEmail = (body.account.email ?? db.admin.email)
        .trim()
        .toLowerCase();
      const nextName = (body.account.name ?? db.admin.name).trim() || "Admin";

      let nextPasswordHash = db.admin.passwordHash;
      if (body.account.newPassword) {
        if (body.account.newPassword.length < 6) {
          return NextResponse.json(
            { error: "New password must be at least 6 characters." },
            { status: 400 }
          );
        }
        if (
          !body.account.currentPassword ||
          !verifyPassword(body.account.currentPassword, db.admin.passwordHash)
        ) {
          return NextResponse.json(
            { error: "Current password is incorrect." },
            { status: 400 }
          );
        }
        nextPasswordHash = hashPassword(body.account.newPassword);
      }

      await updateAdminAccount({
        email: nextEmail,
        name: nextName,
        passwordHash: nextPasswordHash,
      });

      await setAdminSessionCookie(nextEmail, nextName);
    }

    const freshDb = await readCmsDb();
    return NextResponse.json({
      settings: updatedSettings ?? freshDb.settings,
      admin: {
        email: freshDb.admin.email,
        name: freshDb.admin.name,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to save settings." },
      { status: 500 }
    );
  }
}
