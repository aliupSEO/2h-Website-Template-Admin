import { LandingView } from "@/components/admin/showcase/ShowcaseViews";
import { readCmsDb } from "@/lib/cms-store";

export default async function AdminLandingPage() {
  const db = await readCmsDb();
  return <LandingView landing={db.landing} />;
}
