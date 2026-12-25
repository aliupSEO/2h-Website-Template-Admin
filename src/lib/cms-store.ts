import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { hashPassword } from "./auth";
import type {
  AdminAccount,
  BlogPost,
  CmsDatabase,
  CmsPage,
  LandingConfig,
  LeadSubmission,
  MediaItem,
  NavigationConfig,
  PageSection,
  SiteSettings,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "cms-data.json");
export const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

function createDefaultDatabase(): CmsDatabase {
  const defaultSiteName =
    process.env.NEXT_PUBLIC_SITE_NAME || "2H Websolutions";
  const defaultSiteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const defaultEmail =
    process.env.ADMIN_EMAIL || "admin@2hwebsolutions.com";
  const defaultPassword =
    process.env.ADMIN_PASSWORD || "admin123456";
  const defaultAdminName =
    process.env.ADMIN_NAME || "Site Admin";

  return {
    version: 1,
    admin: {
      email: defaultEmail.toLowerCase(),
      name: defaultAdminName,
      passwordHash: hashPassword(defaultPassword),
    },
    settings: {
      siteName: defaultSiteName,
      tagline: "Modern digital experiences built fast",
      siteUrl: defaultSiteUrl,
      logoUrl: "",
      accentColor: "#c6f532",
      footerText: `© ${new Date().getFullYear()} ${defaultSiteName}. All rights reserved.`,
      contactEmail: defaultEmail,
      maintenanceMode: false,
      showAdminLink: true,
      seoTitle: `${defaultSiteName} — Coming Soon`,
      seoDescription:
        "Our new website is currently being crafted. Explore published pages or get in touch with our team.",
      ogImage: "",
      socialLinks: {
        linkedin: "",
        instagram: "",
        twitter: "",
        github: "",
        facebook: "",
      },
    },
    landing: {
      statusLabel: "Template is ready",
      badge: "2h Web Template",
      headline: "Ready to Build",
      subheadline:
        "Next.js CMS template with built-in admin panel, media library, and dynamic pages. Just set your env vars and start building.",
      primaryCtaLabel: "Open Admin Panel",
      primaryCtaHref: "/admin",
      secondaryCtaLabel: "Contact Team",
      secondaryCtaHref: "#contact",
      heroImage: "",
      features: [
        {
          id: "feat-1",
          title: "Set env vars",
          description:
            "Copy .env.example → .env.local and configure your site name, URL, and admin credentials.",
        },
        {
          id: "feat-2",
          title: "Add your pages",
          description:
            "Create, edit, publish, or draft pages from /admin and upload media directly to the library.",
        },
        {
          id: "feat-3",
          title: "Deploy",
          description:
            "Push to Vercel or any Node host. Clone this template to spin up new client websites in minutes.",
        },
      ],
      contactTitle: "Stay in the loop",
      contactSubtitle:
        "Have a question or want early access before launch? Reach out directly and we will respond quickly.",
      contactEmail: defaultEmail,
    },
    pages: [
      {
        id: "page-home",
        title: "Home",
        slug: "home",
        excerpt:
          "Manage your pages, photos, videos, and messages from one simple dashboard.",
        content:
          "# Ready to Launch\n\nWelcome to your Next.js CMS website.",
        coverImage: "",
        status: "published",
        showInNav: true,
        navOrder: 0,
        seoTitle: `${defaultSiteName} — Ready to Build`,
        seoDescription:
          "Next.js CMS template with built-in admin panel, media library, and dynamic pages.",
        createdAt: "2026-12-01T10:00:00.000Z",
        updatedAt: "2026-12-21T10:00:00.000Z",
      },
      {
        id: "page-about",
        title: "About",
        slug: "about",
        excerpt: "Who we are and what we build.",
        content:
          "# About\n\nThis is a starter About page. Replace this copy with your studio story.",
        coverImage: "",
        status: "published",
        showInNav: true,
        navOrder: 1,
        seoTitle: `About — ${defaultSiteName}`,
        seoDescription: `Learn more about ${defaultSiteName}.`,
        createdAt: "2026-12-01T10:00:00.000Z",
        updatedAt: "2026-12-21T10:00:00.000Z",
      },
    ],
    posts: [
      {
        id: "post-welcome",
        title: "Welcome",
        slug: "welcome",
        excerpt: "A starter article for the blog.",
        content:
          "# Welcome\n\nThis is a sample post so the blog can be statically exported to Firebase Hosting.",
        coverImage: "",
        category: "News",
        tags: ["welcome"],
        author: defaultAdminName,
        status: "published",
        seoTitle: "Welcome",
        seoDescription: "A starter article for the blog.",
        publishedAt: "2026-12-21T10:00:00.000Z",
        createdAt: "2026-12-01T10:00:00.000Z",
        updatedAt: "2026-12-21T10:00:00.000Z",
      },
    ],
    leads: [],
    sections: [],
    navigation: {
      headerLinks: [
        { id: "nav-home", label: "Home", href: "/" },
        { id: "nav-about", label: "About", href: "/about" },
      ],
      headerCtaLabel: "Contact",
      headerCtaHref: "#contact",
      footerLinks: [{ id: "foot-home", label: "Home", href: "/" }],
    },
    media: [],
  };
}

async function ensureDirs(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

function normalizeDb(raw: Partial<CmsDatabase>): CmsDatabase {
  const defaults = createDefaultDatabase();
  return {
    ...defaults,
    ...raw,
    admin: { ...defaults.admin, ...(raw.admin ?? {}) },
    settings: {
      ...defaults.settings,
      ...(raw.settings ?? {}),
      socialLinks: {
        ...defaults.settings.socialLinks,
        ...(raw.settings?.socialLinks ?? {}),
      },
    },
    landing: { ...defaults.landing, ...(raw.landing ?? {}) },
    navigation: {
      ...defaults.navigation,
      ...(raw.navigation ?? {}),
    },
    pages: Array.isArray(raw.pages) ? raw.pages : defaults.pages,
    posts: Array.isArray(raw.posts) ? raw.posts : defaults.posts,
    leads: Array.isArray(raw.leads) ? raw.leads : defaults.leads,
    sections: Array.isArray(raw.sections) ? raw.sections : defaults.sections,
    media: Array.isArray(raw.media) ? raw.media : defaults.media,
  };
}

export async function readCmsDb(): Promise<CmsDatabase> {
  await ensureDirs();
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    return normalizeDb(JSON.parse(raw) as Partial<CmsDatabase>);
  } catch {
    const seeded = createDefaultDatabase();
    try {
      await fs.writeFile(DATA_FILE, JSON.stringify(seeded, null, 2), {
        encoding: "utf8",
        flag: "wx",
      });
      return seeded;
    } catch {
      try {
        const existing = await fs.readFile(DATA_FILE, "utf8");
        return normalizeDb(JSON.parse(existing) as Partial<CmsDatabase>);
      } catch {
        return seeded;
      }
    }
  }
}

export async function writeCmsDb(db: CmsDatabase): Promise<void> {
  await ensureDirs();
  const payload = JSON.stringify(db, null, 2);
  const tmpFile = `${DATA_FILE}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(tmpFile, payload, "utf8");
  try {
    await fs.rename(tmpFile, DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, payload, "utf8");
    await fs.unlink(tmpFile).catch(() => {});
  }
}

export async function getPublishedNavPages(): Promise<CmsPage[]> {
  const db = await readCmsDb();
  return db.pages
    .filter((p) => p.status === "published" && p.showInNav)
    .sort((a, b) => a.navOrder - b.navOrder);
}

export async function getPageBySlug(slug: string): Promise<CmsPage | undefined> {
  const db = await readCmsDb();
  return db.pages.find((p) => p.slug === slug);
}

export async function getPageById(id: string): Promise<CmsPage | undefined> {
  const db = await readCmsDb();
  return db.pages.find((p) => p.id === id);
}

export async function updateSettings(
  patch: Partial<SiteSettings>
): Promise<SiteSettings> {
  const db = await readCmsDb();
  db.settings = {
    ...db.settings,
    ...patch,
    socialLinks: {
      ...db.settings.socialLinks,
      ...(patch.socialLinks ?? {}),
    },
  };
  await writeCmsDb(db);
  return db.settings;
}

export async function updateLanding(
  patch: Partial<LandingConfig>
): Promise<LandingConfig> {
  const db = await readCmsDb();
  db.landing = {
    ...db.landing,
    ...patch,
  };
  await writeCmsDb(db);
  return db.landing;
}

export async function updateAdminAccount(
  patch: Partial<AdminAccount>
): Promise<AdminAccount> {
  const db = await readCmsDb();
  db.admin = {
    ...db.admin,
    ...patch,
  };
  await writeCmsDb(db);
  return db.admin;
}

export async function addMediaItem(item: MediaItem): Promise<MediaItem> {
  const db = await readCmsDb();
  db.media.unshift(item);
  await writeCmsDb(db);
  return item;
}

export async function updateSections(
  sections: PageSection[]
): Promise<PageSection[]> {
  const db = await readCmsDb();
  db.sections = sections;
  await writeCmsDb(db);
  return db.sections;
}

export async function getSectionsByPageSlug(
  pageSlug: string
): Promise<PageSection[]> {
  const db = await readCmsDb();
  return db.sections
    .filter((s) => s.pageSlug === pageSlug && s.visible)
    .sort((a, b) => a.order - b.order);
}

export async function updateNavigation(
  patch: Partial<NavigationConfig>
): Promise<NavigationConfig> {
  const db = await readCmsDb();
  db.navigation = {
    ...db.navigation,
    ...patch,
  };
  await writeCmsDb(db);
  return db.navigation;
}

export async function getPostBySlug(slug: string): Promise<BlogPost | undefined> {
  const db = await readCmsDb();
  return db.posts.find((p) => p.slug === slug);
}

export async function addLeadSubmission(
  lead: LeadSubmission
): Promise<LeadSubmission> {
  const db = await readCmsDb();
  db.leads.unshift(lead);
  await writeCmsDb(db);
  return lead;
}
