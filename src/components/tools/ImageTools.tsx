"use client";

import { useEffect, useMemo, useState } from "react";
import type { ToolProps } from "./loader";
import { Icon } from "../Icon";
import { useToast } from "../Toast";
import { CopyButton, Dropzone, ErrorBox, Field, FileRow, Progress, baseName, canvasToBlob, downloadBlob, downloadText, formatBytes, useJob, useThumbs } from "./ui";

type Fmt = "jpeg" | "png" | "webp";
const MIME: Record<Fmt, string> = { jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };
const EXT: Record<Fmt, string> = { jpeg: "jpg", png: "png", webp: "webp" };

const sameFormat = (f: File): Fmt => (f.type === "image/jpeg" ? "jpeg" : f.type === "image/webp" ? "webp" : "png");

interface Out { name: string; blob: Blob; url: string; srcSize: number; w: number; h: number }

async function decode(file: File) {
  try {
    return await createImageBitmap(file);
  } catch {
    throw new Error(`“${file.name}” couldn't be decoded as an image.`);
  }
}

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("Canvas isn't available in this browser.");
  return { c, ctx };
}

type PixelFilter = "grayscale" | "sepia" | "invert" | "brightness" | "contrast" | "saturate" | "blur";

const FILTERS: Record<PixelFilter, { label: string; min: number; max: number; def: number; unit: string }> = {
  grayscale: { label: "Grayscale", min: 0, max: 100, def: 100, unit: "%" },
  sepia: { label: "Sepia", min: 0, max: 100, def: 100, unit: "%" },
  invert: { label: "Invert colors", min: 0, max: 100, def: 100, unit: "%" },
  brightness: { label: "Brightness", min: 20, max: 200, def: 120, unit: "%" },
  contrast: { label: "Contrast", min: 20, max: 200, def: 130, unit: "%" },
  saturate: { label: "Saturation", min: 0, max: 300, def: 150, unit: "%" },
  blur: { label: "Blur", min: 0, max: 20, def: 4, unit: "px" },
};

function cssFilter(kind: PixelFilter, v: number) {
  return kind === "blur" ? `blur(${v}px)` : `${kind}(${v}%)`;
}

function applyPixels(ctx: CanvasRenderingContext2D, w: number, h: number, kind: Exclude<PixelFilter, "blur">, v: number) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const a = v / 100;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    let nr = r, ng = g, nb = b;
    if (kind === "grayscale") { nr = r + (lum - r) * a; ng = g + (lum - g) * a; nb = b + (lum - b) * a; }
    else if (kind === "sepia") {
      const sr = 0.393 * r + 0.769 * g + 0.189 * b, sg = 0.349 * r + 0.686 * g + 0.168 * b, sb = 0.272 * r + 0.534 * g + 0.131 * b;
      nr = r + (sr - r) * a; ng = g + (sg - g) * a; nb = b + (sb - b) * a;
    } else if (kind === "invert") { nr = r + (255 - 2 * r) * a; ng = g + (255 - 2 * g) * a; nb = b + (255 - 2 * b) * a; }
    else if (kind === "brightness") { nr = r * a; ng = g * a; nb = b * a; }
    else if (kind === "contrast") { nr = (r - 128) * a + 128; ng = (g - 128) * a + 128; nb = (b - 128) * a + 128; }
    else if (kind === "saturate") { nr = lum + (r - lum) * a; ng = lum + (g - lum) * a; nb = lum + (b - lum) * a; }
    d[i] = nr; d[i + 1] = ng; d[i + 2] = nb; // Uint8ClampedArray clamps
  }
  ctx.putImageData(img, 0, 0);
}

async function zip(outs: Out[]) {
  const JSZip = (await import("jszip")).default;
  const z = new JSZip();
  const used = new Set<string>();
  outs.forEach((o) => {
    let n = o.name;
    for (let i = 2; used.has(n); i++) n = o.name.replace(/(\.[^.]+)$/, `-${i}$1`);
    used.add(n);
    z.file(n, o.blob);
  });
  return z.generateAsync({ type: "blob" });
}

/* ---------------- batch tool ---------------- */
function BatchImage({ impl }: ToolProps) {
  const toast = useToast();
  const job = useJob();
  const kind = impl.startsWith("img-convert") ? "convert" : impl.replace("img-", "");
  const target = (impl.split(":")[1] as Fmt | undefined) ?? "jpeg";

  const [files, setFiles] = useState<File[]>([]);
  const [outs, setOuts] = useState<Out[]>([]);
  const thumbs = useThumbs(files);
  useEffect(() => () => outs.forEach((o) => URL.revokeObjectURL(o.url)), [outs]);

  // options
  const [quality, setQuality] = useState(kind === "compress" ? 75 : 90);
  const [cFormat, setCFormat] = useState<"auto" | "jpeg" | "webp">("auto");
  const [maxW, setMaxW] = useState(0);
  const [rMode, setRMode] = useState<"px" | "pct">("px");
  const [rW, setRW] = useState(0);
  const [rH, setRH] = useState(0);
  const [rPct, setRPct] = useState(50);
  const [lock, setLock] = useState(true);
  const [angle, setAngle] = useState(90);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [filter, setFilter] = useState<PixelFilter>("grayscale");
  const [amount, setAmount] = useState(FILTERS.grayscale.def);

  const validation = useMemo(() => {
    if (kind === "resize") {
      if (rMode === "pct" && !(rPct >= 1 && rPct <= 500)) return "Percentage must be between 1 and 500.";
      if (rMode === "px") {
        if (!rW && !rH) return "Enter a width, a height or both.";
        if ((rW && (rW < 1 || rW > 12000)) || (rH && (rH < 1 || rH > 12000))) return "Dimensions must be between 1 and 12,000 pixels.";
        if (!lock && (!rW || !rH)) return "Enter both width and height, or lock the aspect ratio.";
      }
    }
    if (kind === "compress" && maxW && (maxW < 16 || maxW > 12000)) return "Max width must be between 16 and 12,000 pixels (or 0 for none).";
    return "";
  }, [kind, rMode, rPct, rW, rH, lock, maxW]);

  const process = (file: File, p: () => void) => async (): Promise<Out> => {
    const bmp = await decode(file);
    let w = bmp.width, h = bmp.height;
    let fmt: Fmt = sameFormat(file);
    let q = quality / 100;
    let suffix = "edited";

    if (kind === "compress") {
      fmt = cFormat === "auto" ? (fmt === "png" ? "webp" : fmt) : cFormat;
      if (maxW && w > maxW) { h = (h * maxW) / w; w = maxW; }
      suffix = "compressed";
    } else if (kind === "resize") {
      if (rMode === "pct") { w = (w * rPct) / 100; h = (h * rPct) / 100; }
      else if (lock) {
        if (rW) { h = (h * rW) / w; w = rW; } else { w = (w * rH) / h; h = rH; }
      } else { w = rW; h = rH; }
      suffix = `${Math.round(w)}x${Math.round(h)}`;
    } else if (kind === "convert") {
      fmt = target;
      suffix = "converted";
    } else if (kind === "rotate") {
      q = 0.92;
      if (angle % 180 !== 0) [w, h] = [h, w];
      suffix = "rotated";
    } else if (kind === "filter") {
      q = 0.92;
      suffix = filter;
    }

    const { c, ctx } = makeCanvas(w, h);
    if (fmt === "jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); }
    ctx.imageSmoothingQuality = "high";

    if (kind === "rotate") {
      ctx.translate(c.width / 2, c.height / 2);
      ctx.rotate((angle * Math.PI) / 180);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      ctx.drawImage(bmp, -bmp.width / 2, -bmp.height / 2);
    } else if (kind === "filter" && filter === "blur") {
      ctx.filter = `blur(${amount}px)`;
      ctx.drawImage(bmp, 0, 0, c.width, c.height);
    } else {
      ctx.drawImage(bmp, 0, 0, c.width, c.height);
      if (kind === "filter") applyPixels(ctx, c.width, c.height, filter as Exclude<PixelFilter, "blur">, amount);
    }
    bmp.close();
    const blob = await canvasToBlob(c, MIME[fmt], fmt === "png" ? undefined : q);
    const out = { name: `${baseName(file.name)}-${suffix}.${EXT[fmt]}`, blob, url: URL.createObjectURL(blob), srcSize: file.size, w: c.width, h: c.height };
    c.width = c.height = 0;
    p();
    return out;
  };

  const run = () =>
    job.run(async (setP) => {
      const results: Out[] = [];
      for (let i = 0; i < files.length; i++) {
        results.push(await process(files[i], () => setP(((i + 1) / files.length) * 100))());
      }
      setOuts(results);
      toast(`${results.length} image${results.length > 1 ? "s" : ""} processed`);
    });

  const reset = () => { setOuts([]); setFiles([]); };

  if (outs.length) {
    const total = outs.reduce((s, o) => s + o.blob.size, 0);
    const srcTotal = outs.reduce((s, o) => s + o.srcSize, 0);
    return (
      <div className="result-box enter" role="status">
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ color: "var(--heading)", fontWeight: 700 }}>{outs.length} image{outs.length > 1 ? "s" : ""} ready</div>
            <div style={{ fontSize: 13.5 }}>
              {formatBytes(srcTotal)} → <strong>{formatBytes(total)}</strong>
              {kind === "compress" && (total < srcTotal ? ` (${Math.round((1 - total / srcTotal) * 100)}% smaller)` : " (not smaller – the originals were already well optimized)")}
            </div>
          </div>
          <div className="actions">
            {outs.length > 1 ? (
              <button type="button" className="btn btn-primary" onClick={async () => { downloadBlob(await zip(outs), "images.zip"); toast("ZIP download started"); }}>
                <Icon name="download" size={17} /> Download all (ZIP)
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => { downloadBlob(outs[0].blob, outs[0].name); toast("Download started"); }}>
                <Icon name="download" size={17} /> Download
              </button>
            )}
            <button type="button" className="btn btn-ghost" onClick={reset}><Icon name="refresh" size={16} /> Start over</button>
          </div>
        </div>
        <div className="stack" style={{ gap: 8, marginTop: 14 }}>
          {outs.map((o) => (
            <div key={o.name} className="file-row">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={o.url} alt={`Preview of ${o.name}`} className="thumb" style={{ width: 56, height: 56 }} />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="name">{o.name}</div>
                <div className="meta">{o.w}×{o.h}px · {formatBytes(o.srcSize)} → {formatBytes(o.blob.size)}</div>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => downloadBlob(o.blob, o.name)} aria-label={`Download ${o.name}`}><Icon name="download" size={14} /></button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const label = { compress: "Compress", resize: "Resize", convert: `Convert to ${EXT[target].toUpperCase()}`, rotate: "Apply", filter: "Apply filter" }[kind] ?? "Process";
  const lossy = kind === "compress" || (kind === "convert" && target !== "png");

  return (
    <div className="stack">
      <Dropzone accept={["image/*"]} multiple onFiles={(f) => setFiles((s) => [...s, ...f])} title={files.length ? "Add more images" : undefined} compact={files.length > 0} hint="JPG, PNG, WebP, GIF, BMP · processed in your browser" />

      {files.length > 0 && (
        <>
          <div className="stack" style={{ gap: 8 }}>
            {files.map((f, i) => (
              <div key={`${f.name}-${i}`} style={kind === "filter" && i === 0 ? { ["--pf" as string]: cssFilter(filter, amount) } : undefined}>
                <FileRow file={f} thumb={thumbs[i]} onRemove={() => setFiles((s) => s.filter((_, k) => k !== i))} />
              </div>
            ))}
          </div>

          {kind === "filter" && thumbs[0] && (
            <div>
              <div className="label">Live preview (first image)</div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thumbs[0]} alt="Filter preview" style={{ maxHeight: 260, borderRadius: 12, border: "1px solid var(--border)", filter: cssFilter(filter, amount) }} />
            </div>
          )}

          <div className="row">
            {lossy && (
              <Field label={`Quality: ${quality}%`} htmlFor="quality">
                <input id="quality" type="range" min={10} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
              </Field>
            )}
            {kind === "compress" && (
              <>
                <Field label="Output format" htmlFor="cformat">
                  <select id="cformat" className="select" value={cFormat} onChange={(e) => setCFormat(e.target.value as typeof cFormat)}>
                    <option value="auto">Same as original (PNG → WebP)</option><option value="jpeg">JPG</option><option value="webp">WebP</option>
                  </select>
                </Field>
                <Field label="Max width (px, 0 = keep)" htmlFor="maxw">
                  <input id="maxw" type="number" min={0} className="input" value={maxW} onChange={(e) => setMaxW(Number(e.target.value))} />
                </Field>
              </>
            )}
            {kind === "resize" && (
              <>
                <Field label="Resize by" htmlFor="rmode">
                  <select id="rmode" className="select" value={rMode} onChange={(e) => setRMode(e.target.value as typeof rMode)}>
                    <option value="px">Pixels</option><option value="pct">Percentage</option>
                  </select>
                </Field>
                {rMode === "pct" ? (
                  <Field label="Scale (%)" htmlFor="rpct">
                    <input id="rpct" type="number" className="input" min={1} max={500} value={rPct} onChange={(e) => setRPct(Number(e.target.value))} />
                  </Field>
                ) : (
                  <>
                    <Field label="Width (px)" htmlFor="rw"><input id="rw" type="number" min={1} className="input" value={rW || ""} onChange={(e) => setRW(Number(e.target.value))} placeholder="auto" /></Field>
                    <Field label="Height (px)" htmlFor="rh"><input id="rh" type="number" min={1} className="input" value={rH || ""} onChange={(e) => setRH(Number(e.target.value))} placeholder="auto" disabled={lock && !!rW} /></Field>
                  </>
                )}
              </>
            )}
            {kind === "rotate" && (
              <Field label="Rotate" htmlFor="angle">
                <select id="angle" className="select" value={angle} onChange={(e) => setAngle(Number(e.target.value))}>
                  <option value={0}>No rotation</option><option value={90}>90° clockwise</option><option value={180}>180°</option><option value={270}>90° counter-clockwise</option>
                </select>
              </Field>
            )}
            {kind === "filter" && (
              <>
                <Field label="Filter" htmlFor="filter">
                  <select id="filter" className="select" value={filter} onChange={(e) => { const f = e.target.value as PixelFilter; setFilter(f); setAmount(FILTERS[f].def); }}>
                    {Object.entries(FILTERS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </Field>
                <Field label={`Amount: ${amount}${FILTERS[filter].unit}`} htmlFor="amount">
                  <input id="amount" type="range" min={FILTERS[filter].min} max={FILTERS[filter].max} value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
                </Field>
              </>
            )}
          </div>

          {kind === "resize" && rMode === "px" && <label className="check"><input type="checkbox" checked={lock} onChange={(e) => setLock(e.target.checked)} /> Keep aspect ratio</label>}
          {kind === "rotate" && (
            <div className="actions">
              <label className="check"><input type="checkbox" checked={flipH} onChange={(e) => setFlipH(e.target.checked)} /> Flip horizontally</label>
              <label className="check"><input type="checkbox" checked={flipV} onChange={(e) => setFlipV(e.target.checked)} /> Flip vertically</label>
            </div>
          )}
          {kind === "convert" && target === "jpeg" && <p className="field-hint">Transparent areas will be filled with white because JPG has no transparency.</p>}
        </>
      )}

      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={run} disabled={!files.length || job.busy || !!validation || (kind === "rotate" && angle === 0 && !flipH && !flipV)}>
          {job.busy ? <><span className="spinner" /> Working…</> : `${label} ${files.length > 1 ? `${files.length} images` : files.length ? "image" : ""}`}
        </button>
        {files.length > 0 && <button type="button" className="btn btn-ghost" onClick={() => setFiles([])} disabled={job.busy}>Clear</button>}
      </div>
      {files.length > 0 && validation && <p className="field-error" role="alert">{validation}</p>}
      {job.busy && <Progress value={job.progress} />}
      <ErrorBox message={job.error} />
    </div>
  );
}

/* ---------------- Base64 ---------------- */
function ToBase64() {
  const toast = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [dataUrl, setDataUrl] = useState("");
  const [raw, setRaw] = useState(false);
  const [err, setErr] = useState("");

  const pick = (fs: File[]) => {
    const f = fs[0];
    const r = new FileReader();
    r.onload = () => { setFile(f); setDataUrl(String(r.result)); setErr(""); };
    r.onerror = () => setErr("Couldn't read that file.");
    r.readAsDataURL(f);
  };
  const out = raw ? dataUrl.split(",")[1] ?? "" : dataUrl;

  if (!file) return <div className="stack"><Dropzone accept={["image/*"]} onFiles={pick} hint="Any image your browser can display" /><ErrorBox message={err} /></div>;
  return (
    <div className="stack enter">
      <FileRow file={file} thumb={dataUrl} meta={`Base64 length ${formatBytes(out.length)}`} onRemove={() => { setFile(null); setDataUrl(""); }} />
      <label className="check"><input type="checkbox" checked={raw} onChange={(e) => setRaw(e.target.checked)} /> Raw Base64 only (without the data: prefix)</label>
      <textarea className="textarea mono" readOnly value={out} aria-label="Base64 output" onFocus={(e) => e.currentTarget.select()} />
      <div className="actions">
        <CopyButton text={out} label="Copy" small={false} />
        <button type="button" className="btn btn-ghost" onClick={() => { downloadText(out, `${baseName(file.name)}-base64.txt`); toast("Download started"); }}><Icon name="download" size={16} /> Download .txt</button>
        <button type="button" className="btn btn-ghost" onClick={() => { setFile(null); setDataUrl(""); }}><Icon name="refresh" size={16} /> Reset</button>
      </div>
    </div>
  );
}

export default function ImageTool({ impl }: ToolProps) {
  if (impl === "img-base64") return <ToBase64 />;
  return <BatchImage impl={impl} />;
}
