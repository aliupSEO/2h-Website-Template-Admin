"use client";

const SESSION_KEY = "cms_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export type AdminClientSession = {
  email: string;
  name: string;
  exp: number;
};

function expectedEmail(): string {
  return (process.env.NEXT_PUBLIC_ADMIN_EMAIL ?? "").trim().toLowerCase();
}

function expectedName(): string {
  return (process.env.NEXT_PUBLIC_ADMIN_NAME ?? "").trim() || "Site Admin";
}

function expectedPasswordHash(): string {
  return (process.env.NEXT_PUBLIC_ADMIN_PASSWORD_HASH ?? "").trim().toLowerCase();
}

export function credentialsConfigured(): boolean {
  return Boolean(expectedEmail() && expectedPasswordHash());
}

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const buffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function loginWithEnvCredentials(
  email: string,
  password: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!credentialsConfigured()) {
    return {
      ok: false,
      error:
        "Admin credentials are not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD, then restart the app.",
    };
  }

  const emailOk = email.trim().toLowerCase() === expectedEmail();
  const hash = await sha256Hex(password);
  const passwordOk = hash === expectedPasswordHash();

  if (!emailOk || !passwordOk) {
    return { ok: false, error: "Invalid email or password." };
  }

  const session: AdminClientSession = {
    email: expectedEmail(),
    name: expectedName(),
    exp: Date.now() + SESSION_TTL_MS,
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true };
}

export function readAdminSession(): AdminClientSession | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;

    const session = JSON.parse(raw) as AdminClientSession;
    if (!session?.email || typeof session.exp !== "number") {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }

    if (session.exp < Date.now() || session.email !== expectedEmail()) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

export function clearAdminSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SESSION_KEY);
}
