import crypto from "crypto";
import type { NextConfig } from "next";

function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

const adminEmail = (
  process.env.ADMIN_EMAIL || "admin@2hwebsolutions.com"
)
  .trim()
  .toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD || "admin123456";
const adminName = (process.env.ADMIN_NAME || "Site Admin").trim();

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  env: {
    NEXT_PUBLIC_ADMIN_EMAIL: adminEmail,
    NEXT_PUBLIC_ADMIN_NAME: adminName,
    NEXT_PUBLIC_ADMIN_PASSWORD_HASH: sha256Hex(adminPassword),
  },
};

export default nextConfig;
