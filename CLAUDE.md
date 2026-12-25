# CLAUDE.md — Project Rules (Must Follow)

Follow all rules in this file and in `AGENTS.md` on every task without exception.

## 1. Strict Automatic Admin Panel Visibility (Mandatory — Never Ask)

Whenever the user asks AI to create a website, page, section, component, or feature, **everything created for the public website MUST automatically show in the `/admin` panel (`src/app/admin/(panel)/`) by default**:

- **NEVER ask the user** whether to show a new page, section, or feature in `/admin`. Always wire it into `/admin` automatically as part of the same task.
- **Allowed sidebar tabs only** (do not add, restore, or invent others unless the user explicitly asks):
  - Dashboard (`/admin`)
  - Pages (`/admin/pages`)
  - SEO (`/admin/seo`)
  - Media Library (`/admin/media`)
  - Settings & Branding (`/admin/settings`)
- **Do NOT create Landing, Sections, Navigation, Posts, Leads, or Agent admin tabs.** Put public homepage/copy in Pages (Home), SEO metadata in SEO, files in Media, and brand in Settings.
- **Show everything in those existing tabs.** A new public page belongs under Pages. Do not add a new sidebar item for it.
- **Display-first (No forced hardcoding ban):** Do not restrict how public pages are built, and do not force editing/CRUD controls in `/admin` unless the user explicitly asks for them. The strict requirement is that **everything created is visible in `/admin`**.
- **Always run `npm run build`** after creating or changing the site. A task is not done if the static export fails.
- **Definition of Done:** A task that creates or adds anything to the public website is **NOT complete** until that item is automatically visible in `/admin` **and** `npm run build` succeeds.

## 2. Next.js Compatibility

- Check `node_modules/next/dist/docs/` before writing Next.js-specific code if APIs or conventions may have changed in this installed version.

## 3. Build & Verification

- After substantive code changes, run `npm run build` and fix all errors before finishing.
- Ensure all public routes and `/admin` views render cleanly with no broken links, missing imports, or runtime errors.
