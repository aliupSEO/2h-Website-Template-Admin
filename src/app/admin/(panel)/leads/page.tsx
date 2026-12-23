import { LeadsView } from "@/components/admin/showcase/ShowcaseViews";
import { readCmsDb } from "@/lib/cms-store";

export default async function AdminLeadsPage() {
  const db = await readCmsDb();
  return <LeadsView leads={db.leads} />;
}
