"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  readAdminSession,
  type AdminClientSession,
} from "@/lib/admin-client-auth";

export function AdminAuthGate({
  siteName,
  logoUrl,
  children,
}: {
  siteName: string;
  logoUrl?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [session, setSession] = useState<AdminClientSession | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const current = readAdminSession();
    if (!current) {
      router.replace("/admin/login");
      return;
    }
    setSession(current);
    setChecked(true);
  }, [router]);

  if (!checked || !session) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-black text-sm text-white/50">
        Checking session...
      </div>
    );
  }

  return (
    <AdminShell
      siteName={siteName}
      logoUrl={logoUrl}
      user={{ email: session.email, name: session.name }}
    >
      {children}
    </AdminShell>
  );
}
