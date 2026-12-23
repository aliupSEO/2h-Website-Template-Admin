import { SettingsView } from "@/components/admin/showcase/SettingsView";
import { readCmsDb } from "@/lib/cms-store";

export default async function AdminSettingsPage() {
  const db = await readCmsDb();

  return <SettingsView settings={db.settings} />;
}
