import { AdminAuthGate } from "@/components/admin/AdminAuthGate";
import { readCmsDb } from "@/lib/cms-store";

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const db = await readCmsDb();

  return (
    <AdminAuthGate
      siteName={db.settings.siteName}
      logoUrl={db.settings.logoUrl}
    >
      {children}
    </AdminAuthGate>
  );
}
