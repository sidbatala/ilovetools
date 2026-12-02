"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { ToolProps } from "./loader";
import { Icon } from "../Icon";
import { useToast } from "../Toast";
import {
  CopyButton, Dropzone, ErrorBox, Field, FileRow, Progress, ResultCard, baseName, canvasToBlob, downloadBlob,
  downloadText, formatBytes, parseRanges, pdfBlob, useJob, useThumbs,
} from "./ui";

/* ---------------- shared helpers ---------------- */
interface Res { blob: Blob; name: string; note?: ReactNode }
const PDF_ACCEPT = [".pdf", "application/pdf"];
const BAD_PDF = "couldn't be read. It may be damaged or password-protected.";

async function loadLib(file: File) {
  const { PDFDocument } = await import("pdf-lib");
  try {
    return await PDFDocument.load(await file.arrayBuffer());
  } catch {
    throw new Error(`“${file.name}” ${BAD_PDF}`);
  }
}

async function openJs(file: File) {
  // PDF.js 4 relies on Promise.withResolvers, which older browsers lack
  const P = Promise as unknown as { withResolvers?: () => unknown };
  if (typeof P.withResolvers !== "function") {
    P.withResolvers = function <T>() {
      let resolve!: (v: T | PromiseLike<T>) => void;
      let reject!: (r?: unknown) => void;
      const promise = new Promise<T>((res, rej) => { resolve = res; reject = rej; });
      return { promise, resolve, reject };
    };
  }
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  try {
    return await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  } catch {
    throw new Error(`“${file.name}” ${BAD_PDF}`);
  }
}

async function renderPage(doc: Awaited<ReturnType<typeof openJs>>, n: number, scale: number) {
  const page = await doc.getPage(n);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas isn't available in this browser.");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport }).promise;
  const base = page.getViewport({ scale: 1 });
  return { canvas, width: base.width, height: base.height };
}

function useSinglePdf(engine: "lib" | "js" = "lib") {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const pick = async (files: File[]) => {
    const f = files[0];
    setLoading(true);
    setError("");
    try {
      if (engine === "lib") {
        setPages((await loadLib(f)).getPageCount());
      } else {
        const d = await openJs(f);
        setPages(d.numPages);
        d.destroy();
      }
      setFile(f);
    } catch (e) {
      setFile(null);
      setError(e instanceof Error ? e.message : "Couldn't read this file.");
    } finally {
      setLoading(false);
    }
  };
  const clear = () => { setFile(null); setPages(0); setError(""); };
  return { file, pages, loading, error, pick, clear };
}
type SinglePdf = ReturnType<typeof useSinglePdf>;

function PickPdf({ pdf }: { pdf: SinglePdf }) {
  if (pdf.file) return <FileRow file={pdf.file} meta={`${pdf.pages} page${pdf.pages === 1 ? "" : "s"}`} onRemove={pdf.clear} />;
  return (
    <div className="stack">
      <Dropzone accept={PDF_ACCEPT} onFiles={pdf.pick} disabled={pdf.loading} hint="PDF files only · processed in your browser" />
      {pdf.loading && <p role="status" style={{ display: "flex", gap: 8, alignItems: "center" }}><span className="spinner" /> Reading PDF…</p>}
      <ErrorBox message={pdf.error} />
    </div>
  );
}

function RunBar({ onRun, label, busy, progress, error, disabled }: { onRun: () => void; label: string; busy: boolean; progress: number; error: string; disabled?: boolean }) {
  return (
    <div className="stack">
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={onRun} disabled={busy || disabled}>
          {busy ? <><span className="spinner" /> Working…</> : label}
        </button>
      </div>
      {busy && <Progress value={progress} />}
      <ErrorBox message={error} />
    </div>
  );
}

async function zipFiles(files: { name: string; data: Blob }[]) {
  const JSZip = (await import("jszip")).default;
  const zip = new JSZip();
  files.forEach((f) => zip.file(f.name, f.data));
  return zip.generateAsync({ type: "blob" });
}

/* ---------------- Merge ---------------- */
function Merge() {
  const [files, setFiles] = useState<File[]>([]);
  const [res, setRes] = useState<Res | null>(null);
  const job = useJob();
  const move = (i: number, d: number) =>
    setFiles((s) => {
      const j = i + d;
      if (j < 0 || j >= s.length) return s;
      const n = [...s];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  const merge = () =>
    job.run(async (p) => {
      const { PDFDocument } = await import("pdf-lib");
      const out = await PDFDocument.create();
      for (let i = 0; i < files.length; i++) {
        const src = await loadLib(files[i]);
        const pgs = await out.copyPages(src, src.getPageIndices());
        pgs.forEach((pg) => out.addPage(pg));
        p(((i + 1) / files.length) * 95);
      }
      const bytes = await out.save();
      setRes({ blob: pdfBlob(bytes), name: "merged.pdf", note: `${files.length} files merged into ${out.getPageCount()} pages.` });
    });

  if (res) return <ResultCard {...res} preview="pdf" onReset={() => { setRes(null); setFiles([]); }} />;
  return (
    <div className="stack">
      <Dropzone accept={PDF_ACCEPT} multiple onFiles={(f) => setFiles((s) => [...s, ...f])} title={files.length ? "Add more PDF files" : undefined} compact={files.length > 0} hint="Add two or more PDF files" />
      {files.length > 0 && (
        <div className="stack" style={{ gap: 8 }} aria-label="Files to merge">
          {files.map((f, i) => (
            <FileRow key={`${f.name}-${i}`} file={f} meta={`#${i + 1}`} onRemove={() => setFiles((s) => s.filter((_, k) => k !== i))} onUp={i > 0 ? () => move(i, -1) : undefined} onDown={i < files.length - 1 ? () => move(i, 1) : undefined} />
          ))}
        </div>
      )}
      <RunBar onRun={merge} label={`Merge ${files.length || ""} PDF${files.length === 1 ? "" : "s"}`.replace("  ", " ")} busy={job.busy} progress={job.progress} error={job.error} disabled={files.length < 2} />
      {files.length === 1 && <p className="field-hint">Add at least one more PDF to merge.</p>}
      {files.length > 0 && <div><button type="button" className="btn btn-ghost btn-sm" onClick={() => setFiles([])}>Clear all</button></div>}
    </div>
  );
}

/* ---------------- Split ---------------- */
function Split() {
  const pdf = useSinglePdf();
  const job = useJob();
  const [mode, setMode] = useState<"every" | "ranges">("every");
  const [ranges, setRanges] = useState("");
  const [res, setRes] = useState<Res | null>(null);

  const run = () =>
    job.run(async (p) => {
      const file = pdf.file!;
      const { PDFDocument } = await import("pdf-lib");
      const src = await loadLib(file);
      let groups: number[][];
      if (mode === "every") groups = src.getPageIndices().map((i) => [i + 1]);
      else {
        if (!ranges.trim()) throw new Error("Enter at least one page range, for example 1-3, 5.");
        groups = ranges.split(",").map((g) => parseRanges(g, pdf.pages)).filter((g) => g.length);
      }
      if (!groups.length) throw new Error("No pages selected.");
      const outputs: { name: string; data: Blob }[] = [];
      for (let g = 0; g < groups.length; g++) {
        const doc = await PDFDocument.create();
        const copied = await doc.copyPages(src, groups[g].map((n) => n - 1));
        copied.forEach((c) => doc.addPage(c));
        const label = groups[g].length === 1 ? `page-${groups[g][0]}` : `pages-${groups[g][0]}-${groups[g][groups[g].length - 1]}`;
        outputs.push({ name: `${baseName(file.name)}-${label}.pdf`, data: pdfBlob(await doc.save()) });
        p(((g + 1) / groups.length) * 90);
      }
      if (outputs.length === 1) setRes({ blob: outputs[0].data, name: outputs[0].name });
      else setRes({ blob: await zipFiles(outputs), name: `${baseName(file.name)}-split.zip`, note: `${outputs.length} PDF files in a ZIP archive.` });
    });

  if (res) return <ResultCard {...res} preview={res.name.endsWith(".pdf") ? "pdf" : undefined} onReset={() => { setRes(null); pdf.clear(); }} />;
  return (
    <div className="stack">
      <PickPdf pdf={pdf} />
      {pdf.file && (
        <>
          <div className="seg" role="group" aria-label="Split mode">
            <button type="button" aria-pressed={mode === "every"} onClick={() => setMode("every")}>Every page</button>
            <button type="button" aria-pressed={mode === "ranges"} onClick={() => setMode("ranges")}>Custom ranges</button>
          </div>
          {mode === "ranges" && (
            <Field label="Page ranges" htmlFor="ranges" hint={`Each comma-separated part becomes its own file. Document has ${pdf.pages} pages.`}>
              <input id="ranges" className="input" value={ranges} onChange={(e) => setRanges(e.target.value)} placeholder="e.g. 1-3, 5, 7-9" />
            </Field>
          )}
          <RunBar onRun={run} label="Split PDF" busy={job.busy} progress={job.progress} error={job.error} />
        </>
      )}
    </div>
  );
}

/* ---------------- Extract / remove pages ---------------- */
function Extract() {
  const pdf = useSinglePdf();
  const job = useJob();
  const [mode, setMode] = useState<"keep" | "remove">("keep");
  const [input, setInput] = useState("");
  const [res, setRes] = useState<Res | null>(null);

  const run = () =>
    job.run(async () => {
      const file = pdf.file!;
      if (!input.trim()) throw new Error("Enter the pages, for example 1-3, 7.");
      const picked = parseRanges(input, pdf.pages);
      const keep = mode === "keep" ? picked : Array.from({ length: pdf.pages }, (_, i) => i + 1).filter((n) => !picked.includes(n));
      if (!keep.length) throw new Error("This would remove every page. A PDF needs at least one page.");
      const { PDFDocument } = await import("pdf-lib");
      const src = await loadLib(file);
      const out = await PDFDocument.create();
      (await out.copyPages(src, keep.map((n) => n - 1))).forEach((pg) => out.addPage(pg));
      setRes({ blob: pdfBlob(await out.save()), name: `${baseName(file.name)}-edited.pdf`, note: `New PDF has ${keep.length} of ${pdf.pages} pages.` });
    });

  if (res) return <ResultCard {...res} preview="pdf" onReset={() => { setRes(null); pdf.clear(); }} />;
  return (
    <div className="stack">
      <PickPdf pdf={pdf} />
      {pdf.file && (
        <>
          <div className="seg" role="group" aria-label="Page selection mode">
            <button type="button" aria-pressed={mode === "keep"} onClick={() => setMode("keep")}>Keep these pages</button>
            <button type="button" aria-pressed={mode === "remove"} onClick={() => setMode("remove")}>Remove these pages</button>
          </div>
          <Field label="Pages" htmlFor="pages" hint={`Document has ${pdf.pages} pages. Use ranges like 1-3, 7.`}>
            <input id="pages" className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="e.g. 1-3, 7" />
          </Field>
          <RunBar onRun={run} label="Create PDF" busy={job.busy} progress={job.progress} error={job.error} />
        </>
      )}
    </div>
  );
}

/* ---------------- Rotate ---------------- */
function Rotate() {
  const pdf = useSinglePdf();
  const job = useJob();
  const [angle, setAngle] = useState(90);
  const [input, setInput] = useState("");
  const [res, setRes] = useState<Res | null>(null);

  const run = () =>
    job.run(async () => {
      const file = pdf.file!;
      const { degrees } = await import("pdf-lib");
      const doc = await loadLib(file);
      const targets = input.trim() ? parseRanges(input, pdf.pages) : doc.getPageIndices().map((i) => i + 1);
      for (const n of targets) {
        const page = doc.getPage(n - 1);
        page.setRotation(degrees((page.getRotation().angle + angle) % 360));
      }
      setRes({ blob: pdfBlob(await doc.save()), name: `${baseName(file.name)}-rotated.pdf`, note: `Rotated ${targets.length} page${targets.length === 1 ? "" : "s"} by ${angle}° clockwise.` });
    });

  if (res) return <ResultCard {...res} preview="pdf" onReset={() => { setRes(null); pdf.clear(); }} />;
  return (
    <div className="stack">
      <PickPdf pdf={pdf} />
      {pdf.file && (
        <>
          <div className="row">
            <Field label="Rotation (clockwise)" htmlFor="angle">
              <select id="angle" className="select" value={angle} onChange={(e) => setAngle(Number(e.target.value))}>
                <option value={90}>90°</option><option value={180}>180°</option><option value={270}>270° (90° counter-clockwise)</option>
              </select>
            </Field>
            <Field label="Pages (optional)" htmlFor="rpages" hint="Leave blank to rotate all pages.">
              <input id="rpages" className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="e.g. 2, 4-6" />
            </Field>
          </div>
          <RunBar onRun={run} label="Rotate PDF" busy={job.busy} progress={job.progress} error={job.error} />
        </>
      )}
    </div>
  );
}

/* ---------------- Page numbers ---------------- */
function PageNumbers() {
  const pdf = useSinglePdf();
  const job = useJob();
  const [pos, setPos] = useState("bottom-center");
  const [start, setStart] = useState(1);
  const [size, setSize] = useState(11);
  const [fmt, setFmt] = useState<"n" | "of">("n");
  const [res, setRes] = useState<Res | null>(null);

  const run = () =>
    job.run(async (p) => {
      const file = pdf.file!;
      if (!Number.isFinite(start) || start < 0) throw new Error("Start number must be 0 or higher.");
      if (!(size >= 6 && size <= 48)) throw new Error("Font size must be between 6 and 48.");
      const { StandardFonts, rgb } = await import("pdf-lib");
      const doc = await loadLib(file);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const pages = doc.getPages();
      pages.forEach((page, i) => {
        const num = start + i;
        const text = fmt === "of" ? `Page ${num} of ${start + pages.length - 1}` : String(num);
        const w = font.widthOfTextAtSize(text, size);
        const { width, height } = page.getSize();
        const m = 28;
        const x = pos.endsWith("left") ? m : pos.endsWith("right") ? width - w - m : (width - w) / 2;
        const y = pos.startsWith("top") ? height - m - size * 0.8 : m;
        page.drawText(text, { x, y, size, font, color: rgb(0.2, 0.2, 0.25) });
        p(((i + 1) / pages.length) * 90);
      });
      setRes({ blob: pdfBlob(await doc.save()), name: `${baseName(file.name)}-numbered.pdf`, note: `Numbers added to ${pages.length} pages.` });
    });

  if (res) return <ResultCard {...res} preview="pdf" onReset={() => { setRes(null); pdf.clear(); }} />;
  return (
    <div className="stack">
      <PickPdf pdf={pdf} />
      {pdf.file && (
        <>
          <div className="row">
            <Field label="Position" htmlFor="pos">
              <select id="pos" className="select" value={pos} onChange={(e) => setPos(e.target.value)}>
                {["bottom-center", "bottom-right", "bottom-left", "top-center", "top-right", "top-left"].map((o) => <option key={o} value={o}>{o.replace("-", " ").replace(/^./, (c) => c.toUpperCase())}</option>)}
              </select>
            </Field>
            <Field label="Start at" htmlFor="start" error={start < 0 ? "Must be 0 or higher" : undefined}>
              <input id="start" type="number" min={0} className="input" value={start} onChange={(e) => setStart(Number(e.target.value))} />
            </Field>
            <Field label="Font size (pt)" htmlFor="fsize" error={!(size >= 6 && size <= 48) ? "Use 6–48" : undefined}>
              <input id="fsize" type="number" min={6} max={48} className="input" value={size} onChange={(e) => setSize(Number(e.target.value))} />
            </Field>
            <Field label="Format" htmlFor="fmt">
              <select id="fmt" className="select" value={fmt} onChange={(e) => setFmt(e.target.value as "n" | "of")}>
                <option value="n">1, 2, 3…</option><option value="of">Page 1 of N</option>
              </select>
            </Field>
          </div>
          <RunBar onRun={run} label="Add page numbers" busy={job.busy} progress={job.progress} error={job.error} />
        </>
      )}
    </div>
  );
}

/* ---------------- Compress (rasterize) ---------------- */
const LEVELS = {
  strong: { label: "Strong (smallest file)", scale: 1, q: 0.5 },
  balanced: { label: "Balanced (recommended)", scale: 1.4, q: 0.65 },
  light: { label: "Light (best quality)", scale: 2, q: 0.8 },
} as const;

function Compress() {
  const pdf = useSinglePdf("js");
  const job = useJob();
  const [level, setLevel] = useState<keyof typeof LEVELS>("balanced");
  const [res, setRes] = useState<Res | null>(null);

  const run = () =>
    job.run(async (p) => {
      const file = pdf.file!;
      const { PDFDocument } = await import("pdf-lib");
      const doc = await openJs(file);
      const out = await PDFDocument.create();
      const cfg = LEVELS[level];
      try {
        for (let n = 1; n <= doc.numPages; n++) {
          const { canvas, width, height } = await renderPage(doc, n, cfg.scale);
          const jpg = await canvasToBlob(canvas, "image/jpeg", cfg.q);
          canvas.width = canvas.height = 0;
          const img = await out.embedJpg(await jpg.arrayBuffer());
          const page = out.addPage([width, height]);
          page.drawImage(img, { x: 0, y: 0, width, height });
          p((n / doc.numPages) * 95);
        }
      } finally {
        doc.destroy();
      }
      const blob = pdfBlob(await out.save());
      const saved = 1 - blob.size / file.size;
      setRes({
        blob,
        name: `${baseName(file.name)}-compressed.pdf`,
        note: saved > 0 ? (
          <><strong>{formatBytes(file.size)} → {formatBytes(blob.size)}</strong> ({Math.round(saved * 100)}% smaller). Pages are now images, so text can no longer be selected.</>
        ) : (
          <><strong>{formatBytes(file.size)} → {formatBytes(blob.size)}</strong>. The result is not smaller than the original, so you may prefer to keep the original file. Try “Strong” for a smaller output.</>
        ),
      });
    });

  if (res) return <ResultCard {...res} preview="pdf" onReset={() => { setRes(null); pdf.clear(); }} />;
  return (
    <div className="stack">
      <PickPdf pdf={pdf} />
      {pdf.file && (
        <>
          <Field label="Compression level" htmlFor="level" hint="Pages are re-rendered as JPEG images, which works best for scanned or image-heavy PDFs. Text will no longer be selectable.">
            <select id="level" className="select" value={level} onChange={(e) => setLevel(e.target.value as keyof typeof LEVELS)}>
              {Object.entries(LEVELS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </Field>
          <RunBar onRun={run} label="Compress PDF" busy={job.busy} progress={job.progress} error={job.error} />
        </>
      )}
    </div>
  );
}

/* ---------------- PDF → JPG ---------------- */
interface Img { name: string; blob: Blob; url: string }

function PdfToJpg() {
  const pdf = useSinglePdf("js");
  const job = useJob();
  const toast = useToast();
  const [dpi, setDpi] = useState(150);
  const [pagesInput, setPagesInput] = useState("");
  const [imgs, setImgs] = useState<Img[]>([]);
  useEffect(() => () => imgs.forEach((i) => URL.revokeObjectURL(i.url)), [imgs]);

  const run = () =>
    job.run(async (p) => {
      const file = pdf.file!;
      const targets = pagesInput.trim() ? parseRanges(pagesInput, pdf.pages) : Array.from({ length: pdf.pages }, (_, i) => i + 1);
      const doc = await openJs(file);
      const out: Img[] = [];
      try {
        for (let i = 0; i < targets.length; i++) {
          const { canvas } = await renderPage(doc, targets[i], dpi / 72);
          const blob = await canvasToBlob(canvas, "image/jpeg", 0.92);
          canvas.width = canvas.height = 0;
          out.push({ name: `${baseName(file.name)}-page-${targets[i]}.jpg`, blob, url: URL.createObjectURL(blob) });
          p(((i + 1) / targets.length) * 95);
        }
      } finally {
        doc.destroy();
      }
      setImgs(out);
    });

  const reset = () => { setImgs([]); pdf.clear(); };

  if (imgs.length) {
    return (
      <div className="result-box enter" role="status">
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 180 }}>
            <div style={{ color: "var(--heading)", fontWeight: 700 }}>{imgs.length} image{imgs.length > 1 ? "s" : ""} ready</div>
            <div style={{ fontSize: 13.5 }}>Total {formatBytes(imgs.reduce((s, i) => s + i.blob.size, 0))}</div>
          </div>
          <div className="actions">
            {imgs.length > 1 ? (
              <button type="button" className="btn btn-primary" onClick={async () => { downloadBlob(await zipFiles(imgs.map((i) => ({ name: i.name, data: i.blob }))), `${baseName(pdf.file!.name)}-images.zip`); toast("ZIP download started"); }}>
                <Icon name="download" size={17} /> Download all (ZIP)
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => { downloadBlob(imgs[0].blob, imgs[0].name); toast("Download started"); }}>
                <Icon name="download" size={17} /> Download JPG
              </button>
            )}
            <button type="button" className="btn btn-ghost" onClick={reset}><Icon name="refresh" size={16} /> Start over</button>
          </div>
        </div>
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", marginTop: 16 }}>
          {imgs.map((im) => (
            <figure key={im.name} style={{ margin: 0 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={im.url} alt={im.name} loading="lazy" style={{ width: "100%", borderRadius: 10, border: "1px solid var(--border)" }} />
              <figcaption style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12.5, marginTop: 6 }}>
                <span>{formatBytes(im.blob.size)}</span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => downloadBlob(im.blob, im.name)} aria-label={`Download ${im.name}`}><Icon name="download" size={14} /></button>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="stack">
      <PickPdf pdf={pdf} />
      {pdf.file && (
        <>
          <div className="row">
            <Field label="Image quality" htmlFor="dpi">
              <select id="dpi" className="select" value={dpi} onChange={(e) => setDpi(Number(e.target.value))}>
                <option value={150}>Standard (150 DPI)</option><option value={200}>High (200 DPI)</option><option value={300}>Print (300 DPI)</option>
              </select>
            </Field>
            <Field label="Pages (optional)" htmlFor="pgs" hint={`Leave blank for all ${pdf.pages} pages.`}>
              <input id="pgs" className="input" value={pagesInput} onChange={(e) => setPagesInput(e.target.value)} placeholder="e.g. 1-3" />
            </Field>
          </div>
          <RunBar onRun={run} label="Convert to JPG" busy={job.busy} progress={job.progress} error={job.error} />
        </>
      )}
    </div>
  );
}

/* ---------------- PDF → text ---------------- */
function PdfToText() {
  const pdf = useSinglePdf("js");
  const job = useJob();
  const [pages, setPages] = useState<string[] | null>(null);
  const [markers, setMarkers] = useState(false);

  const run = () =>
    job.run(async (p) => {
      const doc = await openJs(pdf.file!);
      const out: string[] = [];
      try {
        for (let n = 1; n <= doc.numPages; n++) {
          const page = await doc.getPage(n);
          const content = await page.getTextContent();
          let text = "";
          let lastY: number | null = null;
          let lastEnd = 0;
          for (const raw of content.items) {
            if (!("str" in raw)) continue;
            const it = raw as { str: string; transform: number[]; width: number; hasEOL: boolean };
            const y = it.transform[5];
            const x = it.transform[4];
            if (lastY !== null && Math.abs(y - lastY) > 2 && !text.endsWith("\n")) text += "\n";
            else if (lastY !== null && x - lastEnd > 1 && !text.endsWith(" ") && !it.str.startsWith(" ") && !text.endsWith("\n")) text += " ";
            text += it.str;
            if (it.hasEOL && !text.endsWith("\n")) text += "\n";
            lastY = y;
            lastEnd = x + it.width;
          }
          out.push(text.trim());
          p((n / doc.numPages) * 95);
        }
      } finally {
        doc.destroy();
      }
      setPages(out);
    });

  const text = useMemo(() => (pages ? pages.map((t, i) => (markers ? `--- Page ${i + 1} ---\n${t}` : t)).join("\n\n") : ""), [pages, markers]);
  const reset = () => { setPages(null); pdf.clear(); };

  if (pages) {
    const empty = !pages.some((t) => t.trim());
    return (
      <div className="stack enter">
        {empty ? (
          <div className="error-box" role="alert"><Icon name="alert" size={18} /><span>No text was found. This PDF probably contains scanned images; this tool doesn&apos;t perform OCR.</span></div>
        ) : (
          <>
            <label className="check"><input type="checkbox" checked={markers} onChange={(e) => setMarkers(e.target.checked)} /> Add page markers</label>
            <textarea className="textarea" readOnly value={text} aria-label="Extracted text" style={{ minHeight: 260 }} />
            <p className="field-hint">{text.split(/\s+/).filter(Boolean).length} words from {pages.length} pages.</p>
          </>
        )}
        <div className="actions">
          <CopyButton text={text} label="Copy text" small={false} disabled={empty} />
          <button type="button" className="btn btn-primary" disabled={empty} onClick={() => downloadText(text, `${baseName(pdf.file!.name)}.txt`)}><Icon name="download" size={16} /> Download .txt</button>
          <button type="button" className="btn btn-ghost" onClick={reset}><Icon name="refresh" size={16} /> Start over</button>
        </div>
      </div>
    );
  }
  return (
    <div className="stack">
      <PickPdf pdf={pdf} />
      {pdf.file && <RunBar onRun={run} label="Extract text" busy={job.busy} progress={job.progress} error={job.error} />}
    </div>
  );
}

/* ---------------- Images → PDF ---------------- */
function ImagesToPdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [size, setSize] = useState<"fit" | "a4" | "letter">("fit");
  const [orient, setOrient] = useState<"auto" | "portrait" | "landscape">("auto");
  const [margin, setMargin] = useState(0);
  const [res, setRes] = useState<Res | null>(null);
  const job = useJob();
  const thumbs = useThumbs(files);

  const move = (i: number, d: number) =>
    setFiles((s) => {
      const j = i + d;
      if (j < 0 || j >= s.length) return s;
      const n = [...s];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  const run = () =>
    job.run(async (p) => {
      if (!(margin >= 0 && margin <= 100)) throw new Error("Margin must be between 0 and 100 points.");
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.create();
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const buf = await f.arrayBuffer();
        let img;
        const asCanvas = async () => {
          const bmp = await createImageBitmap(f).catch(() => { throw new Error(`“${f.name}” couldn't be decoded as an image.`); });
          const c = document.createElement("canvas");
          c.width = bmp.width; c.height = bmp.height;
          c.getContext("2d")!.drawImage(bmp, 0, 0);
          const png = await canvasToBlob(c, "image/png");
          return { img: await doc.embedPng(await png.arrayBuffer()), bmp };
        };
        try {
          if (f.type === "image/jpeg") {
            img = await doc.embedJpg(buf);
            // phone photos may rely on EXIF rotation, which PDF viewers ignore: re-render if the browser rotated it
            const bmp = await createImageBitmap(f).catch(() => null);
            if (bmp && bmp.width !== bmp.height && bmp.width === img.height && bmp.height === img.width) img = (await asCanvas()).img;
          } else if (f.type === "image/png") img = await doc.embedPng(buf);
          else img = (await asCanvas()).img;
        } catch (e) {
          if (e instanceof Error && e.message.includes("decoded")) throw e;
          img = (await asCanvas()).img;
        }
        let [pw, ph]: [number, number] = size === "fit" ? [img.width + margin * 2, img.height + margin * 2] : size === "a4" ? [595.28, 841.89] : [612, 792];
        if (size !== "fit") {
          const landscape = orient === "landscape" || (orient === "auto" && img.width > img.height);
          if (landscape !== pw > ph) [pw, ph] = [ph, pw];
        }
        const page = doc.addPage([pw, ph]);
        const scale = Math.min((pw - margin * 2) / img.width, (ph - margin * 2) / img.height);
        const w = img.width * scale, h = img.height * scale;
        page.drawImage(img, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
        p(((i + 1) / files.length) * 95);
      }
      setRes({ blob: pdfBlob(await doc.save()), name: "images.pdf", note: `${files.length} image${files.length > 1 ? "s" : ""} → ${files.length} page${files.length > 1 ? "s" : ""}.` });
    });

  if (res) return <ResultCard {...res} preview="pdf" onReset={() => { setRes(null); setFiles([]); }} />;
  return (
    <div className="stack">
      <Dropzone accept={["image/*"]} multiple onFiles={(f) => setFiles((s) => [...s, ...f])} title={files.length ? "Add more images" : undefined} compact={files.length > 0} hint="JPG, PNG, WebP and other image formats" />
      {files.length > 0 && (
        <>
          <div className="stack" style={{ gap: 8 }}>
            {files.map((f, i) => (
              <FileRow key={`${f.name}-${i}`} file={f} thumb={thumbs[i]} meta={`Page ${i + 1}`} onRemove={() => setFiles((s) => s.filter((_, k) => k !== i))} onUp={i > 0 ? () => move(i, -1) : undefined} onDown={i < files.length - 1 ? () => move(i, 1) : undefined} />
            ))}
          </div>
          <div className="row">
            <Field label="Page size" htmlFor="psize">
              <select id="psize" className="select" value={size} onChange={(e) => setSize(e.target.value as typeof size)}>
                <option value="fit">Fit to image</option><option value="a4">A4</option><option value="letter">US Letter</option>
              </select>
            </Field>
            <Field label="Orientation" htmlFor="orient">
              <select id="orient" className="select" value={orient} disabled={size === "fit"} onChange={(e) => setOrient(e.target.value as typeof orient)}>
                <option value="auto">Auto</option><option value="portrait">Portrait</option><option value="landscape">Landscape</option>
              </select>
            </Field>
            <Field label="Margin (pt)" htmlFor="margin" error={!(margin >= 0 && margin <= 100) ? "Use 0–100" : undefined}>
              <input id="margin" type="number" min={0} max={100} className="input" value={margin} onChange={(e) => setMargin(Number(e.target.value))} />
            </Field>
          </div>
        </>
      )}
      <RunBar onRun={run} label="Create PDF" busy={job.busy} progress={job.progress} error={job.error} disabled={!files.length} />
    </div>
  );
}

/* ---------------- entry ---------------- */
export default function PdfTool({ impl }: ToolProps) {
  switch (impl) {
    case "pdf-merge": return <Merge />;
    case "pdf-split": return <Split />;
    case "pdf-extract": return <Extract />;
    case "pdf-rotate": return <Rotate />;
    case "pdf-numbers": return <PageNumbers />;
    case "pdf-compress": return <Compress />;
    case "pdf-to-jpg": return <PdfToJpg />;
    case "pdf-to-text": return <PdfToText />;
    case "jpg-to-pdf": return <ImagesToPdf />;
    default: return <ErrorBox message="Unknown PDF tool." />;
  }
}
