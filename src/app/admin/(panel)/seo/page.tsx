import { SeoView } from "@/components/admin/showcase/SeoView";
import { readCmsDb } from "@/lib/cms-store";

export default async function AdminSeoPage() {
  const db = await readCmsDb();
  return (
    <SeoView
      pages={db.pages}
      sections={db.sections}
      landing={db.landing}
      siteUrl={db.settings.siteUrl || ""}
    />
  );
}
