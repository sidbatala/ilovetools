"use client";

import { useMemo, useState } from "react";
import type { ToolProps } from "./loader";
import { Icon } from "../Icon";
import { CopyButton, ErrorBox, Field } from "./ui";

type U = [id: string, label: string, factor: number];
interface Def { units: U[]; from: string; to: string; value: string }

const DEFS: Record<string, Def> = {
  length: { from: "m", to: "ft", value: "1", units: [["mm", "Millimeters (mm)", 0.001], ["cm", "Centimeters (cm)", 0.01], ["m", "Meters (m)", 1], ["km", "Kilometers (km)", 1000], ["in", "Inches (in)", 0.0254], ["ft", "Feet (ft)", 0.3048], ["yd", "Yards (yd)", 0.9144], ["mi", "Miles (mi)", 1609.344], ["nmi", "Nautical miles (nmi)", 1852]] },
  weight: { from: "kg", to: "lb", value: "1", units: [["mg", "Milligrams (mg)", 1e-6], ["g", "Grams (g)", 0.001], ["kg", "Kilograms (kg)", 1], ["t", "Metric tonnes (t)", 1000], ["oz", "Ounces (oz)", 0.028349523125], ["lb", "Pounds (lb)", 0.45359237], ["st", "Stone (st)", 6.35029318]] },
  area: { from: "m2", to: "ft2", value: "1", units: [["mm2", "Square millimeters (mm²)", 1e-6], ["cm2", "Square centimeters (cm²)", 1e-4], ["m2", "Square meters (m²)", 1], ["ha", "Hectares (ha)", 1e4], ["km2", "Square kilometers (km²)", 1e6], ["in2", "Square inches (in²)", 0.00064516], ["ft2", "Square feet (ft²)", 0.09290304], ["yd2", "Square yards (yd²)", 0.83612736], ["ac", "Acres (ac)", 4046.8564224], ["mi2", "Square miles (mi²)", 2589988.110336]] },
  volume: { from: "l", to: "gal", value: "1", units: [["ml", "Milliliters (ml)", 0.001], ["l", "Liters (l)", 1], ["m3", "Cubic meters (m³)", 1000], ["tsp", "Teaspoons, US (tsp)", 0.00492892159375], ["tbsp", "Tablespoons, US (tbsp)", 0.01478676478125], ["floz", "Fluid ounces, US (fl oz)", 0.0295735295625], ["cup", "Cups, US", 0.2365882365], ["pt", "Pints, US (pt)", 0.473176473], ["qt", "Quarts, US (qt)", 0.946352946], ["gal", "Gallons, US (gal)", 3.785411784]] },
  speed: { from: "kmh", to: "mph", value: "100", units: [["ms", "Meters per second (m/s)", 1], ["kmh", "Kilometers per hour (km/h)", 1 / 3.6], ["mph", "Miles per hour (mph)", 0.44704], ["kn", "Knots (kn)", 1852 / 3600], ["fts", "Feet per second (ft/s)", 0.3048]] },
  time: { from: "h", to: "min", value: "1", units: [["ms", "Milliseconds (ms)", 0.001], ["s", "Seconds (s)", 1], ["min", "Minutes (min)", 60], ["h", "Hours (h)", 3600], ["d", "Days", 86400], ["wk", "Weeks", 604800], ["mo", "Months (avg. 30.4375 d)", 2629800], ["yr", "Years (365.25 d)", 31557600]] },
  data: { from: "MB", to: "GB", value: "1024", units: [["bit", "Bits (bit)", 0.125], ["B", "Bytes (B)", 1], ["KB", "Kilobytes (KB, 1000 B)", 1e3], ["MB", "Megabytes (MB)", 1e6], ["GB", "Gigabytes (GB)", 1e9], ["TB", "Terabytes (TB)", 1e12], ["PB", "Petabytes (PB)", 1e15], ["KiB", "Kibibytes (KiB, 1024 B)", 1024], ["MiB", "Mebibytes (MiB)", 1048576], ["GiB", "Gibibytes (GiB)", 1073741824], ["TiB", "Tebibytes (TiB)", 1099511627776]] },
  pressure: { from: "bar", to: "psi", value: "1", units: [["pa", "Pascals (Pa)", 1], ["kpa", "Kilopascals (kPa)", 1000], ["bar", "Bar", 1e5], ["psi", "PSI", 6894.757293168], ["atm", "Atmospheres (atm)", 101325], ["torr", "Torr", 101325 / 760], ["mmhg", "mmHg", 133.322387415]] },
  temperature: { from: "c", to: "f", value: "25", units: [["c", "Celsius (°C)", 1], ["f", "Fahrenheit (°F)", 1], ["k", "Kelvin (K)", 1]] },
};

const toK: Record<string, (v: number) => number> = { c: (v) => v + 273.15, f: (v) => ((v - 32) * 5) / 9 + 273.15, k: (v) => v };
const fromK: Record<string, (k: number) => number> = { c: (k) => k - 273.15, f: (k) => ((k - 273.15) * 9) / 5 + 32, k: (k) => k };

function fmt(n: number) {
  if (n === 0) return "0";
  const a = Math.abs(n);
  if (a >= 1e15 || a < 1e-7) return n.toExponential(6);
  return Number(n.toPrecision(10)).toLocaleString("en-US", { maximumFractionDigits: 12 });
}

export default function UnitConverter({ impl }: ToolProps) {
  const key = impl.split(":")[1];
  const def = DEFS[key];
  const [value, setValue] = useState(def?.value ?? "1");
  const [from, setFrom] = useState(def?.from ?? "");
  const [to, setTo] = useState(def?.to ?? "");

  const calc = useMemo(() => {
    if (!def) return { error: "Unknown converter." };
    if (value.trim() === "" || !Number.isFinite(Number(value))) return { error: value.trim() === "" ? "" : "Enter a valid number." };
    const n = Number(value);
    const convert = (target: string) => {
      if (key === "temperature") return fromK[target](toK[from](n));
      const f = def.units.find((u) => u[0] === from)![2];
      const t = def.units.find((u) => u[0] === target)![2];
      return (n * f) / t;
    };
    if (key === "temperature" && toK[from](n) < -1e-9) return { error: "That is below absolute zero (0 K = −273.15 °C = −459.67 °F)." };
    return { result: convert(to), all: def.units.map((u) => ({ id: u[0], label: u[1], v: convert(u[0]) })) };
  }, [def, key, value, from, to]);

  if (!def) return <ErrorBox message="Unknown converter." />;
  const toLabel = def.units.find((u) => u[0] === to)?.[1] ?? "";
  const short = (l: string) => l.replace(/^.*\((.*)\)$/, "$1");

  return (
    <div className="stack">
      <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,200px),1fr))", alignItems: "end" }}>
        <Field label="Value" htmlFor="uc-value" error={"error" in calc ? calc.error || undefined : undefined}>
          <input id="uc-value" type="number" inputMode="decimal" step="any" className="input" value={value} onChange={(e) => setValue(e.target.value)} aria-invalid={"error" in calc && !!calc.error} />
        </Field>
        <Field label="From" htmlFor="uc-from">
          <select id="uc-from" className="select" value={from} onChange={(e) => setFrom(e.target.value)}>{def.units.map((u) => <option key={u[0]} value={u[0]}>{u[1]}</option>)}</select>
        </Field>
        <Field label="To" htmlFor="uc-to">
          <select id="uc-to" className="select" value={to} onChange={(e) => setTo(e.target.value)}>{def.units.map((u) => <option key={u[0]} value={u[0]}>{u[1]}</option>)}</select>
        </Field>
        <div>
          <button type="button" className="btn btn-ghost" onClick={() => { setFrom(to); setTo(from); }} aria-label="Swap units"><Icon name="convert" size={17} /> Swap</button>
        </div>
      </div>

      {"result" in calc && calc.result !== undefined && (
        <>
          <div className="stat hl" aria-live="polite" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div>
              <div className="k">{value} {short(def.units.find((u) => u[0] === from)![1])} =</div>
              <div className="v">{fmt(calc.result)} <span style={{ fontSize: 16, color: "var(--body)" }}>{short(toLabel)}</span></div>
            </div>
            <CopyButton text={fmt(calc.result).replace(/,/g, "")} label="Copy" small={false} />
          </div>
          <div>
            <h3 style={{ fontSize: 16, marginBottom: 10 }}>All {key.replace(/^./, (c) => c.toUpperCase())} units</h3>
            <div className="table-wrap" style={{ maxHeight: 340, overflowY: "auto" }}>
              <table className="tbl">
                <thead><tr><th scope="col">Unit</th><th scope="col">{value || 0} {short(def.units.find((u) => u[0] === from)![1])} equals</th></tr></thead>
                <tbody>{calc.all!.map((r) => <tr key={r.id}><td>{r.label}</td><td><strong style={{ color: "var(--heading)" }}>{fmt(r.v)}</strong></td></tr>)}</tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
