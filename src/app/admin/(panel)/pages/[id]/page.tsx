import { notFound } from "next/navigation";
import { PageDetailView } from "@/components/admin/showcase/ShowcaseViews";
import { readCmsDb } from "@/lib/cms-store";

export default async function AdminPageDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = await readCmsDb();
  const page = db.pages.find((p) => p.id === id);
  if (!page) notFound();

  return (
    <PageDetailView
      page={page}
      sections={db.sections}
      landing={db.landing}
      posts={db.posts}
    />
  );
}
