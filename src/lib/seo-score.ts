import type { CmsPage, LandingConfig, PageSection } from "@/lib/types";

export interface SeoCheck {
  id: string;
  label: string;
  passed: boolean;
}

export interface SeoReport {
  title: string;
  description: string;
  checks: SeoCheck[];
  passedCount: number;
  score: number;
  label: "Great" | "Good" | "Needs Work";
  color: string;
}

export function stripHtml(html: string): string {
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** All CMS text shown on a page: its own content, visible sections and, on home, the landing block. */
export function getPageSeoText(
  page: CmsPage,
  sections: PageSection[],
  landing?: LandingConfig
): string {
  const parts = [page.title, page.excerpt, page.content];
  if (page.slug === "home" && landing) {
    parts.push(landing.headline, landing.subheadline);
    for (const f of landing.features) parts.push(f.title, f.description);
  }
  for (const s of sections) {
    if (s.pageSlug === page.slug && s.visible) parts.push(s.title, s.subtitle, s.body);
  }
  return parts.filter(Boolean).join(" ");
}

export function getSeoReport(input: {
  pageTitle: string;
  seoTitle: string;
  seoDescription: string;
  focusKeyword: string;
  content: string;
}): SeoReport {
  const title = (input.seoTitle || input.pageTitle || "Untitled Page").trim();
  const description = input.seoDescription.trim();
  const text = stripHtml(input.content);
  const wordCount = text ? text.split(" ").length : 0;
  const kw = input.focusKeyword.trim().toLowerCase();
  const hasKeyword = (value: string) => Boolean(kw) && value.toLowerCase().includes(kw);

  const checks: SeoCheck[] = [
    { id: "kw-set", label: "Focus keyword added", passed: Boolean(kw) },
    { id: "kw-title", label: "Keyword in SEO Title", passed: hasKeyword(title) },
    { id: "kw-desc", label: "Keyword in Meta Description", passed: hasKeyword(description) },
    { id: "kw-body", label: "Keyword in page content", passed: hasKeyword(text) },
    {
      id: "title-len",
      label: `SEO Title length (${title.length}/60)`,
      passed: title.length >= 25 && title.length <= 60,
    },
    {
      id: "desc-len",
      label: `Meta Description length (${description.length}/160)`,
      passed: description.length >= 100 && description.length <= 160,
    },
    { id: "words", label: `Page content (${wordCount} words)`, passed: wordCount >= 100 },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);

  return {
    title,
    description,
    checks,
    passedCount,
    score,
    label: score >= 80 ? "Great" : score >= 50 ? "Good" : "Needs Work",
    color: score >= 80 ? "#c6f532" : score >= 50 ? "#f59e0b" : "#ef4444",
  };
}
