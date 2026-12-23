import { PostsView } from "@/components/admin/showcase/ShowcaseViews";
import { readCmsDb } from "@/lib/cms-store";

export default async function AdminPostsPage() {
  const db = await readCmsDb();
  return <PostsView posts={db.posts} />;
}
