import { SectionsView } from "@/components/admin/showcase/ShowcaseViews";
import { readCmsDb } from "@/lib/cms-store";

export default async function AdminSectionsPage() {
  const db = await readCmsDb();
  return <SectionsView sections={db.sections} />;
}
