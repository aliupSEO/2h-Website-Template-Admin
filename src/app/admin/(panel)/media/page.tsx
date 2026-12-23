import { MediaView } from "@/components/admin/showcase/ShowcaseViews";
import { readCmsDb } from "@/lib/cms-store";

export default async function AdminMediaPage() {
  const db = await readCmsDb();
  return <MediaView media={db.media} />;
}
