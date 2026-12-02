"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ToolProps } from "./loader";
import { Icon } from "../Icon";
import { useToast } from "../Toast";
import { CopyButton, ErrorBox, Field, Stat, canvasToBlob, downloadBlob, downloadText } from "./ui";

/* ---------------- secure random helpers ---------------- */
function randInt(max: number): number {
  const lim = Math.floor(2 ** 32 / max) * max;
  const a = new Uint32Array(1);
  do crypto.getRandomValues(a); while (a[0] >= lim);
  return a[0] % max;
}
function randFloat(): number {
  const a = new Uint32Array(2);
  crypto.getRandomValues(a);
  return ((a[0] >>> 5) * 67108864 + (a[1] >>> 6)) / 9007199254740992;
}
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = randInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* ---------------- QR ---------------- */
const esc = (s: string) => s.replace(/([\\;,:"])/g, "\\$1");
function lum(hex: string) {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function QrGenerator() {
  const toast = useToast();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [kind, setKind] = useState<"text" | "wifi">("text");
  const [text, setText] = useState("https://example.com");
  const [ssid, setSsid] = useState("");
  const [pass, setPass] = useState("");
  const [sec, setSec] = useState("WPA");
  const [size, setSize] = useState(512);
  const [ec, setEc] = useState<"L" | "M" | "Q" | "H">("M");
  const [fg, setFg] = useState("#171522");
  const [bg, setBg] = useState("#ffffff");
  const [error, setError] = useState("");

  const data = kind === "text" ? text : ssid ? `WIFI:T:${sec};S:${esc(ssid)};${sec === "nopass" ? "" : `P:${esc(pass)};`};;` : "";
  const lowContrast = useMemo(() => { const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x); return (a + 0.05) / (b + 0.05) < 3 || lum(fg) > lum(bg); }, [fg, bg]);

  useEffect(() => {
    let live = true;
    (async () => {
      const c = canvasRef.current;
      if (!c) return;
      if (!data.trim()) { setError(kind === "wifi" ? "Enter the network name (SSID)." : "Enter some text or a URL."); c.getContext("2d")?.clearRect(0, 0, c.width, c.height); return; }
      try {
        const QR = (await import("qrcode")).default;
        await QR.toCanvas(c, data, { width: size, margin: 2, errorCorrectionLevel: ec, color: { dark: fg, light: bg } });
        if (live) setError("");
      } catch (e) {
        if (live) setError(e instanceof Error && /too big|long/i.test(e.message) ? "That content is too long for a QR code at this error-correction level. Shorten it or lower the level." : "Couldn't generate a QR code for this content.");
      }
    })();
    return () => { live = false; };
  }, [data, size, ec, fg, bg, kind]);

  const png = async () => {
    const c = canvasRef.current;
    if (!c || error) return;
    downloadBlob(await canvasToBlob(c, "image/png"), "qr-code.png");
    toast("PNG download started");
  };
  const svg = async () => {
    if (error) return;
    const QR = (await import("qrcode")).default;
    const s = await QR.toString(data, { type: "svg", margin: 2, errorCorrectionLevel: ec, color: { dark: fg, light: bg } });
    downloadBlob(new Blob([s], { type: "image/svg+xml" }), "qr-code.svg");
    toast("SVG download started");
  };

  return (
    <div style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", alignItems: "start" }}>
      <div className="stack">
        <div className="seg" role="group" aria-label="QR content type">
          <button type="button" aria-pressed={kind === "text"} onClick={() => setKind("text")}>Text / URL</button>
          <button type="button" aria-pressed={kind === "wifi"} onClick={() => setKind("wifi")}>Wi-Fi</button>
        </div>
        {kind === "text" ? (
          <Field label="Text or URL" htmlFor="qr-text"><textarea id="qr-text" className="textarea" style={{ minHeight: 110 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="https://example.com" /></Field>
        ) : (
          <>
            <Field label="Network name (SSID)" htmlFor="qr-ssid"><input id="qr-ssid" className="input" value={ssid} onChange={(e) => setSsid(e.target.value)} /></Field>
            <Field label="Security" htmlFor="qr-sec"><select id="qr-sec" className="select" value={sec} onChange={(e) => setSec(e.target.value)}><option value="WPA">WPA/WPA2/WPA3</option><option value="WEP">WEP</option><option value="nopass">None</option></select></Field>
            {sec !== "nopass" && <Field label="Password" htmlFor="qr-pass"><input id="qr-pass" className="input" value={pass} onChange={(e) => setPass(e.target.value)} /></Field>}
          </>
        )}
        <div className="row">
          <Field label="Error correction" htmlFor="qr-ec"><select id="qr-ec" className="select" value={ec} onChange={(e) => setEc(e.target.value as typeof ec)}><option value="L">Low (7%)</option><option value="M">Medium (15%)</option><option value="Q">Quartile (25%)</option><option value="H">High (30%)</option></select></Field>
          <Field label="Size (px)" htmlFor="qr-size"><select id="qr-size" className="select" value={size} onChange={(e) => setSize(Number(e.target.value))}>{[256, 512, 768, 1024].map((s) => <option key={s} value={s}>{s} × {s}</option>)}</select></Field>
        </div>
        <div className="actions">
          <label className="check"><input type="color" value={fg} onChange={(e) => setFg(e.target.value)} aria-label="Foreground color" /> Foreground</label>
          <label className="check"><input type="color" value={bg} onChange={(e) => setBg(e.target.value)} aria-label="Background color" /> Background</label>
        </div>
        {lowContrast && <p className="field-error" role="status">Low contrast: use a dark foreground on a light background so the code scans reliably.</p>}
      </div>
      <div className="stack" style={{ alignItems: "center" }}>
        <div style={{ border: "1px solid var(--border)", borderRadius: 18, padding: 14, background: "var(--surface)", maxWidth: "100%" }}>
          <canvas ref={canvasRef} style={{ width: "min(100%, 320px)", height: "auto", aspectRatio: "1", display: "block", opacity: error ? 0.25 : 1 }} role="img" aria-label="Generated QR code" />
        </div>
        <ErrorBox message={error} />
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={png} disabled={!!error}><Icon name="download" size={16} /> PNG</button>
          <button type="button" className="btn btn-ghost" onClick={svg} disabled={!!error}><Icon name="download" size={16} /> SVG</button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Password ---------------- */
const SETS = { upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", lower: "abcdefghijklmnopqrstuvwxyz", digits: "0123456789", symbols: "!@#$%^&*()-_=+[]{};:,.?/~" } as const;

function PasswordGenerator() {
  const [len, setLen] = useState(16);
  const [on, setOn] = useState({ upper: true, lower: true, digits: true, symbols: true });
  const [ambig, setAmbig] = useState(false);
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(true);

  const sets = useMemo(() => (Object.keys(SETS) as (keyof typeof SETS)[]).filter((k) => on[k]).map((k) => (ambig ? SETS[k].replace(/[O0Il1]/g, "") : SETS[k])), [on, ambig]);
  const error = sets.length === 0 ? "Select at least one character type." : len < sets.length ? "Length is too short for the selected types." : "";

  const generate = useCallback(() => {
    if (!sets.length || len < sets.length) { setPw(""); return; }
    const all = sets.join("");
    const chars = sets.map((s) => s[randInt(s.length)]);
    while (chars.length < len) chars.push(all[randInt(all.length)]);
    setPw(shuffle(chars).join(""));
  }, [sets, len]);
  useEffect(() => { generate(); }, [generate]);

  const pool = sets.join("").length;
  const bits = pw ? Math.round(len * Math.log2(pool)) : 0;
  const label = bits < 40 ? "Weak" : bits < 60 ? "Fair" : bits < 80 ? "Strong" : "Very strong";
  const color = bits < 40 ? "var(--danger)" : bits < 60 ? "var(--warn)" : "var(--ok)";

  return (
    <div className="stack">
      <div className="actions" style={{ flexWrap: "nowrap" }}>
        <input className="input mono" style={{ fontSize: 17, height: 52 }} readOnly value={pw} type={show ? "text" : "password"} aria-label="Generated password" onFocus={(e) => e.currentTarget.select()} />
        <button type="button" className="icon-btn" style={{ height: 52, width: 52 }} aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow((s) => !s)}><Icon name={show ? "lock" : "key"} size={18} /></button>
      </div>
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={generate} disabled={!!error}><Icon name="refresh" size={16} /> Generate new</button>
        <CopyButton text={pw} label="Copy password" small={false} />
      </div>
      {pw && (
        <div>
          <div className="progress" aria-hidden="true"><span style={{ width: `${Math.min(100, (bits / 128) * 100)}%`, background: color }} /></div>
          <p style={{ marginTop: 6, fontSize: 13.5 }}>Strength: <strong style={{ color }}>{label}</strong> · about {bits} bits of entropy</p>
        </div>
      )}
      <Field label={`Length: ${len}`} htmlFor="pw-len"><input id="pw-len" type="range" min={4} max={128} value={len} onChange={(e) => setLen(Number(e.target.value))} /></Field>
      <div className="actions" style={{ gap: 18 }}>
        {(Object.keys(SETS) as (keyof typeof SETS)[]).map((k) => (
          <label key={k} className="check"><input type="checkbox" checked={on[k]} onChange={(e) => setOn({ ...on, [k]: e.target.checked })} /> {k === "upper" ? "A–Z" : k === "lower" ? "a–z" : k === "digits" ? "0–9" : "Symbols"}</label>
        ))}
        <label className="check"><input type="checkbox" checked={ambig} onChange={(e) => setAmbig(e.target.checked)} /> Avoid look-alikes (O, 0, I, l, 1)</label>
      </div>
      <ErrorBox message={error} />
    </div>
  );
}

/* ---------------- UUID ---------------- */
function uuid4() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
function UuidGenerator() {
  const [n, setN] = useState(5);
  const [upper, setUpper] = useState(false);
  const [plain, setPlain] = useState(false);
  const [list, setList] = useState<string[]>([]);
  const valid = Number.isInteger(n) && n >= 1 && n <= 1000;
  const gen = useCallback(() => { if (valid) setList(Array.from({ length: n }, uuid4)); }, [n, valid]);
  useEffect(() => { gen(); }, [gen]);
  const out = list.map((u) => { let s = plain ? u.replace(/-/g, "") : u; if (upper) s = s.toUpperCase(); return s; }).join("\n");
  return (
    <div className="stack">
      <div className="row">
        <Field label="How many? (1–1000)" htmlFor="uu-n" error={valid ? undefined : "Enter a whole number from 1 to 1000."}><input id="uu-n" type="number" min={1} max={1000} className="input" value={Number.isNaN(n) ? "" : n} onChange={(e) => setN(e.target.value === "" ? NaN : Number(e.target.value))} aria-invalid={!valid} /></Field>
        <div className="actions" style={{ alignSelf: "end", minHeight: 44, gap: 18 }}>
          <label className="check"><input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} /> Uppercase</label>
          <label className="check"><input type="checkbox" checked={plain} onChange={(e) => setPlain(e.target.checked)} /> No hyphens</label>
        </div>
      </div>
      <textarea className="textarea mono" readOnly value={out} aria-label="Generated UUIDs" style={{ minHeight: 180 }} />
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={gen} disabled={!valid}><Icon name="refresh" size={16} /> Generate</button>
        <CopyButton text={out} label="Copy all" small={false} />
        <button type="button" className="btn btn-ghost" onClick={() => downloadText(out, "uuids.txt")} disabled={!out}><Icon name="download" size={16} /> Download</button>
      </div>
    </div>
  );
}

/* ---------------- Lorem ---------------- */
const LOREM = "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum curabitur pretium tincidunt lacus nunc varius sagittis integer feugiat scelerisque porta vitae suscipit tellus mauris".split(" ");
function sentence(first: boolean) {
  const n = 8 + randInt(9);
  const w = first ? ["lorem", "ipsum", "dolor", "sit", "amet"] : [];
  while (w.length < n) w.push(LOREM[randInt(LOREM.length)]);
  if (n > 10 && !first) w[4 + randInt(3)] += ",";
  const s = w.join(" ");
  return s.charAt(0).toUpperCase() + s.slice(1) + ".";
}
function LoremGenerator() {
  const [unit, setUnit] = useState<"p" | "s" | "w">("p");
  const [n, setN] = useState(3);
  const [classic, setClassic] = useState(true);
  const [out, setOut] = useState("");
  const max = unit === "w" ? 5000 : 100;
  const valid = Number.isInteger(n) && n >= 1 && n <= max;
  const gen = useCallback(() => {
    if (!valid) return;
    if (unit === "w") {
      const w = classic ? ["lorem", "ipsum", "dolor", "sit", "amet"].slice(0, n) : [];
      while (w.length < n) w.push(LOREM[randInt(LOREM.length)]);
      setOut(w.join(" ") + ".");
    } else if (unit === "s") setOut(Array.from({ length: n }, (_, i) => sentence(classic && i === 0)).join(" "));
    else setOut(Array.from({ length: n }, (_, p) => Array.from({ length: 4 + randInt(4) }, (_, i) => sentence(classic && p === 0 && i === 0)).join(" ")).join("\n\n"));
  }, [unit, n, classic, valid]);
  useEffect(() => { gen(); }, [gen]);
  return (
    <div className="stack">
      <div className="row">
        <Field label="Generate" htmlFor="lo-unit"><select id="lo-unit" className="select" value={unit} onChange={(e) => setUnit(e.target.value as typeof unit)}><option value="p">Paragraphs</option><option value="s">Sentences</option><option value="w">Words</option></select></Field>
        <Field label={`Amount (1–${max})`} htmlFor="lo-n" error={valid ? undefined : `Enter a whole number from 1 to ${max}.`}><input id="lo-n" type="number" className="input" min={1} max={max} value={Number.isNaN(n) ? "" : n} onChange={(e) => setN(e.target.value === "" ? NaN : Number(e.target.value))} aria-invalid={!valid} /></Field>
        <label className="check" style={{ alignSelf: "end", minHeight: 44 }}><input type="checkbox" checked={classic} onChange={(e) => setClassic(e.target.checked)} /> Start with “Lorem ipsum…”</label>
      </div>
      <textarea className="textarea" readOnly value={out} aria-label="Generated text" style={{ minHeight: 240 }} />
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={gen} disabled={!valid}><Icon name="refresh" size={16} /> Generate</button>
        <CopyButton text={out} small={false} />
        <span className="field-hint">{out.split(/\s+/).filter(Boolean).length} words</span>
      </div>
    </div>
  );
}

/* ---------------- Random numbers ---------------- */
function RandomNumbers() {
  const [min, setMin] = useState("1");
  const [max, setMax] = useState("100");
  const [count, setCount] = useState("5");
  const [decimals, setDecimals] = useState(false);
  const [unique, setUnique] = useState(false);
  const [res, setRes] = useState<number[]>([]);
  const [err, setErr] = useState("");

  const gen = () => {
    const lo = Number(min), hi = Number(max), n = Number(count);
    setErr("");
    if (![lo, hi, n].every(Number.isFinite) || min.trim() === "" || max.trim() === "" || count.trim() === "") return setErr("Enter valid numbers in all fields.");
    if (!Number.isInteger(n) || n < 1 || n > 1000) return setErr("Count must be a whole number from 1 to 1000.");
    if (lo > hi) return setErr("Minimum can't be greater than maximum.");
    if (!decimals && (!Number.isInteger(lo) || !Number.isInteger(hi))) return setErr("Use whole numbers for min and max, or enable decimals.");
    const range = hi - lo + 1;
    if (unique && !decimals && n > range) return setErr(`Can't pick ${n} unique integers from a range of ${range}.`);
    const out: number[] = [];
    if (decimals) for (let i = 0; i < n; i++) out.push(Math.round((lo + randFloat() * (hi - lo)) * 100) / 100);
    else if (unique) { const s = new Set<number>(); while (s.size < n) s.add(lo + Math.floor(randFloat() * range)); out.push(...s); }
    else for (let i = 0; i < n; i++) out.push(lo + Math.floor(randFloat() * range));
    setRes(out);
  };
  useEffect(gen, []); // eslint-disable-line react-hooks/exhaustive-deps

  const text = res.join(", ");
  const sum = res.reduce((a, b) => a + b, 0);
  return (
    <div className="stack">
      <div className="row">
        <Field label="Minimum" htmlFor="rn-min"><input id="rn-min" type="number" step="any" className="input" value={min} onChange={(e) => setMin(e.target.value)} /></Field>
        <Field label="Maximum" htmlFor="rn-max"><input id="rn-max" type="number" step="any" className="input" value={max} onChange={(e) => setMax(e.target.value)} /></Field>
        <Field label="How many?" htmlFor="rn-n"><input id="rn-n" type="number" className="input" min={1} max={1000} value={count} onChange={(e) => setCount(e.target.value)} /></Field>
      </div>
      <div className="actions" style={{ gap: 18 }}>
        <label className="check"><input type="checkbox" checked={decimals} onChange={(e) => setDecimals(e.target.checked)} /> Decimals (2 places)</label>
        <label className="check"><input type="checkbox" checked={unique} onChange={(e) => setUnique(e.target.checked)} disabled={decimals} /> Unique values only</label>
      </div>
      <div className="actions"><button type="button" className="btn btn-primary" onClick={gen}><Icon name="dice" size={17} /> Generate</button><CopyButton text={text} label="Copy list" small={false} /></div>
      <ErrorBox message={err} />
      {res.length > 0 && !err && (
        <>
          <div className="actions" aria-live="polite" style={{ gap: 8 }}>
            {res.slice(0, 200).map((n, i) => <span key={i} className="chip" style={{ cursor: "default", fontSize: 15, fontFamily: "var(--font-mono)" }}>{n}</span>)}
            {res.length > 200 && <span className="field-hint">+{res.length - 200} more (copy the list to see all)</span>}
          </div>
          <div className="stat-grid">
            <Stat label="Count" value={res.length} />
            <Stat label="Sum" value={Math.round(sum * 100) / 100} />
            <Stat label="Average" value={Math.round((sum / res.length) * 100) / 100} />
          </div>
        </>
      )}
    </div>
  );
}

/* ---------------- Hash ---------------- */
const ALGOS = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;
function HashGenerator() {
  const [mode, setMode] = useState<"text" | "file">("text");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [upper, setUpper] = useState(false);
  const [hashes, setHashes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    let live = true;
    (async () => {
      setErr("");
      try {
        if (!crypto.subtle) throw new Error("Web Crypto isn't available. Use https:// or localhost.");
        const buf = mode === "text" ? new TextEncoder().encode(text) : file ? new Uint8Array(await file.arrayBuffer()) : null;
        if (!buf) { setHashes({}); return; }
        setBusy(true);
        const out: Record<string, string> = {};
        for (const a of ALGOS) out[a] = Array.from(new Uint8Array(await crypto.subtle.digest(a, buf as BufferSource)), (b) => b.toString(16).padStart(2, "0")).join("");
        if (live) setHashes(out);
      } catch (e) {
        if (live) setErr(e instanceof Error ? e.message : "Hashing failed.");
      } finally {
        if (live) setBusy(false);
      }
    })();
    return () => { live = false; };
  }, [mode, text, file]);

  return (
    <div className="stack">
      <div className="seg" role="group" aria-label="Input type">
        <button type="button" aria-pressed={mode === "text"} onClick={() => setMode("text")}>Text</button>
        <button type="button" aria-pressed={mode === "file"} onClick={() => setMode("file")}>File</button>
      </div>
      {mode === "text" ? (
        <Field label="Text to hash" htmlFor="h-text"><textarea id="h-text" className="textarea" style={{ minHeight: 120 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type or paste text…" /></Field>
      ) : (
        <Field label="File to hash" htmlFor="h-file" hint={file ? `${file.name} · ${file.size.toLocaleString()} bytes` : "The file is read locally and never uploaded."}>
          <input id="h-file" type="file" className="input" style={{ paddingTop: 9 }} onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </Field>
      )}
      <label className="check"><input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} /> Uppercase hex</label>
      <ErrorBox message={err} />
      {busy && <p style={{ display: "flex", gap: 8, alignItems: "center" }}><span className="spinner" /> Hashing…</p>}
      {Object.keys(hashes).length > 0 && (
        <div className="stack" style={{ gap: 10 }} aria-live="polite">
          {ALGOS.map((a) => {
            const v = upper ? hashes[a]?.toUpperCase() : hashes[a];
            return (
              <div key={a} className="stat" style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
                <div style={{ minWidth: 0, flex: 1 }}><div className="k" style={{ marginBottom: 4 }}>{a}</div><code style={{ fontFamily: "var(--font-mono)", fontSize: 12.5, wordBreak: "break-all", color: "var(--heading)" }}>{v}</code></div>
                <CopyButton text={v ?? ""} />
              </div>
            );
          })}
        </div>
      )}
      {mode === "text" && !text && <p className="field-hint">Enter text above to see its hashes. The empty string is not hashed.</p>}
    </div>
  );
}

/* ---------------- Picker ---------------- */
function Picker() {
  const [names, setNames] = useState("");
  const [n, setN] = useState(1);
  const [winners, setWinners] = useState<string[]>([]);
  const [history, setHistory] = useState<string[][]>([]);
  const [err, setErr] = useState("");
  const list = useMemo(() => names.split(/\r?\n/).map((s) => s.trim()).filter(Boolean), [names]);

  const pick = () => {
    setErr("");
    if (!list.length) return setErr("Enter at least one name, one per line.");
    if (!Number.isInteger(n) || n < 1) return setErr("Number of winners must be at least 1.");
    if (n > list.length) return setErr(`You only have ${list.length} name${list.length === 1 ? "" : "s"} in the list.`);
    const w = shuffle(list).slice(0, n);
    setWinners(w);
    setHistory((h) => [w, ...h].slice(0, 10));
  };

  return (
    <div className="stack">
      <Field label="Names (one per line)" htmlFor="pk-names" hint={`${list.length} entr${list.length === 1 ? "y" : "ies"}`}>
        <textarea id="pk-names" className="textarea" value={names} onChange={(e) => setNames(e.target.value)} placeholder={"Alex\nSam\nPriya\nJordan"} />
      </Field>
      <div className="actions" style={{ alignItems: "end" }}>
        <Field label="Winners" htmlFor="pk-n"><input id="pk-n" type="number" min={1} className="input" style={{ width: 110 }} value={Number.isNaN(n) ? "" : n} onChange={(e) => setN(e.target.value === "" ? NaN : Number(e.target.value))} /></Field>
        <button type="button" className="btn btn-primary" onClick={pick}><Icon name="shuffle" size={17} /> Pick</button>
        <button type="button" className="btn btn-ghost" onClick={() => { setNames(""); setWinners([]); setHistory([]); setErr(""); }}>Reset</button>
      </div>
      <ErrorBox message={err} />
      {winners.length > 0 && (
        <div className="result-box enter" role="status">
          <div className="label">{winners.length === 1 ? "Winner" : "Winners"}</div>
          <div className="actions">{winners.map((w, i) => <span key={i} className="chip" style={{ fontSize: 17, padding: "8px 16px", color: "var(--primary)", background: "var(--tint)" }}>🎉 {w}</span>)}</div>
        </div>
      )}
      {history.length > 1 && (
        <details><summary style={{ cursor: "pointer", fontWeight: 600 }}>History ({history.length})</summary><ol style={{ margin: "8px 0 0", paddingLeft: 20 }}>{history.map((h, i) => <li key={i}>{h.join(", ")}</li>)}</ol></details>
      )}
    </div>
  );
}

export default function Generator({ impl }: ToolProps) {
  switch (impl.split(":")[1]) {
    case "qr": return <QrGenerator />;
    case "password": return <PasswordGenerator />;
    case "uuid": return <UuidGenerator />;
    case "lorem": return <LoremGenerator />;
    case "random": return <RandomNumbers />;
    case "hash": return <HashGenerator />;
    case "picker": return <Picker />;
    default: return <ErrorBox message="Unknown generator." />;
  }
}
