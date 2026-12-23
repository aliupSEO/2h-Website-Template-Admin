import { NextResponse } from "next/server";
import {
  getAdminCredentialsFromEnv,
  setAdminSessionCookie,
  verifyAdminCredentials,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };
    const email = (body.email ?? "").trim();
    const password = body.password ?? "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    if (!getAdminCredentialsFromEnv()) {
      return NextResponse.json(
        {
          error:
            "Admin credentials are not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD in the .env file.",
        },
        { status: 500 }
      );
    }

    const account = verifyAdminCredentials(email, password);
    if (!account) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    await setAdminSessionCookie(account.email, account.name);
    return NextResponse.json({ user: account });
  } catch {
    return NextResponse.json(
      { error: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}
