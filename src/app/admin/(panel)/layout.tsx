import { AdminShell } from "@/components/admin/AdminShell";
import { readCmsDb } from "@/lib/cms-store";

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const db = await readCmsDb();

  return (
    <AdminShell
      siteName={db.settings.siteName}
      logoUrl={db.settings.logoUrl}
      user={{ email: db.admin.email, name: db.admin.name }}
    >
      {children}
    </AdminShell>
  );
}
