"use client";

import { Fragment, useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "./Icon";
import { categories } from "@/lib/categories";
import type { SearchItem } from "@/lib/types";

let cache: SearchItem[] | null = null;
let inflight: Promise<SearchItem[]> | null = null;

function loadIndex(): Promise<SearchItem[]> {
  if (cache) return Promise.resolve(cache);
  inflight ??= fetch("/search-index.json")
    .then((r) => r.json() as Promise<SearchItem[]>)
    .then((d) => (cache = d))
    .catch(() => {
      inflight = null;
      return [] as SearchItem[];
    });
  return inflight;
}

interface Result {
  key: string;
  href: string;
  title: string;
  sub: string;
  icon: string;
  kind: "tool" | "category";
}

const POPULAR_SEARCHES = ["merge pdf", "compress image", "qr code", "emi calculator", "word counter", "json formatter", "password"];

export function highlight(text: string, tokens: string[]): ReactNode {
  const valid = tokens.filter(Boolean);
  if (!valid.length) return text;
  const re = new RegExp(`(${valid.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "ig");
  return text.split(re).map((part, i) =>
    i % 2 === 1 ? <mark key={i}>{part}</mark> : <Fragment key={i}>{part}</Fragment>,
  );
}

function search(items: SearchItem[], q: string): Result[] {
  const query = q.trim().toLowerCase();
  if (!query) return [];
  const tokens = query.split(/\s+/);
  const out: { r: Result; s: number }[] = [];

  for (const c of categories) {
    const hay = `${c.name} ${c.short}`.toLowerCase();
    if (tokens.every((t) => hay.includes(t))) {
      out.push({
        s: hay.startsWith(query) ? 90 : 45,
        r: { key: `c-${c.slug}`, href: `/category/${c.slug}`, title: c.name, sub: "Category", icon: c.icon, kind: "category" },
      });
    }
  }

  for (const it of items) {
    const name = it.name.toLowerCase();
    const kws = it.keywords.map((k) => k.toLowerCase());
    const cat = it.categoryName.toLowerCase();
    const desc = it.description.toLowerCase();
    let score = 0;
    let ok = true;
    for (const t of tokens) {
      let s = 0;
      if (name.includes(t)) s += 20;
      if (kws.some((k) => k.includes(t))) s += 12;
      if (cat.includes(t)) s += 8;
      if (desc.includes(t)) s += 4;
      if (!s) { ok = false; break; }
      score += s;
    }
    if (!ok) continue;
    if (name.startsWith(query)) score += 100;
    else if (name.includes(query)) score += 60;
    if (kws.some((k) => k === query || k.startsWith(query))) score += 40;
    if (it.popular) score += 1;
    out.push({
      s: score,
      r: { key: it.id, href: `/tool/${it.id}`, title: it.name, sub: it.categoryName, icon: it.icon, kind: "tool" },
    });
  }
  return out.sort((a, b) => b.s - a.s).slice(0, 8).map((x) => x.r);
}

export function SearchBox({
  variant = "header",
  placeholder = "Search tools…",
}: {
  variant?: "header" | "hero";
  placeholder?: string;
}) {
  const router = useRouter();
  const uid = useId();
  const listId = `${uid}-list`;
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [items, setItems] = useState<SearchItem[]>(cache ?? []);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    const run = () => loadIndex().then(setItems);
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(run, { timeout: 2500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(run, 800);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);
      const isShortcut = (e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing);
      if (!isShortcut) return;
      if (variant === "header" && document.querySelector("[data-hero-search]")) return;
      e.preventDefault();
      inputRef.current?.focus();
      inputRef.current?.select();
      setOpen(true);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [variant]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const results = useMemo(() => search(items, q), [items, q]);
  const tokens = useMemo(() => q.trim().toLowerCase().split(/\s+/).filter(Boolean), [q]);

  const recentResults = useMemo<Result[]>(() => {
    const map = new Map(items.map((i) => [i.id, i]));
    return recent
      .map((id) => map.get(id))
      .filter((x): x is SearchItem => !!x)
      .slice(0, 4)
      .map((it) => ({ key: `r-${it.id}`, href: `/tool/${it.id}`, title: it.name, sub: it.categoryName, icon: it.icon, kind: "tool" as const }));
  }, [items, recent]);

  const showingRecent = !q.trim();
  const list = showingRecent ? recentResults : results;

  const go = useCallback(
    (r: Result) => {
      setOpen(false);
      setQ("");
      inputRef.current?.blur();
      router.push(r.href);
    },
    [router],
  );

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => (list.length ? (a + 1) % list.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (list.length ? (a - 1 + list.length) % list.length : 0));
    } else if (e.key === "Enter") {
      const r = list[active] ?? list[0];
      if (r) { e.preventDefault(); go(r); }
    } else if (e.key === "Escape") {
      if (open) setOpen(false);
      else setQ("");
    }
  };

  const onFocus = () => {
    try {
      setRecent(JSON.parse(localStorage.getItem("tn_recent") ?? "[]"));
    } catch {
      setRecent([]);
    }
    setOpen(true);
  };

  return (
    <div ref={wrapRef} className={`search ${variant === "hero" ? "search-lg" : ""}`} {...(variant === "hero" ? { "data-hero-search": "" } : {})}>
      <div className="search-field" role="search">
        <Icon name="search" size={variant === "hero" ? 22 : 18} className="text-[var(--muted)] shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={q}
          placeholder={placeholder}
          aria-label="Search tools"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && list[active] ? `${uid}-opt-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          onFocus={onFocus}
          onChange={(e) => { setQ(e.target.value); setActive(0); setOpen(true); }}
          onKeyDown={onKeyDown}
        />
        {q ? (
          <button type="button" className="icon-btn" style={{ width: 30, height: 30, borderRadius: 9, border: 0 }} aria-label="Clear search" onClick={() => { setQ(""); inputRef.current?.focus(); }}>
            <Icon name="x" size={16} />
          </button>
        ) : (
          <kbd className="hide-mobile" aria-hidden="true">/</kbd>
        )}
      </div>

      {open && (
        <div className="search-pop" role="presentation">
          <ul id={listId} role="listbox" aria-label="Search results" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {showingRecent && recentResults.length > 0 && <li role="presentation" className="search-label">Recently used</li>}
            {list.map((r, i) => (
              <li
                key={r.key}
                id={`${uid}-opt-${i}`}
                role="option"
                aria-selected={i === active}
                className="search-row"
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => go(r)}
              >
                <span className="nav-icon" style={{ width: 36, height: 36, borderRadius: 10 }}>
                  <Icon name={r.icon} size={18} />
                </span>
                <span style={{ minWidth: 0, flex: 1 }}>
                  <span className="t" style={{ display: "block" }}>{highlight(r.title, tokens)}</span>
                  <span className="d" style={{ display: "block" }}>{r.sub}</span>
                </span>
                <Icon name="arrowright" size={16} className="text-[var(--muted)]" />
              </li>
            ))}
          </ul>

          {!showingRecent && results.length === 0 && (
            <div style={{ padding: "22px 14px", textAlign: "center" }}>
              <p style={{ color: "var(--heading)", fontWeight: 700 }}>No tools found for “{q}”</p>
              <p style={{ fontSize: 13.5, marginTop: 4 }}>Check the spelling or try a broader keyword such as “pdf”, “image” or “calculator”.</p>
            </div>
          )}

          {showingRecent && (
            <div style={{ padding: "4px 6px 8px" }}>
              <div className="search-label">Popular searches</div>
              <div className="actions" style={{ gap: 8, padding: "0 4px" }}>
                {POPULAR_SEARCHES.map((s) => (
                  <button key={s} type="button" className="chip" onMouseDown={(e) => e.preventDefault()} onClick={() => { setQ(s); setActive(0); inputRef.current?.focus(); }}>
                    <Icon name="search" size={12} /> {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      <span className="sr-only" aria-live="polite">
        {open && q.trim() ? `${results.length} results` : ""}
      </span>
    </div>
  );
}
