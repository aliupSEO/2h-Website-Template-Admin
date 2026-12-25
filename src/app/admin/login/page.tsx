"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Static Firebase Hosting has no login API — admin is a view-only showcase. */
export default function AdminLoginPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/admin");
  }, [router]);

  return null;
}
