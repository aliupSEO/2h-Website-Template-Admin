import { redirect } from "next/navigation";

// Creating posts is disabled in the view-only admin.
export default function AdminNewPostRedirect() {
  redirect("/admin/posts");
}
