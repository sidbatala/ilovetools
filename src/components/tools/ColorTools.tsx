"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ToolProps } from "./loader";
import { Icon } from "../Icon";
import { useToast } from "../Toast";
import { CopyButton, Dropzone, ErrorBox, Field, FileRow } from "./ui";

/* ---------------- color math ---------------- */
type RGB = [number, number, number];
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

function parseHex(s: string): RGB | null {
  let h = s.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.split("").map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
const toHex = ([r, g, b]: RGB) => "#" + [r, g, b].map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");

function rgbToHsl([r, g, b]: RGB): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}
function hslToRgb(h: number, s: number, l: number): RGB {
  h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}
function luminance([r, g, b]: RGB) {
  const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
const contrastRatio = (a: RGB, b: RGB) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const readable = (c: RGB) => (luminance(c) > 0.4 ? "#171522" : "#ffffff");

/* ---------------- converter ---------------- */
function Converter() {
  const [hex, setHex] = useState("#8b35f0");
  const [hexIn, setHexIn] = useState("#8b35f0");
  const [rgbIn, setRgbIn] = useState("139, 53, 240");
  const [hslIn, setHslIn] = useState("272, 87%, 58%");
  const [err, setErr] = useState("");

  const rgb = parseHex(hex) ?? [139, 53, 240];
  const hsl = rgbToHsl(rgb);

  const apply = (c: RGB) => {
    const h = toHex(c);
    const hs = rgbToHsl(c);
    setHex(h); setHexIn(h); setRgbIn(c.join(", ")); setHslIn(`${hs[0]}, ${hs[1]}%, ${hs[2]}%`); setErr("");
  };

  const onHex = (v: string) => {
    setHexIn(v);
    const c = parseHex(v);
    if (c) { apply(c); setHexIn(v); } else setErr("Enter a valid HEX color such as #8b35f0 or #0af.");
  };
  const onRgb = (v: string) => {
    setRgbIn(v);
    const m = v.match(/-?\d+(\.\d+)?/g);
    if (m && m.length === 3 && m.every((n) => Number(n) >= 0 && Number(n) <= 255)) { const c = m.map(Number) as RGB; const h = toHex(c); const hs = rgbToHsl(c); setHex(h); setHexIn(h); setHslIn(`${hs[0]}, ${hs[1]}%, ${hs[2]}%`); setErr(""); }
    else setErr("RGB needs three numbers between 0 and 255, e.g. 139, 53, 240.");
  };
  const onHsl = (v: string) => {
    setHslIn(v);
    const m = v.match(/-?\d+(\.\d+)?/g);
    if (m && m.length === 3 && Number(m[0]) >= 0 && Number(m[0]) <= 360 && Number(m[1]) >= 0 && Number(m[1]) <= 100 && Number(m[2]) >= 0 && Number(m[2]) <= 100) {
      const c = hslToRgb(Number(m[0]), Number(m[1]), Number(m[2])); const h = toHex(c);
      setHex(h); setHexIn(h); setRgbIn(c.join(", ")); setErr("");
    } else setErr("HSL needs hue 0–360 and saturation/lightness 0–100, e.g. 272, 87%, 58%.");
  };

  const css = { hex: toHex(rgb), rgb: `rgb(${rgb.join(", ")})`, hsl: `hsl(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%)` };

  return (
    <div style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))" }}>
      <div className="stack">
        <div style={{ height: 150, borderRadius: 18, background: css.hex, border: "1px solid var(--border)", display: "grid", placeItems: "center", color: readable(rgb), fontWeight: 800, fontSize: 22, fontFamily: "var(--font-mono)" }}>{css.hex.toUpperCase()}</div>
        <Field label="Pick a color" htmlFor="cc-pick">
          <input id="cc-pick" type="color" value={css.hex} onChange={(e) => apply(parseHex(e.target.value)!)} style={{ width: "100%" }} />
        </Field>
      </div>
      <div className="stack">
        {([["HEX", hexIn, onHex, css.hex], ["RGB", rgbIn, onRgb, css.rgb], ["HSL", hslIn, onHsl, css.hsl]] as const).map(([l, val, fn, out]) => (
          <div key={l}>
            <label className="label" htmlFor={`cc-${l}`}>{l}</label>
            <div className="actions" style={{ flexWrap: "nowrap" }}>
              <input id={`cc-${l}`} className="input mono" value={val} onChange={(e) => fn(e.target.value)} spellCheck={false} />
              <CopyButton text={out} small={false} />
            </div>
            <p className="field-hint">{out}</p>
          </div>
        ))}
        <ErrorBox message={err} />
      </div>
    </div>
  );
}

/* ---------------- contrast ---------------- */
function Contrast() {
  const [fg, setFg] = useState("#171522");
  const [bg, setBg] = useState("#ffffff");
  const f = parseHex(fg), b = parseHex(bg);
  const ratio = f && b ? contrastRatio(f, b) : null;
  const badge = (ok: boolean, label: string) => <span className={`pill ${ok ? "ok" : "bad"}`}>{ok ? "✓" : "✕"} {label}</span>;

  return (
    <div className="stack">
      <div className="row">
        {([["Text color", fg, setFg], ["Background color", bg, setBg]] as const).map(([l, v, set]) => (
          <div key={l}>
            <label className="label" htmlFor={`ct-${l}`}>{l}</label>
            <div className="actions" style={{ flexWrap: "nowrap" }}>
              <input type="color" aria-label={`${l} picker`} value={parseHex(v) ? toHex(parseHex(v)!) : "#000000"} onChange={(e) => set(e.target.value)} />
              <input id={`ct-${l}`} className="input mono" value={v} onChange={(e) => set(e.target.value)} aria-invalid={!parseHex(v)} />
            </div>
            {!parseHex(v) && <p className="field-error">Enter a valid HEX color.</p>}
          </div>
        ))}
      </div>
      <div className="actions"><button type="button" className="btn btn-ghost btn-sm" onClick={() => { setFg(bg); setBg(fg); }}><Icon name="convert" size={14} /> Swap colors</button></div>
      {ratio !== null && f && b && (
        <>
          <div style={{ background: bg, color: fg, borderRadius: 18, padding: 28, border: "1px solid var(--border)" }}>
            <div style={{ fontSize: 28, fontWeight: 800 }}>Large text sample</div>
            <p style={{ fontSize: 16, marginTop: 6, color: fg }}>The quick brown fox jumps over the lazy dog. Normal text sample at 16px.</p>
          </div>
          <div className="stat-grid" aria-live="polite">
            <div className="stat hl"><div className="v">{ratio.toFixed(2)}:1</div><div className="k">Contrast ratio</div></div>
            <div className="stat"><div className="k" style={{ marginBottom: 8 }}>Normal text</div><div className="actions">{badge(ratio >= 4.5, "AA")}{badge(ratio >= 7, "AAA")}</div></div>
            <div className="stat"><div className="k" style={{ marginBottom: 8 }}>Large text</div><div className="actions">{badge(ratio >= 3, "AA")}{badge(ratio >= 4.5, "AAA")}</div></div>
            <div className="stat"><div className="k" style={{ marginBottom: 8 }}>UI components</div><div className="actions">{badge(ratio >= 3, "AA (3:1)")}</div></div>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------------- gradient ---------------- */
function Gradient() {
  const [type, setType] = useState<"linear" | "radial">("linear");
  const [angle, setAngle] = useState(135);
  const [stops, setStops] = useState([{ c: "#8b35f0", p: 0 }, { c: "#f05d79", p: 100 }]);
  const css = useMemo(() => {
    const s = [...stops].sort((a, b) => a.p - b.p).map((x) => `${x.c} ${x.p}%`).join(", ");
    return type === "linear" ? `linear-gradient(${angle}deg, ${s})` : `radial-gradient(circle, ${s})`;
  }, [type, angle, stops]);
  const upd = (i: number, patch: Partial<{ c: string; p: number }>) => setStops((s) => s.map((x, k) => (k === i ? { ...x, ...patch } : x)));

  return (
    <div style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))" }}>
      <div className="stack">
        <div style={{ height: 220, borderRadius: 18, background: css, border: "1px solid var(--border)" }} role="img" aria-label="Gradient preview" />
        <div><div className="label">CSS</div><textarea className="textarea mono" readOnly style={{ minHeight: 80 }} value={`background: ${css};`} onFocus={(e) => e.currentTarget.select()} /></div>
        <div className="actions"><CopyButton text={`background: ${css};`} small={false} label="Copy CSS" /></div>
      </div>
      <div className="stack">
        <div className="seg" role="group" aria-label="Gradient type">
          <button type="button" aria-pressed={type === "linear"} onClick={() => setType("linear")}>Linear</button>
          <button type="button" aria-pressed={type === "radial"} onClick={() => setType("radial")}>Radial</button>
        </div>
        {type === "linear" && <Field label={`Angle: ${angle}°`} htmlFor="g-angle"><input id="g-angle" type="range" min={0} max={360} value={angle} onChange={(e) => setAngle(Number(e.target.value))} /></Field>}
        {stops.map((s, i) => (
          <div key={i} className="actions" style={{ flexWrap: "nowrap", alignItems: "end" }}>
            <input type="color" aria-label={`Color stop ${i + 1}`} value={s.c} onChange={(e) => upd(i, { c: e.target.value })} />
            <div style={{ flex: 1 }}><label className="label" htmlFor={`g-p${i}`}>Position {s.p}%</label><input id={`g-p${i}`} type="range" min={0} max={100} value={s.p} onChange={(e) => upd(i, { p: Number(e.target.value) })} /></div>
            {stops.length > 2 && <button type="button" className="icon-btn" aria-label={`Remove stop ${i + 1}`} onClick={() => setStops((x) => x.filter((_, k) => k !== i))}><Icon name="x" size={16} /></button>}
          </div>
        ))}
        {stops.length < 4 && <div><button type="button" className="btn btn-ghost btn-sm" onClick={() => setStops((s) => [...s, { c: "#14b8a6", p: 50 }])}>+ Add color stop</button></div>}
      </div>
    </div>
  );
}

/* ---------------- palette ---------------- */
function Palette() {
  const toast = useToast();
  const [base, setBase] = useState("#8b35f0");
  const rgb = parseHex(base);
  const sets = useMemo(() => {
    if (!rgb) return null;
    const [h, s, l] = rgbToHsl(rgb);
    const hx = (hh: number, ss = s, ll = l) => toHex(hslToRgb(hh, ss, ll));
    return {
      "Shades & tints": Array.from({ length: 9 }, (_, i) => hx(h, s, 95 - i * 10.5)),
      Complementary: [hx(h), hx(h + 180)],
      Analogous: [hx(h - 30), hx(h), hx(h + 30)],
      Triadic: [hx(h), hx(h + 120), hx(h + 240)],
      "Split-complementary": [hx(h), hx(h + 150), hx(h + 210)],
      Tetradic: [hx(h), hx(h + 90), hx(h + 180), hx(h + 270)],
    } as Record<string, string[]>;
  }, [rgb]);
  const copy = (t: string) => { navigator.clipboard?.writeText(t).then(() => toast(`Copied ${t}`), () => toast("Copy failed", "error")); };

  return (
    <div className="stack">
      <div className="actions" style={{ alignItems: "end" }}>
        <div><label className="label" htmlFor="pal-pick">Base color</label><input id="pal-pick" type="color" value={rgb ? toHex(rgb) : "#000000"} onChange={(e) => setBase(e.target.value)} /></div>
        <div style={{ flex: 1, minWidth: 160 }}><label className="label" htmlFor="pal-hex">HEX</label><input id="pal-hex" className="input mono" value={base} onChange={(e) => setBase(e.target.value)} aria-invalid={!rgb} /></div>
      </div>
      {!rgb && <ErrorBox message="Enter a valid HEX color such as #8b35f0." />}
      {sets && Object.entries(sets).map(([name, colors]) => (
        <section key={name} aria-label={name}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <h3 style={{ fontSize: 15 }}>{name}</h3>
            <CopyButton text={colors.join("\n")} label="Copy all" />
          </div>
          <div style={{ display: "grid", gap: 8, gridTemplateColumns: `repeat(${Math.min(colors.length, 9)}, minmax(0,1fr))` }}>
            {colors.map((c, i) => (
              <button key={`${c}-${i}`} type="button" className="swatch" style={{ background: c, color: readable(parseHex(c)!) }} onClick={() => copy(c)} aria-label={`Copy ${c}`}>
                <span className="hide-mobile">{c}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/* ---------------- image picker ---------------- */
function ImagePicker() {
  const toast = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [dominant, setDominant] = useState<string[]>([]);
  const [url, setUrl] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!file) return;
    const u = URL.createObjectURL(file);
    setUrl(u);
    const img = new Image();
    img.onload = () => {
      const c = canvasRef.current;
      if (!c) return;
      const max = 900;
      const sc = Math.min(1, max / Math.max(img.width, img.height));
      c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
      const ctx = c.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(img, 0, 0, c.width, c.height);
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      const buckets = new Map<string, { n: number; r: number; g: number; b: number }>();
      for (let i = 0; i < data.length; i += 16) {
        if (data[i + 3] < 128) continue;
        const k = `${data[i] >> 5}-${data[i + 1] >> 5}-${data[i + 2] >> 5}`;
        const e = buckets.get(k) ?? { n: 0, r: 0, g: 0, b: 0 };
        e.n++; e.r += data[i]; e.g += data[i + 1]; e.b += data[i + 2];
        buckets.set(k, e);
      }
      setDominant([...buckets.values()].sort((a, b) => b.n - a.n).slice(0, 6).map((e) => toHex([e.r / e.n, e.g / e.n, e.b / e.n])));
    };
    img.onerror = () => toast("Couldn't load that image.", "error");
    img.src = u;
    return () => URL.revokeObjectURL(u);
  }, [file, toast]);

  const pick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const c = e.currentTarget;
    const r = c.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * c.width), y = Math.floor(((e.clientY - r.top) / r.height) * c.height);
    const d = c.getContext("2d", { willReadFrequently: true })!.getImageData(x, y, 1, 1).data;
    const hx = toHex([d[0], d[1], d[2]]);
    setPicked((p) => [hx, ...p.filter((v) => v !== hx)].slice(0, 12));
  };

  if (!file) return <Dropzone accept={["image/*"]} onFiles={(f) => { setFile(f[0]); setPicked([]); }} hint="Click on the image afterwards to pick any pixel" />;
  const list = (title: string, colors: string[]) => colors.length > 0 && (
    <div>
      <h3 style={{ fontSize: 15, marginBottom: 8 }}>{title}</h3>
      <div style={{ display: "grid", gap: 8, gridTemplateColumns: "repeat(auto-fill,minmax(110px,1fr))" }}>
        {colors.map((c) => {
          const rgb = parseHex(c)!;
          return <button key={c} type="button" className="swatch" style={{ background: c, color: readable(rgb), flexDirection: "column", alignItems: "flex-start", justifyContent: "flex-end", gap: 0 }} onClick={() => navigator.clipboard?.writeText(c).then(() => toast(`Copied ${c}`))} aria-label={`Copy ${c}`}><span>{c}</span><span style={{ fontSize: 10.5, opacity: 0.85 }}>rgb({rgb.join(",")})</span></button>;
        })}
      </div>
    </div>
  );
  return (
    <div className="stack">
      <FileRow file={file} onRemove={() => { setFile(null); setUrl(""); setDominant([]); }} />
      <div style={{ overflow: "auto", border: "1px solid var(--border)", borderRadius: 14, background: "var(--surface)", textAlign: "center" }}>
        <canvas ref={canvasRef} onClick={pick} style={{ maxWidth: "100%", cursor: "crosshair", display: "inline-block", verticalAlign: "top" }} aria-label={`Click to pick a color from ${file.name}`} role="img" />
      </div>
      {!url && <p>Loading image…</p>}
      {list("Picked colors (click the image)", picked)}
      {picked.length === 0 && <p className="field-hint">Click anywhere on the image to pick a color.</p>}
      {list("Dominant colors", dominant)}
    </div>
  );
}

/* ---------------- box shadow ---------------- */
function Shadow() {
  const [o, setO] = useState({ x: 0, y: 12, blur: 30, spread: -6, color: "#5b21b6", op: 25, inset: false });
  const rgb = parseHex(o.color) ?? [0, 0, 0];
  const css = `${o.inset ? "inset " : ""}${o.x}px ${o.y}px ${o.blur}px ${o.spread}px rgba(${rgb.join(", ")}, ${(o.op / 100).toFixed(2)})`;
  const sl = (k: "x" | "y" | "blur" | "spread" | "op", label: string, min: number, max: number) => (
    <Field label={`${label}: ${o[k]}${k === "op" ? "%" : "px"}`} htmlFor={`sh-${k}`}>
      <input id={`sh-${k}`} type="range" min={min} max={max} value={o[k]} onChange={(e) => setO({ ...o, [k]: Number(e.target.value) })} />
    </Field>
  );
  return (
    <div style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))" }}>
      <div className="stack">
        <div style={{ background: "var(--surface)", borderRadius: 18, border: "1px solid var(--border)", display: "grid", placeItems: "center", minHeight: 260, padding: 24 }}>
          <div style={{ width: 160, height: 160, borderRadius: 20, background: "var(--bg)", boxShadow: css, border: "1px solid var(--border)" }} role="img" aria-label="Shadow preview" />
        </div>
        <textarea className="textarea mono" readOnly style={{ minHeight: 70 }} value={`box-shadow: ${css};`} aria-label="Generated CSS" onFocus={(e) => e.currentTarget.select()} />
        <div className="actions"><CopyButton text={`box-shadow: ${css};`} small={false} label="Copy CSS" /></div>
      </div>
      <div className="stack">
        {sl("x", "Horizontal offset", -60, 60)}
        {sl("y", "Vertical offset", -60, 60)}
        {sl("blur", "Blur", 0, 100)}
        {sl("spread", "Spread", -50, 50)}
        {sl("op", "Opacity", 0, 100)}
        <div className="actions" style={{ alignItems: "center" }}>
          <label className="label" htmlFor="sh-color" style={{ margin: 0 }}>Color</label>
          <input id="sh-color" type="color" value={o.color} onChange={(e) => setO({ ...o, color: e.target.value })} />
          <label className="check"><input type="checkbox" checked={o.inset} onChange={(e) => setO({ ...o, inset: e.target.checked })} /> Inset</label>
        </div>
      </div>
    </div>
  );
}

export default function ColorTool({ impl }: ToolProps) {
  switch (impl.split(":")[1]) {
    case "converter": return <Converter />;
    case "contrast": return <Contrast />;
    case "gradient": return <Gradient />;
    case "palette": return <Palette />;
    case "image-picker": return <ImagePicker />;
    case "shadow": return <Shadow />;
    default: return <ErrorBox message="Unknown color tool." />;
  }
}
