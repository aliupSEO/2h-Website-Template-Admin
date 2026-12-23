import { PagesView } from "@/components/admin/showcase/ShowcaseViews";
import { readCmsDb } from "@/lib/cms-store";

export default async function AdminPagesPage() {
  const db = await readCmsDb();
  return <PagesView pages={db.pages} />;
}
