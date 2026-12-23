import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { DevicePreviewRoot } from "@/components/device-preview/DevicePreviewRoot";
import { readCmsDb } from "@/lib/cms-store";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const db = await readCmsDb();
  const { settings } = db;
  return {
    title: {
      default: settings.seoTitle || settings.siteName,
      template: `%s | ${settings.siteName}`,
    },
    description: settings.seoDescription || settings.tagline,
    icons: settings.faviconUrl
      ? {
          icon: settings.faviconUrl,
          shortcut: settings.faviconUrl,
          apple: settings.faviconUrl,
        }
      : undefined,
    openGraph: settings.ogImage
      ? {
          images: [{ url: settings.ogImage }],
        }
      : undefined,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const db = await readCmsDb();
  const isHex = (v?: string) => Boolean(v && /^#[0-9a-fA-F]{6}$/.test(v));
  const primary = isHex(db.settings.accentColor)
    ? db.settings.accentColor
    : "#c6f532";
  const secondary = isHex(db.settings.secondaryColor)
    ? db.settings.secondaryColor!
    : "#18181b";
  const background = isHex(db.settings.backgroundColor)
    ? db.settings.backgroundColor!
    : "#050506";
  const foreground = isHex(db.settings.textColor)
    ? db.settings.textColor!
    : "#fafafa";

  const themeVars = {
    "--brand-green": primary,
    "--primary": primary,
    "--ring": primary,
    "--secondary": secondary,
    "--background": background,
    "--foreground": foreground,
  } as CSSProperties;

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark`}
      style={themeVars}
    >
      <body className="min-h-screen bg-background text-foreground antialiased">
        <DevicePreviewRoot>{children}</DevicePreviewRoot>
      </body>
    </html>
  );
}
