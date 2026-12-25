import { ShowcaseOverview } from "@/components/admin/showcase/ShowcaseOverview";
import { getAdminCredentialsFromEnv } from "@/lib/auth";
import { readCmsDb } from "@/lib/cms-store";

export default async function AdminOverviewPage() {
  const db = await readCmsDb();
  const credentials = getAdminCredentialsFromEnv();

  return (
    <ShowcaseOverview
      settings={db.settings}
      pages={db.pages}
      posts={db.posts}
      sections={db.sections}
      media={db.media}
      leads={db.leads}
      landing={db.landing}
      adminEmail={credentials?.email ?? ""}
    />
  );
}
