export type PageStatus = "draft" | "published";

export interface CmsPage {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  heroImages?: string[];
  status: PageStatus;
  showInNav: boolean;
  navOrder: number;
  seoTitle: string;
  seoDescription: string;
  focusKeyword?: string;
  canonicalUrl?: string;
  noIndex?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MediaItem {
  id: string;
  filename: string;
  originalName: string;
  url: string;
  mimeType: string;
  size: number;
  alt: string;
  caption: string;
  uploadedAt: string;
}

export interface LandingFeature {
  id: string;
  title: string;
  description: string;
}

export interface LandingConfig {
  statusLabel: string;
  badge: string;
  headline: string;
  subheadline: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  heroImage: string;
  features: LandingFeature[];
  contactTitle: string;
  contactSubtitle: string;
  contactEmail: string;
}

export interface SocialLinks {
  linkedin: string;
  instagram: string;
  twitter: string;
  github: string;
  facebook: string;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  siteUrl: string;
  logoUrl: string;
  faviconUrl?: string;
  accentColor: string;
  secondaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
  footerText: string;
  contactEmail: string;
  maintenanceMode: boolean;
  showAdminLink: boolean;
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
  socialLinks: SocialLinks;
}

export interface AdminAccount {
  email: string;
  name: string;
  passwordHash: string;
}

export type SectionType =
  | "hero"
  | "text-image"
  | "features"
  | "cta"
  | "gallery"
  | "custom";

export interface PageSection {
  id: string;
  pageSlug: string;
  key: string;
  type: SectionType;
  title: string;
  subtitle: string;
  body: string;
  imageUrl: string;
  imageAlt: string;
  ctaLabel: string;
  ctaHref: string;
  visible: boolean;
  order: number;
  updatedAt: string;
}

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
  openInNewTab?: boolean;
}

export interface NavigationConfig {
  headerLinks: NavLinkItem[];
  headerCtaLabel: string;
  headerCtaHref: string;
  footerLinks: NavLinkItem[];
}

export type LeadStatus = "new" | "read" | "archived";

export interface LeadSubmission {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  source: string;
  status: LeadStatus;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  tags: string[];
  author: string;
  status: PageStatus;
  seoTitle: string;
  seoDescription: string;
  focusKeyword?: string;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface CmsDatabase {
  version: number;
  pages: CmsPage[];
  posts: BlogPost[];
  leads: LeadSubmission[];
  sections: PageSection[];
  navigation: NavigationConfig;
  media: MediaItem[];
  landing: LandingConfig;
  settings: SiteSettings;
  admin: AdminAccount;
}
