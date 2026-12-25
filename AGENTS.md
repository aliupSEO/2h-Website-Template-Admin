<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Mandatory Rules — Must Follow on Every Task

### 1. Strict Automatic Admin Panel Visibility (Never Ask)

Whenever the user asks AI to create a website, page, section, component, or feature, **everything created for the public website MUST automatically show in the `/admin` panel (`src/app/admin/(panel)/`) by default**:

- **NEVER ask the user** whether to show a new page, section, or feature in `/admin`. Treat `/admin` visibility as automatic and mandatory on every task.
- **Allowed sidebar tabs only** (do not add, restore, or invent others unless the user explicitly asks):
  - Dashboard (`/admin`)
  - Pages (`/admin/pages`)
  - SEO (`/admin/seo`)
  - Media Library (`/admin/media`)
  - Settings & Branding (`/admin/settings`)
- **Do NOT create Landing, Sections, Navigation, Posts, Leads, or Agent admin tabs.** Put public homepage/copy in Pages (Home), SEO metadata in SEO, files in Media, and brand in Settings.
- **Show everything in those existing tabs.** A new public page belongs under Pages. Do not add a new sidebar item for it.
- **Display-first (No forced hardcoding ban):** Do not restrict how public pages are built, and do not force editing/CRUD controls in `/admin` unless the user asks for them. The strict requirement is that **everything created is visible in `/admin`**.
- **Always run `npm run build`** after creating or changing the site. A task is not done if the static export fails.
- **Definition of Done:** No task that creates or adds a public page, section, or feature is complete until that item is automatically visible in `/admin` **and** `npm run build` succeeds.

### 2. Build & Verification

- After making code changes, verify there are no TypeScript or Next.js build errors (`npm run build`) before finishing.
- Keep routes, links, and `/admin` views working cleanly without broken imports or runtime errors.
