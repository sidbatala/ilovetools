"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import type { ToolProps } from "./loader";
import { Icon } from "../Icon";
import { CopyButton, ErrorBox, Field, Stat } from "./ui";

/* ---------------- Regex ---------------- */
function RegexTester() {
  const [pattern, setPattern] = useState("(\\w+)@(\\w+)\\.com");
  const [flags, setFlags] = useState<Record<string, boolean>>({ g: true, i: false, m: false, s: false, u: false, y: false });
  const [text, setText] = useState("Contact: alice@example.com, bob@sample.com");

  const flagStr = Object.entries(flags).filter(([, v]) => v).map(([k]) => k).join("");
  const res = useMemo(() => {
    if (!pattern) return { matches: [] as RegExpMatchArray[] };
    try {
      const re = new RegExp(pattern, flagStr);
      const matches: RegExpMatchArray[] = [];
      if (flags.g) { for (const m of text.matchAll(re)) { matches.push(m); if (matches.length >= 1000) break; } }
      else { const m = re.exec(text); if (m) matches.push(m); }
      return { matches };
    } catch (e) {
      return { matches: [] as RegExpMatchArray[], error: e instanceof Error ? e.message : "Invalid pattern" };
    }
  }, [pattern, flagStr, flags.g, text]);

  const segments = useMemo(() => {
    const out: { t: string; hit: boolean }[] = [];
    let last = 0;
    for (const m of res.matches) {
      const i = m.index ?? 0;
      if (!m[0]) continue;
      if (i > last) out.push({ t: text.slice(last, i), hit: false });
      out.push({ t: m[0], hit: true });
      last = i + m[0].length;
    }
    if (last < text.length) out.push({ t: text.slice(last), hit: false });
    return out;
  }, [res.matches, text]);

  return (
    <div className="stack">
      <Field label="Pattern" htmlFor="rx-pattern">
        <div className="input-group">
          <span className="affix l mono">/</span>
          <input id="rx-pattern" className="input mono has-l has-r" style={{ paddingRight: 70 }} value={pattern} onChange={(e) => setPattern(e.target.value)} spellCheck={false} aria-invalid={!!res.error} />
          <span className="affix r mono" style={{ width: 70, justifyContent: "start" }}>/{flagStr}</span>
        </div>
      </Field>
      <div className="actions" style={{ gap: 14 }} role="group" aria-label="Flags">
        {([["g", "global"], ["i", "ignore case"], ["m", "multiline"], ["s", "dotAll"], ["u", "unicode"], ["y", "sticky"]] as const).map(([k, l]) => (
          <label key={k} className="check"><input type="checkbox" checked={flags[k]} onChange={(e) => setFlags({ ...flags, [k]: e.target.checked })} /> <code>{k}</code> <span style={{ color: "var(--muted)", fontWeight: 400 }}>{l}</span></label>
        ))}
      </div>
      <ErrorBox message={res.error ?? ""} />
      <Field label="Test string" htmlFor="rx-text"><textarea id="rx-text" className="textarea mono" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} /></Field>
      <div>
        <div className="label">Highlighted matches — {res.matches.length}{res.matches.length >= 1000 ? "+" : ""} found</div>
        <pre className="textarea mono" style={{ margin: 0, minHeight: 80, whiteSpace: "pre-wrap", wordBreak: "break-word" }} aria-live="polite">
          {segments.map((s, i) => (s.hit ? <mark key={i}>{s.t}</mark> : <Fragment key={i}>{s.t}</Fragment>))}
        </pre>
      </div>
      {res.matches.length > 0 && (
        <div className="table-wrap" style={{ maxHeight: 320, overflowY: "auto" }}>
          <table className="tbl">
            <thead><tr><th scope="col">#</th><th scope="col">Match</th><th scope="col">Index</th><th scope="col">Groups</th></tr></thead>
            <tbody>
              {res.matches.slice(0, 200).map((m, i) => (
                <tr key={i}>
                  <td>{i + 1}</td><td><code>{m[0] || "(empty)"}</code></td><td>{m.index}</td>
                  <td>{[...m.slice(1).map((g, k) => `$${k + 1}: ${g ?? "undefined"}`), ...Object.entries(m.groups ?? {}).map(([k, v]) => `${k}: ${v}`)].join(" · ") || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------------- JWT ---------------- */
function b64urlJson(part: string) {
  let s = part.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  const bin = atob(s);
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
}
const dateOf = (v: unknown) => (typeof v === "number" ? new Date(v * 1000) : null);

function JwtDecoder() {
  const [token, setToken] = useState("");
  const res = useMemo(() => {
    const t = token.trim().replace(/^Bearer\s+/i, "");
    if (!t) return null;
    const parts = t.split(".");
    if (parts.length < 2 || parts.length > 3) return { error: "A JWT has 2 or 3 parts separated by dots (header.payload.signature)." };
    try {
      return { header: b64urlJson(parts[0]), payload: b64urlJson(parts[1]), sig: parts[2] ?? "" };
    } catch {
      return { error: "Couldn't decode this token. The header or payload isn't valid Base64URL-encoded JSON." };
    }
  }, [token]);

  const claims = res && "payload" in res ? (["iat", "nbf", "exp"] as const).map((k) => ({ k, d: dateOf(res.payload[k]) })).filter((c) => c.d) : [];
  const exp = res && "payload" in res ? dateOf(res.payload.exp) : null;

  return (
    <div className="stack">
      <Field label="JSON Web Token" htmlFor="jwt-in" hint="Decoding happens locally. The signature is not verified.">
        <textarea id="jwt-in" className="textarea mono" style={{ minHeight: 120 }} value={token} onChange={(e) => setToken(e.target.value)} placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…" spellCheck={false} />
      </Field>
      <div className="actions"><button type="button" className="btn btn-ghost btn-sm" onClick={() => setToken("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE1MTYyNDI2MjJ9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c")}>Sample token</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => setToken("")} disabled={!token}>Clear</button></div>
      {res && "error" in res && <ErrorBox message={res.error!} />}
      {res && "payload" in res && (
        <>
          {exp && <div className={`pill ${exp.getTime() < Date.now() ? "bad" : "ok"}`} style={{ alignSelf: "start", fontSize: 13.5, padding: "6px 14px" }} role="status">{exp.getTime() < Date.now() ? `Expired on ${exp.toUTCString()}` : `Valid until ${exp.toUTCString()}`}</div>}
          <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))" }}>
            {([["Header", res.header], ["Payload", res.payload]] as const).map(([l, v]) => (
              <div key={l}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, alignItems: "center" }}><span className="label" style={{ margin: 0 }}>{l}</span><CopyButton text={JSON.stringify(v, null, 2)} /></div>
                <pre className="textarea mono" style={{ margin: 0, minHeight: 140, overflow: "auto" }}>{JSON.stringify(v, null, 2)}</pre>
              </div>
            ))}
          </div>
          {claims.length > 0 && (
            <div className="stat-grid">
              {claims.map((c) => <Stat key={c.k} label={`${c.k} (UTC)`} value={c.d!.toISOString().replace("T", " ").slice(0, 19)} />)}
              <Stat label="Algorithm" value={String(res.header.alg ?? "—")} />
              <Stat label="Signature" value={res.sig ? "Present (not verified)" : "None"} />
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ---------------- Timestamp ---------------- */
function rel(ms: number) {
  const d = (Date.now() - ms) / 1000, a = Math.abs(d);
  const u: [number, string][] = [[31536000, "year"], [2592000, "month"], [86400, "day"], [3600, "hour"], [60, "minute"], [1, "second"]];
  for (const [s, n] of u) if (a >= s) { const v = Math.floor(a / s); return d >= 0 ? `${v} ${n}${v > 1 ? "s" : ""} ago` : `in ${v} ${n}${v > 1 ? "s" : ""}`; }
  return "just now";
}
const localInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

function Timestamp() {
  const [now, setNow] = useState(() => Date.now());
  const [ts, setTs] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [dt, setDt] = useState(() => localInput(new Date()));
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);

  const conv = useMemo(() => {
    if (!ts.trim()) return null;
    if (!/^-?\d+(\.\d+)?$/.test(ts.trim())) return { error: "Enter a numeric Unix timestamp." };
    const n = Number(ts);
    const ms = Math.abs(n) >= 1e11 ? n : n * 1000;
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) return { error: "That timestamp is out of range." };
    return { d, ms, unit: Math.abs(n) >= 1e11 ? "milliseconds" : "seconds" };
  }, [ts]);
  const back = useMemo(() => { const d = new Date(dt); return Number.isNaN(d.getTime()) ? null : d; }, [dt]);

  return (
    <div className="stack">
      <div className="stat hl" style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <div><div className="k">Current Unix time</div><div className="v">{Math.floor(now / 1000)}</div></div>
        <div className="actions"><CopyButton text={String(Math.floor(now / 1000))} label="Copy seconds" /><CopyButton text={String(now)} label="Copy ms" /></div>
      </div>
      <div style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))" }}>
        <section className="stack" aria-label="Timestamp to date">
          <h3 style={{ fontSize: 16 }}>Timestamp → date</h3>
          <Field label="Unix timestamp (seconds or milliseconds)" htmlFor="ts-in" error={conv && "error" in conv ? conv.error : undefined}>
            <input id="ts-in" className="input mono" inputMode="numeric" value={ts} onChange={(e) => setTs(e.target.value)} />
          </Field>
          <button type="button" className="btn btn-ghost btn-sm" style={{ alignSelf: "start" }} onClick={() => setTs(String(Math.floor(Date.now() / 1000)))}>Use current time</button>
          {conv && "d" in conv && conv.d && (
            <div className="stack" style={{ gap: 8 }} aria-live="polite">
              <Stat label={`UTC (detected ${conv.unit})`} value={conv.d.toISOString()} hl />
              <Stat label="Your local time" value={conv.d.toString().replace(/ GMT.*/, "")} />
              <Stat label="Relative" value={rel(conv.ms)} />
            </div>
          )}
        </section>
        <section className="stack" aria-label="Date to timestamp">
          <h3 style={{ fontSize: 16 }}>Date → timestamp</h3>
          <Field label="Date and time (your local time zone)" htmlFor="dt-in" error={back ? undefined : "Choose a valid date and time."}>
            <input id="dt-in" type="datetime-local" className="input" value={dt} onChange={(e) => setDt(e.target.value)} />
          </Field>
          {back && (
            <div className="stack" style={{ gap: 8 }} aria-live="polite">
              <div className="stat hl" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}><div><div className="k">Seconds</div><div className="v">{Math.floor(back.getTime() / 1000)}</div></div><CopyButton text={String(Math.floor(back.getTime() / 1000))} /></div>
              <div className="stat" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}><div><div className="k">Milliseconds</div><div className="v" style={{ fontSize: 18 }}>{back.getTime()}</div></div><CopyButton text={String(back.getTime())} /></div>
              <Stat label="ISO 8601 (UTC)" value={back.toISOString()} />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

/* ---------------- Diff ---------------- */
interface Row { t: "same" | "add" | "del"; text: string; a?: number; b?: number }
function diffLines(a: string[], b: string[], norm: (s: string) => string): Row[] {
  const na = a.map(norm), nb = b.map(norm), n = a.length, m = b.length, w = m + 1;
  const dp = new Uint16Array((n + 1) * w);
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i * w + j] = na[i] === nb[j] ? dp[(i + 1) * w + j + 1] + 1 : Math.max(dp[(i + 1) * w + j], dp[i * w + j + 1]);
  const out: Row[] = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (na[i] === nb[j]) { out.push({ t: "same", text: b[j], a: i + 1, b: j + 1 }); i++; j++; }
    else if (dp[(i + 1) * w + j] >= dp[i * w + j + 1]) { out.push({ t: "del", text: a[i], a: i + 1 }); i++; }
    else { out.push({ t: "add", text: b[j], b: j + 1 }); j++; }
  }
  while (i < n) { out.push({ t: "del", text: a[i], a: i + 1 }); i++; }
  while (j < m) { out.push({ t: "add", text: b[j], b: j + 1 }); j++; }
  return out;
}

function Diff() {
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const [ws, setWs] = useState(false);
  const [onlyChanges, setOnlyChanges] = useState(false);

  const res = useMemo((): { error: string } | { rows: Row[]; add: number; del: number } | null => {
    if (!left && !right) return null;
    const a = left.split(/\r?\n/), b = right.split(/\r?\n/);
    if (a.length > 3000 || b.length > 3000) return { error: "Each text is limited to 3,000 lines." };
    const rows = diffLines(a, b, ws ? (s) => s.trim().replace(/\s+/g, " ") : (s) => s);
    return { rows, add: rows.filter((r) => r.t === "add").length, del: rows.filter((r) => r.t === "del").length };
  }, [left, right, ws]);

  return (
    <div className="stack">
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))" }}>
        <Field label="Original text" htmlFor="df-l"><textarea id="df-l" className="textarea mono" value={left} onChange={(e) => setLeft(e.target.value)} spellCheck={false} placeholder="Paste the original text…" /></Field>
        <Field label="Changed text" htmlFor="df-r"><textarea id="df-r" className="textarea mono" value={right} onChange={(e) => setRight(e.target.value)} spellCheck={false} placeholder="Paste the changed text…" /></Field>
      </div>
      <div className="actions" style={{ gap: 18 }}>
        <label className="check"><input type="checkbox" checked={ws} onChange={(e) => setWs(e.target.checked)} /> Ignore whitespace</label>
        <label className="check"><input type="checkbox" checked={onlyChanges} onChange={(e) => setOnlyChanges(e.target.checked)} /> Show only changes</label>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setLeft("one\ntwo\nthree\nfour"); setRight("one\n2\nthree\nfour\nfive"); }}>Sample</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => { const l = left; setLeft(right); setRight(l); }}><Icon name="convert" size={14} /> Swap</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setLeft(""); setRight(""); }} disabled={!left && !right}>Clear</button>
      </div>
      {res && "error" in res && <ErrorBox message={res.error!} />}
      {res && "rows" in res && (
        <>
          <div className="actions" aria-live="polite">
            <span className="pill ok">+{res.add} added</span><span className="pill bad">−{res.del} removed</span>
            {res.add + res.del === 0 && <span className="field-hint">The texts are identical{ws ? " (ignoring whitespace)" : ""}.</span>}
          </div>
          <div className="table-wrap" style={{ maxHeight: 420, overflowY: "auto" }} role="region" aria-label="Differences">
            {res.rows.filter((r) => !onlyChanges || r.t !== "same").map((r, i) => (
              <div key={i} className={`diff-line ${r.t === "add" ? "diff-add" : r.t === "del" ? "diff-del" : ""}`}>
                <span style={{ display: "inline-block", width: 22, opacity: 0.7 }} aria-label={r.t === "add" ? "Added" : r.t === "del" ? "Removed" : "Unchanged"}>{r.t === "add" ? "+" : r.t === "del" ? "−" : " "}</span>{r.text || " "}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function DevTool({ impl }: ToolProps) {
  switch (impl.split(":")[1]) {
    case "regex": return <RegexTester />;
    case "jwt": return <JwtDecoder />;
    case "timestamp": return <Timestamp />;
    case "diff": return <Diff />;
    default: return <ErrorBox message="Unknown developer tool." />;
  }
}
