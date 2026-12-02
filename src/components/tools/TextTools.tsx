"use client";

import { useMemo, useState } from "react";
import type { ToolProps } from "./loader";
import { Icon } from "../Icon";
import { CopyButton, ErrorBox, Field, Stat, downloadText } from "./ui";
import { textConfigs, type OptVal, type Opts } from "./textConfigs";

export default function TextTool({ impl }: ToolProps) {
  const key = impl.split(":")[1];
  const cfg = textConfigs[key];
  const [input, setInput] = useState("");
  const [opts, setOpts] = useState<Opts>(() => Object.fromEntries((cfg?.opts ?? []).map((o) => [o.key, o.def])));

  const result = useMemo(() => {
    if (!cfg) return { error: "Unknown text tool." };
    if (!input.trim() && !cfg.emptyOk) return { idle: true as const };
    try {
      return { out: cfg.run(input, opts) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Something went wrong." };
    }
  }, [cfg, input, opts]);

  if (!cfg) return <ErrorBox message="Unknown text tool." />;

  const set = (k: string, v: OptVal) => setOpts((s) => ({ ...s, [k]: v }));
  const out = "out" in result ? result.out : undefined;
  const hasText = out?.text !== undefined;
  const fileExt = cfg.ext ?? "txt";

  return (
    <div className="stack">
      {cfg.opts && (
        <div className="row" role="group" aria-label="Options">
          {cfg.opts.map((o) => {
            const id = `opt-${o.key}`;
            if (o.type === "checkbox")
              return (
                <label key={o.key} className="check" style={{ alignSelf: "end", minHeight: 44 }}>
                  <input type="checkbox" checked={!!opts[o.key]} onChange={(e) => set(o.key, e.target.checked)} /> {o.label}
                </label>
              );
            const n = o.type === "number" ? Number(opts[o.key]) : 0;
            const bad = o.type === "number" && (Number.isNaN(n) || (o.min !== undefined && n < o.min) || (o.max !== undefined && n > o.max));
            return (
              <Field key={o.key} label={o.label} htmlFor={id} error={bad ? `Enter a number${o.min !== undefined ? ` from ${o.min}` : ""}${o.max !== undefined ? ` to ${o.max}` : ""}` : undefined}>
                {o.type === "select" ? (
                  <select id={id} className="select" value={String(opts[o.key])} onChange={(e) => set(o.key, e.target.value)}>
                    {o.choices!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                ) : o.type === "number" ? (
                  <input id={id} type="number" className="input" min={o.min} max={o.max} value={String(opts[o.key])} aria-invalid={bad} onChange={(e) => set(o.key, e.target.value === "" ? NaN : Number(e.target.value))} />
                ) : (
                  <input id={id} type="text" className="input" value={String(opts[o.key])} placeholder={o.placeholder} onChange={(e) => set(o.key, e.target.value)} />
                )}
              </Field>
            );
          })}
        </div>
      )}

      <div style={{ display: "grid", gap: 16, gridTemplateColumns: hasText ? "repeat(auto-fit,minmax(min(100%,340px),1fr))" : "1fr" }}>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, gap: 8, flexWrap: "wrap" }}>
            <label className="label" htmlFor="tool-input" style={{ margin: 0 }}>{cfg.inputLabel ?? "Input"}</label>
            <div className="actions" style={{ gap: 6 }}>
              {cfg.sample && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setInput(cfg.sample!)}>Sample</button>}
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setInput("")} disabled={!input}>Clear</button>
            </div>
          </div>
          <textarea id="tool-input" className={`textarea ${cfg.mono ? "mono" : ""}`} value={input} onChange={(e) => setInput(e.target.value)} placeholder={cfg.placeholder} spellCheck={false} style={{ minHeight: hasText ? 260 : 200 }} />
          <p className="field-hint">{[...input].length} characters · {input ? input.split(/\r?\n/).length : 0} lines</p>
        </div>

        {hasText && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, gap: 8, flexWrap: "wrap" }}>
              <label className="label" htmlFor="tool-output" style={{ margin: 0 }}>{cfg.outputLabel ?? "Result"}</label>
              <div className="actions" style={{ gap: 6 }}>
                <CopyButton text={out!.text!} />
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => downloadText(out!.text!, `result.${fileExt}`)} disabled={!out!.text}><Icon name="download" size={14} /> Download</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setInput(out!.text!)} disabled={!out!.text} title="Use the result as new input">Use as input</button>
              </div>
            </div>
            <textarea id="tool-output" className={`textarea ${cfg.mono ? "mono" : ""}`} readOnly value={out!.text} style={{ minHeight: 260 }} onFocus={(e) => e.currentTarget.select()} />
          </div>
        )}
      </div>

      {"error" in result && <ErrorBox message={result.error!} />}
      {out?.note && !("error" in result) && <p className="field-hint" role="status" style={{ fontSize: 13.5 }}>{out.note}</p>}
      {out?.stats && out.stats.length > 0 && (
        <div className="stat-grid" aria-live="polite">
          {out.stats.map((s) => <Stat key={s.label} label={s.label} value={s.value} hl={s.hl} />)}
        </div>
      )}
      {"idle" in result && <p className="field-hint">Results appear here as soon as you enter some input. Use <strong>Sample</strong> to try it out.</p>}
    </div>
  );
}
