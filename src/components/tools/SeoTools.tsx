"use client";

import { useMemo, useState } from "react";
import type { ToolProps } from "./loader";
import { Icon } from "../Icon";
import { CopyButton, ErrorBox, Field, downloadText } from "./ui";

const escAttr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function validUrl(s: string) {
  try { const u = new URL(s); return u.protocol === "http:" || u.protocol === "https:"; } catch { return false; }
}

function Meter({ n, min, max }: { n: number; min: number; max: number }) {
  const ok = n >= min && n <= max;
  return <span className={`pill ${ok ? "ok" : n === 0 ? "" : "bad"}`} style={n === 0 ? { background: "var(--surface-2)", color: "var(--muted)" } : undefined}>{n} chars · ideal {min}–{max}</span>;
}

/* ---------------- Meta tags ---------------- */
function MetaGenerator() {
  const [v, setV] = useState({ title: "", desc: "", url: "", image: "", site: "", twitter: "", robots: "index, follow", type: "website" });
  const set = (k: keyof typeof v, val: string) => setV((s) => ({ ...s, [k]: val }));

  const errors = {
    url: v.url && !validUrl(v.url) ? "Enter a full URL starting with https://" : "",
    image: v.image && !validUrl(v.image) ? "Enter a full image URL starting with https://" : "",
    twitter: v.twitter && !/^@?\w{1,15}$/.test(v.twitter) ? "Handles are 1–15 letters, numbers or underscores." : "",
  };
  const hasErr = Object.values(errors).some(Boolean);

  const code = useMemo(() => {
    if (!v.title.trim() && !v.desc.trim()) return "";
    const l: string[] = [];
    if (v.title) l.push(`<title>${escAttr(v.title)}</title>`);
    if (v.desc) l.push(`<meta name="description" content="${escAttr(v.desc)}">`);
    l.push(`<meta name="robots" content="${v.robots}">`);
    if (v.url && !errors.url) l.push(`<link rel="canonical" href="${escAttr(v.url)}">`);
    l.push("", "<!-- Open Graph -->", `<meta property="og:type" content="${v.type}">`);
    if (v.title) l.push(`<meta property="og:title" content="${escAttr(v.title)}">`);
    if (v.desc) l.push(`<meta property="og:description" content="${escAttr(v.desc)}">`);
    if (v.url && !errors.url) l.push(`<meta property="og:url" content="${escAttr(v.url)}">`);
    if (v.site) l.push(`<meta property="og:site_name" content="${escAttr(v.site)}">`);
    if (v.image && !errors.image) l.push(`<meta property="og:image" content="${escAttr(v.image)}">`);
    l.push("", "<!-- Twitter / X -->", `<meta name="twitter:card" content="${v.image && !errors.image ? "summary_large_image" : "summary"}">`);
    if (v.title) l.push(`<meta name="twitter:title" content="${escAttr(v.title)}">`);
    if (v.desc) l.push(`<meta name="twitter:description" content="${escAttr(v.desc)}">`);
    if (v.image && !errors.image) l.push(`<meta name="twitter:image" content="${escAttr(v.image)}">`);
    if (v.twitter && !errors.twitter) l.push(`<meta name="twitter:site" content="@${v.twitter.replace(/^@/, "")}">`);
    return l.join("\n");
  }, [v, errors.url, errors.image, errors.twitter]);

  let host = "example.com";
  try { if (v.url && !errors.url) host = new URL(v.url).host; } catch {}

  return (
    <div style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))", alignItems: "start" }}>
      <div className="stack">
        <Field label="Page title" htmlFor="m-title"><input id="m-title" className="input" value={v.title} onChange={(e) => set("title", e.target.value)} placeholder="Free Online PDF Tools" /></Field>
        <div><Meter n={v.title.length} min={30} max={60} /></div>
        <Field label="Meta description" htmlFor="m-desc"><textarea id="m-desc" className="textarea" style={{ minHeight: 100 }} value={v.desc} onChange={(e) => set("desc", e.target.value)} placeholder="A short summary of the page…" /></Field>
        <div><Meter n={v.desc.length} min={120} max={160} /></div>
        <Field label="Canonical URL" htmlFor="m-url" error={errors.url}><input id="m-url" className="input" value={v.url} onChange={(e) => set("url", e.target.value)} placeholder="https://example.com/page" aria-invalid={!!errors.url} /></Field>
        <Field label="Image URL (1200×630 recommended)" htmlFor="m-img" error={errors.image}><input id="m-img" className="input" value={v.image} onChange={(e) => set("image", e.target.value)} placeholder="https://example.com/og.png" aria-invalid={!!errors.image} /></Field>
        <div className="row">
          <Field label="Site name" htmlFor="m-site"><input id="m-site" className="input" value={v.site} onChange={(e) => set("site", e.target.value)} /></Field>
          <Field label="X/Twitter handle" htmlFor="m-tw" error={errors.twitter}><input id="m-tw" className="input" value={v.twitter} onChange={(e) => set("twitter", e.target.value)} placeholder="@yourname" aria-invalid={!!errors.twitter} /></Field>
        </div>
        <div className="row">
          <Field label="Robots" htmlFor="m-rob"><select id="m-rob" className="select" value={v.robots} onChange={(e) => set("robots", e.target.value)}><option>index, follow</option><option>noindex, follow</option><option>index, nofollow</option><option>noindex, nofollow</option></select></Field>
          <Field label="Open Graph type" htmlFor="m-type"><select id="m-type" className="select" value={v.type} onChange={(e) => set("type", e.target.value)}><option>website</option><option>article</option><option>product</option></select></Field>
        </div>
      </div>
      <div className="stack">
        <div>
          <div className="label">Search result preview</div>
          <div style={{ border: "1px solid var(--border)", borderRadius: 14, padding: 16, background: "var(--surface)" }}>
            <div style={{ fontSize: 13, color: "var(--muted)" }}>{host}</div>
            <div style={{ fontSize: 19, color: "var(--primary)", fontWeight: 600, margin: "2px 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v.title || "Your page title appears here"}</div>
            <div style={{ fontSize: 14, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{v.desc || "Your meta description appears here. Search engines may rewrite it."}</div>
          </div>
        </div>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}><span className="label" style={{ margin: 0 }}>HTML tags</span><div className="actions" style={{ gap: 6 }}><CopyButton text={code} disabled={hasErr} /><button type="button" className="btn btn-ghost btn-sm" disabled={!code} onClick={() => downloadText(code, "meta-tags.html", "text/html")}><Icon name="download" size={14} /> Download</button></div></div>
          <textarea className="textarea mono" readOnly style={{ minHeight: 300 }} value={code || "Fill in a title or description to generate tags."} aria-label="Generated meta tags" onFocus={(e) => e.currentTarget.select()} />
        </div>
      </div>
    </div>
  );
}

/* ---------------- UTM ---------------- */
function UtmBuilder() {
  const [v, setV] = useState({ url: "", source: "", medium: "", campaign: "", term: "", content: "" });
  const set = (k: keyof typeof v, val: string) => setV((s) => ({ ...s, [k]: val }));
  const missing = { source: !v.source.trim(), medium: !v.medium.trim(), campaign: !v.campaign.trim() };
  const urlErr = v.url && !validUrl(v.url.trim()) ? "Enter a full URL starting with http:// or https://" : "";

  const out = useMemo(() => {
    if (!v.url || urlErr || missing.source || missing.medium || missing.campaign) return "";
    const u = new URL(v.url.trim());
    const p: [string, string][] = [["utm_source", v.source], ["utm_medium", v.medium], ["utm_campaign", v.campaign], ["utm_term", v.term], ["utm_content", v.content]];
    p.forEach(([k, val]) => val.trim() && u.searchParams.set(k, val.trim()));
    return u.toString();
  }, [v, urlErr, missing.source, missing.medium, missing.campaign]);

  const touched = v.url || v.source || v.medium || v.campaign;
  return (
    <div className="stack">
      <Field label="Website URL" htmlFor="u-url" error={urlErr}><input id="u-url" className="input" value={v.url} onChange={(e) => set("url", e.target.value)} placeholder="https://example.com/landing-page" aria-invalid={!!urlErr} /></Field>
      <div className="row">
        <Field label="Campaign source *" htmlFor="u-src" hint="e.g. newsletter, google, facebook" error={touched && missing.source ? "Required" : undefined}><input id="u-src" className="input" value={v.source} onChange={(e) => set("source", e.target.value)} /></Field>
        <Field label="Campaign medium *" htmlFor="u-med" hint="e.g. email, cpc, social" error={touched && missing.medium ? "Required" : undefined}><input id="u-med" className="input" value={v.medium} onChange={(e) => set("medium", e.target.value)} /></Field>
        <Field label="Campaign name *" htmlFor="u-cmp" hint="e.g. spring_sale" error={touched && missing.campaign ? "Required" : undefined}><input id="u-cmp" className="input" value={v.campaign} onChange={(e) => set("campaign", e.target.value)} /></Field>
      </div>
      <div className="row">
        <Field label="Campaign term (optional)" htmlFor="u-term"><input id="u-term" className="input" value={v.term} onChange={(e) => set("term", e.target.value)} /></Field>
        <Field label="Campaign content (optional)" htmlFor="u-con"><input id="u-con" className="input" value={v.content} onChange={(e) => set("content", e.target.value)} /></Field>
      </div>
      <div>
        <div className="label">Tagged URL</div>
        <textarea className="textarea mono" readOnly style={{ minHeight: 90 }} value={out || "Complete the URL and required fields (*) to build your link."} aria-label="Tagged URL" onFocus={(e) => e.currentTarget.select()} />
      </div>
      <div className="actions">
        <CopyButton text={out} label="Copy link" small={false} disabled={!out} />
        <button type="button" className="btn btn-ghost" onClick={() => setV({ url: "", source: "", medium: "", campaign: "", term: "", content: "" })}>Reset</button>
      </div>
      <p className="field-hint">Tip: use consistent lowercase values, since analytics tools treat “Email” and “email” as different.</p>
    </div>
  );
}

/* ---------------- robots.txt ---------------- */
interface Rule { type: "Allow" | "Disallow"; path: string }
function RobotsGenerator() {
  const [agent, setAgent] = useState("*");
  const [custom, setCustom] = useState("");
  const [rules, setRules] = useState<Rule[]>([{ type: "Disallow", path: "/admin/" }]);
  const [sitemaps, setSitemaps] = useState("");
  const [delay, setDelay] = useState("");

  const ua = agent === "custom" ? custom.trim() : agent;
  const badPath = rules.map((r) => r.path.trim() !== "" && !/^[/*]/.test(r.path.trim()));
  const smList = sitemaps.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const smErr = smList.find((s) => !validUrl(s));
  const delayErr = delay && (!/^\d+$/.test(delay) || Number(delay) > 600) ? "Whole seconds from 0 to 600." : "";
  const error = agent === "custom" && !ua ? "Enter a user-agent name." : "";

  const text = useMemo(() => {
    const l = [`User-agent: ${ua || "*"}`];
    const used = rules.filter((r) => r.path.trim());
    if (!used.length) l.push("Disallow:");
    used.forEach((r) => l.push(`${r.type}: ${r.path.trim()}`));
    if (delay && !delayErr) l.push(`Crawl-delay: ${delay}`);
    if (smList.length) { l.push(""); smList.forEach((s) => l.push(`Sitemap: ${s}`)); }
    return l.join("\n") + "\n";
  }, [ua, rules, delay, delayErr, smList]);

  const ok = !error && !badPath.some(Boolean) && !smErr && !delayErr;
  const preset = (p: "all" | "none" | "private") =>
    setRules(p === "all" ? [{ type: "Allow", path: "/" }] : p === "none" ? [{ type: "Disallow", path: "/" }] : [{ type: "Disallow", path: "/admin/" }, { type: "Disallow", path: "/private/" }, { type: "Allow", path: "/" }]);

  return (
    <div style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))", alignItems: "start" }}>
      <div className="stack">
        <div className="actions" role="group" aria-label="Presets">
          <span className="label" style={{ margin: 0 }}>Presets:</span>
          <button type="button" className="chip" onClick={() => preset("all")}>Allow all</button>
          <button type="button" className="chip" onClick={() => preset("none")}>Block all</button>
          <button type="button" className="chip" onClick={() => preset("private")}>Block /admin &amp; /private</button>
        </div>
        <div className="row">
          <Field label="User-agent" htmlFor="rb-ua"><select id="rb-ua" className="select" value={agent} onChange={(e) => setAgent(e.target.value)}><option value="*">* (all crawlers)</option><option>Googlebot</option><option>Bingbot</option><option value="custom">Custom…</option></select></Field>
          {agent === "custom" && <Field label="Custom user-agent" htmlFor="rb-cu" error={error}><input id="rb-cu" className="input" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="MyBot" /></Field>}
        </div>
        <div className="stack" style={{ gap: 8 }}>
          <div className="label" style={{ margin: 0 }}>Rules</div>
          {rules.map((r, i) => (
            <div key={i}>
              <div className="actions" style={{ flexWrap: "nowrap" }}>
                <select className="select" style={{ width: 130 }} aria-label={`Rule ${i + 1} type`} value={r.type} onChange={(e) => setRules((s) => s.map((x, k) => (k === i ? { ...x, type: e.target.value as Rule["type"] } : x)))}><option>Allow</option><option>Disallow</option></select>
                <input className="input mono" aria-label={`Rule ${i + 1} path`} value={r.path} placeholder="/path/" aria-invalid={badPath[i]} onChange={(e) => setRules((s) => s.map((x, k) => (k === i ? { ...x, path: e.target.value } : x)))} />
                <button type="button" className="icon-btn" aria-label={`Remove rule ${i + 1}`} onClick={() => setRules((s) => s.filter((_, k) => k !== i))}><Icon name="x" size={16} /></button>
              </div>
              {badPath[i] && <p className="field-error">Paths must start with / or *</p>}
            </div>
          ))}
          <div><button type="button" className="btn btn-ghost btn-sm" onClick={() => setRules((s) => [...s, { type: "Disallow", path: "" }])}>+ Add rule</button></div>
        </div>
        <Field label="Sitemap URLs (one per line)" htmlFor="rb-sm" error={smErr ? `“${smErr}” isn't a valid URL.` : undefined}><textarea id="rb-sm" className="textarea" style={{ minHeight: 80 }} value={sitemaps} onChange={(e) => setSitemaps(e.target.value)} placeholder="https://example.com/sitemap.xml" /></Field>
        <Field label="Crawl-delay (seconds, optional)" htmlFor="rb-cd" error={delayErr} hint="Ignored by Google, honored by some other crawlers."><input id="rb-cd" className="input" inputMode="numeric" value={delay} onChange={(e) => setDelay(e.target.value)} /></Field>
      </div>
      <div className="stack">
        <div className="label" style={{ margin: 0 }}>robots.txt</div>
        <textarea className="textarea mono" readOnly style={{ minHeight: 280 }} value={text} aria-label="Generated robots.txt" onFocus={(e) => e.currentTarget.select()} />
        <ErrorBox message={ok ? "" : "Fix the highlighted fields to enable copy and download."} />
        <div className="actions"><CopyButton text={text} label="Copy" small={false} disabled={!ok} /><button type="button" className="btn btn-primary" disabled={!ok} onClick={() => downloadText(text, "robots.txt")}><Icon name="download" size={16} /> Download robots.txt</button></div>
        <p className="field-hint">Upload the file to the root of your site, e.g. https://example.com/robots.txt. Robots.txt asks crawlers not to crawl; it doesn&apos;t keep pages out of search results by itself.</p>
      </div>
    </div>
  );
}

export default function SeoTool({ impl }: ToolProps) {
  switch (impl.split(":")[1]) {
    case "meta": return <MetaGenerator />;
    case "utm": return <UtmBuilder />;
    case "robots": return <RobotsGenerator />;
    default: return <ErrorBox message="Unknown SEO tool." />;
  }
}
