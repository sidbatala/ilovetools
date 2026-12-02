"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./Icon";
import { ToastProvider } from "./Toast";
import { categories } from "@/lib/categories";
import { SITE_NAME } from "@/lib/site";

export function Logo() {
  return <img className="brand-image" src="/brand.webp" alt="I Love Tools" width={540} height={150} />;
}

function ThemeToggle() {
  const preference = useRef<string | null>(null);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const apply = () => {
      const hour = new Date().getHours();
      const mode = preference.current;
      const isDark = mode === "dark" || (mode !== "light" && (hour < 6 || hour >= 18));
      document.documentElement.dataset.theme = isDark ? "dark" : "light";
      setDark(isDark);
    };
    const sync = () => {
      try { preference.current = localStorage.getItem("tn_theme"); } catch {}
      apply();
    };
    sync();
    const timer = window.setInterval(apply, 30000);
    window.addEventListener("focus", sync);
    window.addEventListener("storage", sync);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function toggle() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    preference.current = next;
    document.documentElement.dataset.theme = next;
    setDark(next === "dark");
    try { localStorage.setItem("tn_theme", next); } catch {}
  }

  return (
    <button type="button" className="icon-btn theme-toggle" aria-label="Dark theme"
      aria-pressed={dark} title={dark ? "Switch to light theme" : "Switch to dark theme"} onClick={toggle}>
      <span className="theme-sun" aria-hidden="true"><Icon name="sun" size={20} /></span>
      <span className="theme-moon" aria-hidden="true"><Icon name="moon" size={20} /></span>
    </button>
  );
}

export function AppShell({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  const pathname = usePathname();
  const sidebarRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [desktop, setDesktop] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [drawer, setDrawer] = useState(false);

  // Sync initial state from <html> attributes set by the pre-hydration script
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setDesktop(mq.matches);
    update();
    setHidden(document.documentElement.dataset.sidebar === "hidden");
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const closeDrawer = useCallback(() => {
    setDrawer(false);
    delete document.documentElement.dataset.drawer;
  }, []);

  useEffect(() => { closeDrawer(); }, [pathname, closeDrawer]);

  useEffect(() => {
    if (desktop) closeDrawer();
  }, [desktop, closeDrawer]);

  // Hide sidebar from the accessibility tree/tab order when off-screen
  useEffect(() => {
    const el = sidebarRef.current;
    if (el) el.inert = desktop ? hidden : !drawer;
  }, [desktop, hidden, drawer]);

  // Drawer: Escape to close, focus trap
  useEffect(() => {
    if (!drawer) return;
    const el = sidebarRef.current;
    const focusables = () => Array.from(el?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { closeDrawer(); toggleRef.current?.focus(); }
      if (e.key === "Tab") {
        const f = focusables();
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawer, closeDrawer]);

  const toggleSidebar = () => {
    const root = document.documentElement;
    if (desktop) {
      const next = !hidden;
      setHidden(next);
      if (next) root.dataset.sidebar = "hidden"; else delete root.dataset.sidebar;
      try { localStorage.setItem("tn_sidebar", next ? "hidden" : "visible"); } catch {}
    } else {
      const next = !drawer;
      setDrawer(next);
      if (next) root.dataset.drawer = "open"; else delete root.dataset.drawer;
    }
  };

  const expanded = desktop ? !hidden : drawer;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href);

  return (
    <ToastProvider>
      <a href="#main" className="skip-link">Skip to content</a>

      <div className="moving-brand" aria-hidden="true"><Logo /></div>
      <aside
        ref={sidebarRef}
        id="site-sidebar"
        className="sidebar"
        aria-label="Main navigation"
        {...(!desktop && drawer ? { role: "dialog", "aria-modal": true } : {})}
      >
        <div className="sidebar-brand">
          <Link href="/" className="brand-target" aria-label={`${SITE_NAME} home`} onClick={closeDrawer} />
          <button type="button" className="icon-btn drawer-close" style={{ marginLeft: "auto" }} onClick={() => { closeDrawer(); toggleRef.current?.focus(); }} aria-label="Close navigation">
            <Icon name="x" size={18} />
          </button>
        </div>
        <nav className="sidebar-scroll" aria-label="Tool categories">
          <Link href="/" className="nav-item" aria-current={isActive("/") ? "page" : undefined}>
            <span className="nav-icon"><Icon name="home" size={17} /></span> Home
          </Link>
          <div className="nav-heading" id="nav-cats">Categories</div>
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }} aria-labelledby="nav-cats">
            {categories.map((c) => {
              const href = `/category/${c.slug}`;
              return (
                <li key={c.slug}>
                  <Link href={href} className="nav-item" style={{ ["--c" as string]: c.color }} aria-current={isActive(href) ? "page" : undefined}>
                    <span className="nav-icon"><Icon name={c.icon} size={17} /></span> {c.short}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="nav-heading">Company</div>
          <Link href="/about" className="nav-item" aria-current={isActive("/about") ? "page" : undefined}>
            <span className="nav-icon" style={{ ["--c" as string]: "#8f8aa0" }}><Icon name="info" size={17} /></span> About
          </Link>
          <Link href="/contact" className="nav-item" aria-current={isActive("/contact") ? "page" : undefined}>
            <span className="nav-icon" style={{ ["--c" as string]: "#8f8aa0" }}><Icon name="mail" size={17} /></span> Contact
          </Link>
        </nav>
      </aside>
      <div className="sidebar-backdrop" onClick={() => { closeDrawer(); toggleRef.current?.focus(); }} aria-hidden="true" />

      <div className="main-wrap">
        <header className="topbar">
          <button ref={toggleRef} type="button" className="icon-btn" onClick={toggleSidebar} aria-label={expanded ? "Close sidebar" : "Open sidebar"} aria-expanded={expanded} aria-controls="site-sidebar">
            <Icon name={desktop ? "panel" : "menu"} size={19} />
          </button>
          <Link href="/" className="brand-target compact-brand" aria-label="I Love Tools home" />
          <div style={{ marginLeft: "auto" }} className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </header>
        <main id="main" className="flex-1" tabIndex={-1}>
          {children}
        </main>
        {footer}
      </div>
    </ToastProvider>
  );
}
