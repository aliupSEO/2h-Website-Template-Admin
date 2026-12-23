import { notFound } from "next/navigation";
import { PostDetailView } from "@/components/admin/showcase/ShowcaseViews";
import { readCmsDb } from "@/lib/cms-store";

export default async function AdminPostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = await readCmsDb();
  const post = db.posts.find((p) => p.id === id);
  if (!post) notFound();

  return <PostDetailView post={post} />;
}
