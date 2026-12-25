import { readCmsDb } from "@/lib/cms-store";

const withFallback = <T,>(items: T[], fallback: T): T[] =>
  items.length > 0 ? items : [fallback];

export const generateCmsPageSlugParams = async () => {
  const db = await readCmsDb();
  const slugs = db.pages
    .map((page) => page.slug.trim())
    .filter((slug) => slug.length > 0 && slug !== "home")
    .map((slug) => ({ slug }));
  // Static export requires at least one [slug] path even when no extra CMS pages exist.
  return withFallback(slugs, { slug: "_" });
};

export const generateCmsPostSlugParams = async () => {
  const db = await readCmsDb();
  const slugs = db.posts
    .map((post) => post.slug.trim())
    .filter((slug) => slug.length > 0)
    .map((slug) => ({ slug }));
  return withFallback(slugs, { slug: "welcome" });
};

export const generateCmsPageIdParams = async () => {
  const db = await readCmsDb();
  const ids = db.pages
    .map((page) => page.id.trim())
    .filter((id) => id.length > 0)
    .map((id) => ({ id }));
  return withFallback(ids, { id: "page-home" });
};

export const generateCmsPostIdParams = async () => {
  const db = await readCmsDb();
  const ids = db.posts
    .map((post) => post.id.trim())
    .filter((id) => id.length > 0)
    .map((id) => ({ id }));
  return withFallback(ids, { id: "post-welcome" });
};
