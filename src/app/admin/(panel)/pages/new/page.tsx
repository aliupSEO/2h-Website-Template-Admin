import { redirect } from "next/navigation";

// Creating pages is disabled in the view-only admin.
export default function AdminNewPageRedirect() {
  redirect("/admin/pages");
}
