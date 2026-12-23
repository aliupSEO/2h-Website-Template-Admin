import { NavigationView } from "@/components/admin/showcase/ShowcaseViews";
import { readCmsDb } from "@/lib/cms-store";

export default async function AdminNavigationPage() {
  const db = await readCmsDb();
  return <NavigationView navigation={db.navigation} />;
}
