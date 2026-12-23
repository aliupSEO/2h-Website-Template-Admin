# CLAUDE.md — Project Rules (Must Follow)

Follow all rules in this file and in `AGENTS.md` on every task without exception.

## 1. Strict Automatic Admin Panel Visibility (Mandatory — Never Ask)

Whenever the user asks AI to create a website, page, section, component, or feature, **everything created for the public website MUST automatically show in the `/admin` panel (`src/app/admin/(panel)/`) by default**:

- **NEVER ask the user** whether to show a new page, section, or feature in `/admin`. Always wire it into `/admin` automatically as part of the same task.
- **Show everything in `/admin`:**
  - If the created item fits an existing admin section (`pages`, `sections`, `landing`, `posts`, `navigation`, `media`, `leads`, `seo`, `settings`), register/display it there automatically.
  - If the created item is a new page, route, or custom feature that does not fit an existing tab, automatically add a view for it under `src/app/admin/(panel)/` and add a link in the admin sidebar/navigation so it is immediately visible in `/admin`.
- **Display-first (No forced hardcoding ban):** Do not restrict how public pages are built, and do not force editing/CRUD controls in `/admin` unless the user explicitly asks for them. The strict requirement is that **everything created is visible in `/admin`**.
- **Definition of Done:** A task that creates or adds anything to the public website is **NOT complete** until that item is automatically visible in `/admin`.

## 2. Next.js Compatibility

- Check `node_modules/next/dist/docs/` before writing Next.js-specific code if APIs or conventions may have changed in this installed version.

## 3. Build & Verification

- After substantive code changes, run `npm run build` and fix all errors before finishing.
- Ensure all public routes and `/admin` views render cleanly with no broken links, missing imports, or runtime errors.
