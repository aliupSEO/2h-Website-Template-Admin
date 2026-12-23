import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/lib/auth";
import { readCmsDb } from "@/lib/cms-store";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const db = await readCmsDb();

  return (
    <AdminShell
      siteName={db.settings.siteName}
      logoUrl={db.settings.logoUrl}
      user={{ email: session.email, name: session.name }}
    >
      {children}
    </AdminShell>
  );
}
