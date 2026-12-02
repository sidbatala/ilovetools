"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent, type ReactNode } from "react";
import { Icon } from "../Icon";
import { useToast } from "../Toast";

/* ---------- helpers ---------- */
export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(2)} MB`;
  return `${(n / 1024 ** 3).toFixed(2)} GB`;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function downloadText(text: string, filename: string, type = "text/plain") {
  downloadBlob(new Blob([text], { type: `${type};charset=utf-8` }), filename);
}

export function baseName(name: string) {
  return name.replace(/\.[^.]+$/, "");
}

export const tick = () => new Promise<void>((r) => setTimeout(r, 24));

export function errMsg(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong.";
}

/** Parse "1-3, 5, 8-10" into 1-based page numbers (typed order, duplicates removed). */
export function parseRanges(input: string, max: number): number[] {
  const out: number[] = [];
  const seen = new Set<number>();
  for (const raw of input.split(",")) {
    const part = raw.trim();
    if (!part) continue;
    const m = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part);
    if (!m) throw new Error(`“${part}” isn't a valid page or range. Use a format like 1-3, 5, 8-10.`);
    const a = Number(m[1]);
    const b = m[2] ? Number(m[2]) : a;
    if (a < 1 || b < 1 || a > max || b > max) throw new Error(`Page numbers must be between 1 and ${max}.`);
    const [from, to] = a <= b ? [a, b] : [b, a];
    const seq = a <= b ? range(from, to) : range(from, to).reverse();
    for (const n of seq) if (!seen.has(n)) { seen.add(n); out.push(n); }
  }
  return out;
}
function range(a: number, b: number) {
  return Array.from({ length: b - a + 1 }, (_, i) => a + i);
}

/* ---------- job runner ---------- */
export function useJob() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const run = useCallback(
    async (fn: (setP: (n: number) => void) => Promise<void>) => {
      setBusy(true);
      setError("");
      setProgress(0);
      await tick();
      try {
        await fn((n) => setProgress(Math.max(0, Math.min(100, Math.round(n)))));
        setProgress(100);
      } catch (e) {
        const m = errMsg(e);
        setError(m);
        toast(m, "error");
      } finally {
        setBusy(false);
      }
    },
    [toast],
  );

  return { busy, progress, error, setError, run };
}

/* ---------- UI primitives ---------- */
export function Dropzone({
  accept,
  multiple = false,
  onFiles,
  title,
  hint,
  disabled,
  compact,
}: {
  accept: string[];
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  title?: string;
  hint?: string;
  disabled?: boolean;
  compact?: boolean;
}) {
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);

  const ok = useCallback(
    (f: File) =>
      accept.some((a) => {
        const x = a.toLowerCase();
        if (x.endsWith("/*")) return f.type.startsWith(x.slice(0, -1));
        if (x.startsWith(".")) return f.name.toLowerCase().endsWith(x);
        return f.type === x;
      }),
    [accept],
  );

  const handle = useCallback(
    (list: FileList | File[] | null) => {
      if (!list) return;
      const all = Array.from(list);
      const good = all.filter(ok);
      const bad = all.length - good.length;
      if (bad) toast(`${bad} file${bad > 1 ? "s were" : " was"} skipped: unsupported type.`, "error");
      if (good.length) onFiles(multiple ? good : good.slice(0, 1));
    },
    [ok, onFiles, multiple, toast],
  );

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    if (!disabled) handle(e.dataTransfer.files);
  };

  return (
    <>
      <button
        type="button"
        className="dropzone"
        data-drag={drag}
        disabled={disabled}
        style={compact ? { padding: "24px 16px" } : undefined}
        onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        aria-label={title ?? "Select files"}
      >
        <span className="ico"><Icon name="upload" size={26} /></span>
        <strong>{title ?? (multiple ? "Drag & drop files here" : "Drag & drop a file here")}</strong>
        <span>or <span className="link">select {multiple ? "files" : "a file"}</span> from your device</span>
        {hint && <span style={{ fontSize: 13, color: "var(--muted)" }}>{hint}</span>}
      </button>
      <input
        ref={input}
        type="file"
        hidden
        multiple={multiple}
        accept={accept.join(",")}
        onChange={(e) => { handle(e.target.files); e.target.value = ""; }}
        tabIndex={-1}
      />
    </>
  );
}

export function FileRow({
  file, thumb, meta, onRemove, onUp, onDown,
}: {
  file: { name: string; size: number };
  thumb?: string;
  meta?: string;
  onRemove?: () => void;
  onUp?: () => void;
  onDown?: () => void;
}) {
  return (
    <div className="file-row">
      {thumb ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumb} alt={`Preview of ${file.name}`} className="thumb" />
      ) : (
        <span className="nav-icon" style={{ width: 44, height: 44, borderRadius: 10 }}><Icon name="file" size={20} /></span>
      )}
      <div style={{ minWidth: 0, flex: 1 }}>
        <div className="name">{file.name}</div>
        <div className="meta">{formatBytes(file.size)}{meta ? ` · ${meta}` : ""}</div>
      </div>
      {onUp && <button type="button" className="icon-btn" style={{ width: 34, height: 34 }} onClick={onUp} aria-label={`Move ${file.name} up`}><Icon name="up" size={16} /></button>}
      {onDown && <button type="button" className="icon-btn" style={{ width: 34, height: 34 }} onClick={onDown} aria-label={`Move ${file.name} down`}><Icon name="down" size={16} /></button>}
      {onRemove && <button type="button" className="icon-btn" style={{ width: 34, height: 34 }} onClick={onRemove} aria-label={`Remove ${file.name}`}><Icon name="x" size={16} /></button>}
    </div>
  );
}

export function Progress({ value, label }: { value: number; label?: string }) {
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-label={label ?? "Processing"}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6, fontWeight: 600 }}>
        <span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}><span className="spinner" /> {label ?? "Processing…"}</span>
        <span>{value}%</span>
      </div>
      <div className="progress"><span style={{ width: `${value}%` }} /></div>
    </div>
  );
}

export function ErrorBox({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="error-box" role="alert">
      <Icon name="alert" size={18} />
      <span>{message}</span>
    </div>
  );
}

export function CopyButton({ text, label = "Copy", disabled, small = true }: { text: string; label?: string; disabled?: boolean; small?: boolean }) {
  const toast = useToast();
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setDone(true);
    toast("Copied to clipboard");
    setTimeout(() => setDone(false), 1500);
  };
  return (
    <button type="button" className={`btn btn-ghost ${small ? "btn-sm" : ""}`} onClick={copy} disabled={disabled || !text}>
      <Icon name={done ? "check" : "copy"} size={15} /> {done ? "Copied" : label}
    </button>
  );
}

/** A finished file with download + reset buttons and optional PDF/image preview. */
export function ResultCard({
  blob, name, note, onReset, preview, children,
}: {
  blob: Blob;
  name: string;
  note?: ReactNode;
  onReset: () => void;
  preview?: "pdf" | "image";
  children?: ReactNode;
}) {
  const toast = useToast();
  const url = useMemo(() => URL.createObjectURL(blob), [blob]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return (
    <div className="result-box enter" role="status">
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <span className="nav-icon" style={{ ["--c" as string]: "var(--ok)", width: 40, height: 40 }}><Icon name="check" size={20} /></span>
        <div style={{ flex: 1, minWidth: 180 }}>
          <div style={{ color: "var(--heading)", fontWeight: 700 }}>Done! Your file is ready.</div>
          <div style={{ fontSize: 13.5 }}>{name} · {formatBytes(blob.size)}</div>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={() => { downloadBlob(blob, name); toast("Download started"); }}>
            <Icon name="download" size={17} /> Download
          </button>
          <button type="button" className="btn btn-ghost" onClick={onReset}><Icon name="refresh" size={16} /> Start over</button>
        </div>
      </div>
      {note && <div style={{ marginTop: 12, fontSize: 14 }}>{note}</div>}
      {children}
      {preview === "pdf" && (
        <details style={{ marginTop: 14 }}>
          <summary style={{ cursor: "pointer", fontWeight: 600, color: "var(--primary)" }}>Preview result</summary>
          <iframe src={url} title="PDF preview" style={{ width: "100%", height: 460, border: "1px solid var(--border)", borderRadius: 12, marginTop: 10 }} />
        </details>
      )}
      {preview === "image" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="Result preview" style={{ marginTop: 14, maxHeight: 360, borderRadius: 12, border: "1px solid var(--border)" }} />
      )}
    </div>
  );
}

export function Field({ label, htmlFor, hint, error, children }: { label: string; htmlFor?: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label className="label" htmlFor={htmlFor}>{label}</label>
      {children}
      {error ? <p className="field-error" role="alert">{error}</p> : hint ? <p className="field-hint">{hint}</p> : null}
    </div>
  );
}

export function Stat({ label, value, hl }: { label: string; value: ReactNode; hl?: boolean }) {
  return (
    <div className={`stat ${hl ? "hl" : ""}`}>
      <div className="v">{value}</div>
      <div className="k">{label}</div>
    </div>
  );
}

/** Creates & revokes object URLs for a list of files. */
export function useThumbs(files: File[]) {
  const urls = useMemo(() => files.map((f) => (f.type.startsWith("image/") ? URL.createObjectURL(f) : "")), [files]);
  useEffect(() => () => urls.forEach((u) => u && URL.revokeObjectURL(u)), [urls]);
  return urls;
}

export function pdfBlob(bytes: Uint8Array) {
  return new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
}

export function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Your browser couldn't encode this image."))), type, quality),
  );
}
