import { redirect } from "next/navigation";

// The AI agent guide was an editing tool. The view-only admin links to the overview instead.
export default function AdminAgentRedirect() {
  redirect("/admin");
}
