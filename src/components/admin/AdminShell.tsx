"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  FileText,
  Globe,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Layers,
  Link2,
  LogOut,
  Menu,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  X,
} from "lucide-react";
import { clearAdminSession } from "@/lib/admin-client-auth";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
};

const ADMIN_NAV_ITEMS: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/pages", label: "Pages", icon: FileText },
  { href: "/admin/seo", label: "SEO", icon: Globe },
  { href: "/admin/media", label: "Media Library", icon: ImageIcon },
  { href: "/admin/settings", label: "Settings & Branding", icon: Settings },
];

type AdminShellProps = {
  siteName: string;
  logoUrl?: string;
  user: { email: string; name: string };
  children: React.ReactNode;
};

function isNavActive(item: NavItem, pathname: string): boolean {
  const path = pathname.replace(/\/+$/, "") || "/";
  const href = item.href.replace(/\/+$/, "") || "/";
  if (item.exact) return path === href;
  return path === href || path.startsWith(`${href}/`);
}

function getInitials(name: string, email: string): string {
  const source = name.trim() || email.trim() || "A";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function AdminShell({
  siteName,
  logoUrl,
  user,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // Sliding lime pill indicator (mirrors 2h-central-hub-production AppSidebarNav)
  const listRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());
  const [pill, setPill] = useState({ top: 0, height: 0 });
  const [pillReady, setPillReady] = useState(false);

  const activeItem =
    ADMIN_NAV_ITEMS.find((item) => isNavActive(item, pathname)) ?? null;
  const activeHref = activeItem?.href ?? null;

  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list || !activeHref) {
      setPillReady(false);
      return;
    }
    const active = itemRefs.current.get(activeHref);
    if (!active) return;

    const listBox = list.getBoundingClientRect();
    const activeBox = active.getBoundingClientRect();
    setPill({
      top: activeBox.top - listBox.top + list.scrollTop,
      height: activeBox.height,
    });
    setPillReady(true);
  }, [activeHref]);

  useLayoutEffect(() => {
    measure();
  }, [measure, collapsed]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(list);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  const handleSignOut = async () => {
    setSigningOut(true);
    clearAdminSession();
    router.push("/admin/login");
  };

  const initials = getInitials(user.name, user.email);

  const renderNav = (isMobile = false) => {
    const isCollapsed = !isMobile && collapsed;
    return (
      <>
        <div
          className={cn(
            "shrink-0 border-b border-white/[0.06]",
            isCollapsed
              ? "flex flex-col items-center gap-2 px-2 py-3"
              : "flex items-center justify-between gap-2 px-3.5 pt-5 pb-4"
          )}
        >
          <Link
            href="/admin"
            className={cn(
              "flex min-w-0 items-center",
              isCollapsed ? "justify-center" : "flex-1 gap-3"
            )}
            title={siteName}
          >
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoUrl}
                alt={siteName}
                className={cn(
                  "shrink-0 object-contain",
                  isCollapsed ? "size-9" : "size-12"
                )}
              />
            ) : (
              <span
                className={cn(
                  "flex shrink-0 items-center justify-center rounded-xl bg-primary font-bold text-black",
                  isCollapsed ? "size-9 text-xs" : "size-12 text-sm"
                )}
              >
                {siteName.slice(0, 2).toUpperCase()}
              </span>
            )}
            {!isCollapsed ? (
              <span className="truncate text-lg leading-tight font-bold tracking-tight text-white">
                {siteName}
              </span>
            ) : null}
          </Link>

          {!isMobile ? (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/40 transition-colors hover:bg-white/[0.06] hover:text-white"
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="size-4" />
              ) : (
                <PanelLeftClose className="size-4" />
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/50 hover:bg-white/[0.06] hover:text-white"
              aria-label="Close navigation"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <nav
          className={cn(
            "hub-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto pb-5",
            isCollapsed ? "px-1.5 pt-3" : "px-3 pt-4"
          )}
          aria-label="Admin navigation"
        >
          <ul
            ref={isMobile ? undefined : listRef}
            className="relative flex w-full flex-col gap-1"
          >
            {!isCollapsed && !isMobile ? (
              <span
                aria-hidden
                className={cn(
                  "pointer-events-none absolute inset-x-0 rounded-full bg-primary will-change-[top,height]",
                  "shadow-[0_8px_18px_-12px_rgba(198,245,50,0.55)]",
                  pillReady
                    ? "opacity-100 transition-[top,height] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]"
                    : "opacity-0"
                )}
                style={{ top: pill.top, height: pill.height }}
              />
            ) : null}

            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeHref === item.href;
              return (
                <li key={item.href} className="relative z-[1] w-full">
                  <Link
                    href={item.href}
                    ref={
                      isMobile
                        ? undefined
                        : (node) => {
                            if (node) itemRefs.current.set(item.href, node);
                            else itemRefs.current.delete(item.href);
                          }
                    }
                    title={isCollapsed ? item.label : undefined}
                    className={cn(
                      "flex w-full items-center rounded-full py-2.5 text-[14px] font-medium tracking-[-0.015em] transition-colors duration-200",
                      isCollapsed ? "justify-center px-2" : "gap-3 px-3.5",
                      active
                        ? cn(
                            "font-semibold text-black",
                            isCollapsed || isMobile ? "bg-primary" : ""
                          )
                        : "text-white/55 hover:bg-[#333] hover:text-white"
                    )}
                  >
                    <Icon
                      className="size-4.5 shrink-0"
                      strokeWidth={active ? 2.1 : 1.7}
                    />
                    {!isCollapsed ? (
                      <span className="truncate">{item.label}</span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-white/[0.07] p-3 pb-4">
          {!isCollapsed ? (
            <a
              href="https://2hwebsolutions.com"
              target="_blank"
              rel="noreferrer"
              className="group flex flex-col gap-2.5 rounded-2xl border border-white/[0.08] bg-[#1f1f1f] px-3.5 py-3 transition-colors hover:border-white/20"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo-2h.png"
                alt="2H Web Solutions"
                className="h-8 w-auto max-w-full object-contain object-left"
              />
              <span className="flex items-center justify-between gap-2">
                <span className="whitespace-nowrap text-[11px] font-medium text-white/45">
                  Powered by 2H Websolutions
                </span>
                <ExternalLink className="size-3.5 shrink-0 text-white/30 transition-colors group-hover:text-white/70" />
              </span>
            </a>
          ) : (
            <a
              href="https://2hwebsolutions.com"
              target="_blank"
              rel="noreferrer"
              title="2H Web Solutions"
              className="flex justify-center py-1"
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-[11px] font-bold tracking-tight text-black">
                2H
              </span>
            </a>
          )}
        </div>
      </>
    );
  };

  return (
    <div className="flex h-svh overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden h-full shrink-0 flex-col bg-[#2a2a2a] text-white outline outline-1 outline-white/[0.06] transition-[width] duration-200 lg:flex",
          collapsed ? "w-[4.5rem]" : "w-64"
        )}
      >
        {renderNav(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-[#2a2a2a] text-white shadow-2xl">
            {renderNav(true)}
          </aside>
        </div>
      ) : null}

      {/* Main Content Shell */}
      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col bg-muted">
        {/* Top Bar matching 2H Central Hub AppHeader */}
        <header className="relative z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/[0.06] bg-[#2a2a2a] px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex size-9 cursor-pointer items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-white hover:border-white/20 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-4.5" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#1e1e1e] px-3.5 py-1.5 text-xs font-medium text-white/80 transition-colors hover:border-primary/40 hover:text-primary"
            >
              <span className="size-1.5 rounded-full bg-primary" />
              Live Site
              <ExternalLink className="size-3" />
            </Link>

            {/* User Avatar Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-primary text-xs font-bold text-black shadow-[0_0_20px_-6px_rgba(198,245,50,0.75)] transition-transform hover:scale-[1.05]"
                aria-label="Account menu"
              >
                {initials}
              </button>

              {menuOpen ? (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 z-40 mt-2.5 w-64 overflow-hidden rounded-xl border border-white/12 bg-[#1f1f1f] p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
                    {/* Signature 2H lime gradient user banner */}
                    <div className="mb-1.5 rounded-xl bg-[linear-gradient(155deg,#eefab0_0%,#c6f532_42%,#9bc918_100%)] px-3.5 py-2.5 text-black">
                      <p className="truncate text-sm font-semibold">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-black/70">
                        {user.email}
                      </p>
                    </div>

                    <Link
                      href="/admin/settings"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white/80 transition-colors hover:bg-white/[0.06] hover:text-white"
                    >
                      <Settings className="size-3.5" />
                      Site &amp; Account Settings
                    </Link>

                    <button
                      type="button"
                      disabled={signingOut}
                      onClick={handleSignOut}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/10"
                    >
                      <LogOut className="size-3.5" />
                      {signingOut ? "Signing out..." : "Sign out"}
                    </button>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </header>

        <main className="hub-scrollbar relative z-10 min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mx-auto w-full max-w-[1600px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
