"use client";

import { currencies, detectedCurrency } from "@/lib/currency";
import { useMemo, useState } from "react";
import type { ToolProps } from "./loader";
import { ErrorBox, Field, Stat } from "./ui";

/* ---------------- types ---------------- */
type Raw = Record<string, string>;
type Vals = Record<string, number | string>;
interface Fmt { money: (n: number) => string; num: (n: number, d?: number) => string }
interface CField {
  key: string;
  label: string | ((v: Raw) => string);
  type: "number" | "select" | "date";
  def: string | number;
  min?: number;
  max?: number;
  step?: number;
  int?: boolean;
  suffix?: string;
  money?: boolean;
  choices?: [string, string][];
  hint?: string;
}
interface Slice { label: string; value: number; color: string }
interface Result {
  rows: { label: string; value: string; hl?: boolean }[];
  chart?: Slice[];
  table?: { title: string; head: string[]; rows: string[][] };
  note?: string;
}
interface Calc { fields: CField[]; money?: boolean; compute: (v: Vals, f: Fmt) => Result }

const currencyNames = new Intl.DisplayNames(["en"], { type: "currency" });
const C1 = "#8B35F0", C2 = "#F05D79", C3 = "#14B8A6", C4 = "#F59E0B";

/* ---------------- date helpers ---------------- */
const parseD = (s: string) => { const [y, m, d] = s.split("-").map(Number); return { y, m, d, t: Date.UTC(y, m - 1, d) }; };
const dim = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
function ymd(a: ReturnType<typeof parseD>, b: ReturnType<typeof parseD>) {
  let y = b.y - a.y, m = b.m - a.m, d = b.d - a.d;
  if (d < 0) { m--; d += dim(b.m === 1 ? b.y - 1 : b.y, b.m === 1 ? 12 : b.m - 1); }
  if (m < 0) { y--; m += 12; }
  return { y, m, d };
}
const DAY = 86400000;
function resolveDef(def: string | number): string {
  if (typeof def === "string") {
    const m = /^today([+-]\d+)?$/.exec(def);
    if (m) {
      const d = new Date();
      const t = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) + (m[1] ? Number(m[1]) : 0) * DAY;
      return new Date(t).toISOString().slice(0, 10);
    }
  }
  return String(def);
}
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

/* ---------------- calculators ---------------- */
const FREQ: [string, string][] = [["1", "Annually"], ["2", "Semi-annually"], ["4", "Quarterly"], ["12", "Monthly"], ["365", "Daily"]];

function taxCalculator(taxName: "GST" | "VAT"): Calc {
  return {
    money: true,
    fields: [
      { key: "a", label: "Amount", type: "number", def: 1000, min: 0, max: 1e12, money: true },
      { key: "r", label: taxName + " rate", type: "number", def: taxName === "GST" ? 18 : 20, min: 0, max: 100, step: 0.01, suffix: "%" },
      { key: "m", label: "Mode", type: "select", def: "add", choices: [["add", "Add tax (amount excludes tax)"], ["rem", "Remove tax (amount includes tax)"]] },
    ],
    compute: (v, f) => {
      const a = v.a as number, r = (v.r as number) / 100;
      const net = v.m === "add" ? a : a / (1 + r);
      const tax = v.m === "add" ? a * r : a - net;
      return {
        rows: [{ label: "Net amount (before tax)", value: f.money(net) }, { label: taxName + " amount", value: f.money(tax), hl: true }, { label: "Gross amount (with tax)", value: f.money(net + tax), hl: true }],
        chart: [{ label: "Net", value: net, color: C1 }, { label: "Tax", value: tax, color: C2 }].filter((s) => s.value > 0),
      };
    },
  };
}

const calcs: Record<string, Calc> = {
  emi: {
    money: true,
    fields: [
      { key: "p", label: "Loan amount", type: "number", def: 500000, min: 1, max: 1e12, money: true },
      { key: "r", label: "Annual interest rate", type: "number", def: 8.5, min: 0, max: 100, step: 0.01, suffix: "%" },
      { key: "t", label: "Loan tenure", type: "number", def: 20, min: 1, max: 600, int: true },
      { key: "u", label: "Tenure unit", type: "select", def: "y", choices: [["y", "Years"], ["m", "Months"]] },
    ],
    compute: (v, f) => {
      const P = v.p as number, n = (v.u === "y" ? (v.t as number) * 12 : (v.t as number));
      if (n > 600) throw new Error("Tenure can't exceed 600 months (50 years).");
      const r = (v.r as number) / 1200;
      const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      const total = emi * n;
      let bal = P;
      const years: string[][] = [];
      let pp = 0, ip = 0;
      for (let m = 1; m <= n; m++) {
        const i = bal * r, pr = emi - i;
        bal = Math.max(0, bal - pr); pp += pr; ip += i;
        if (m % 12 === 0 || m === n) { years.push([`${Math.ceil(m / 12)}`, f.money(pp), f.money(ip), f.money(bal)]); pp = 0; ip = 0; }
      }
      return {
        rows: [
          { label: "Monthly EMI", value: f.money(emi), hl: true },
          { label: "Principal amount", value: f.money(P) },
          { label: "Total interest", value: f.money(total - P) },
          { label: "Total payment", value: f.money(total) },
        ],
        chart: [{ label: "Principal", value: P, color: C1 }, { label: "Interest", value: Math.max(0, total - P), color: C2 }],
        table: { title: "Yearly repayment schedule", head: ["Year", "Principal paid", "Interest paid", "Balance"], rows: years },
        note: "Estimate based on a fixed rate with monthly reducing balance. Fees and taxes are not included.",
      };
    },
  },

  sip: {
    money: true,
    fields: [
      { key: "p", label: "Monthly investment", type: "number", def: 5000, min: 1, max: 1e10, money: true },
      { key: "r", label: "Expected annual return", type: "number", def: 12, min: 0, max: 100, step: 0.1, suffix: "%" },
      { key: "y", label: "Investment period (years)", type: "number", def: 10, min: 1, max: 60, int: true },
    ],
    compute: (v, f) => {
      const P = v.p as number, y = v.y as number, i = (v.r as number) / 1200, n = y * 12;
      const fv = (k: number) => (i === 0 ? P * k : P * ((Math.pow(1 + i, k) - 1) / i) * (1 + i));
      const total = fv(n), invested = P * n;
      return {
        rows: [
          { label: "Total value at maturity", value: f.money(total), hl: true },
          { label: "Amount invested", value: f.money(invested) },
          { label: "Estimated returns", value: f.money(total - invested) },
        ],
        chart: [{ label: "Invested", value: invested, color: C1 }, { label: "Est. returns", value: Math.max(0, total - invested), color: C3 }],
        table: { title: "Year-by-year growth", head: ["Year", "Invested", "Value"], rows: Array.from({ length: y }, (_, k) => [`${k + 1}`, f.money(P * 12 * (k + 1)), f.money(fv(12 * (k + 1)))]) },
        note: "Assumes a constant return, with investments made at the start of each month. Returns are not guaranteed.",
      };
    },
  },

  compound: {
    money: true,
    fields: [
      { key: "p", label: "Starting amount", type: "number", def: 10000, min: 0, max: 1e12, money: true },
      { key: "r", label: "Annual interest rate", type: "number", def: 7, min: 0, max: 100, step: 0.01, suffix: "%" },
      { key: "y", label: "Years", type: "number", def: 10, min: 1, max: 100, int: true },
      { key: "n", label: "Compounding", type: "select", def: "12", choices: FREQ },
      { key: "c", label: "Monthly contribution", type: "number", def: 0, min: 0, max: 1e10, money: true },
    ],
    compute: (v, f) => {
      const P = v.p as number, r = (v.r as number) / 100, y = v.y as number, n = Number(v.n), c = v.c as number;
      if (P === 0 && c === 0) throw new Error("Enter a starting amount or a monthly contribution.");
      const rm = Math.pow(1 + r / n, n / 12) - 1;
      const bal = (yrs: number) => P * Math.pow(1 + r / n, n * yrs) + (c ? (rm === 0 ? c * 12 * yrs : (c * (Math.pow(1 + rm, 12 * yrs) - 1)) / rm) : 0);
      const final = bal(y), contributed = P + c * 12 * y;
      return {
        rows: [
          { label: "Final balance", value: f.money(final), hl: true },
          { label: "Total contributed", value: f.money(contributed) },
          { label: "Interest earned", value: f.money(final - contributed) },
        ],
        chart: [{ label: "Contributed", value: contributed, color: C1 }, { label: "Interest", value: Math.max(0, final - contributed), color: C2 }],
        table: { title: "Yearly growth", head: ["Year", "Contributed", "Balance"], rows: Array.from({ length: y }, (_, k) => [`${k + 1}`, f.money(P + c * 12 * (k + 1)), f.money(bal(k + 1))]) },
        note: "Contributions are added at the end of each month. Assumes a constant rate.",
      };
    },
  },

  simple: {
    money: true,
    fields: [
      { key: "p", label: "Principal amount", type: "number", def: 10000, min: 0.01, max: 1e12, money: true },
      { key: "r", label: "Annual interest rate", type: "number", def: 6, min: 0, max: 100, step: 0.01, suffix: "%" },
      { key: "t", label: "Time (years)", type: "number", def: 3, min: 0.01, max: 100, step: 0.01, hint: "Use decimals for months, e.g. 1.5 = 18 months." },
    ],
    compute: (v, f) => {
      const P = v.p as number, i = (P * (v.r as number) * (v.t as number)) / 100;
      return {
        rows: [{ label: "Simple interest", value: f.money(i), hl: true }, { label: "Total amount", value: f.money(P + i) }, { label: "Principal", value: f.money(P) }],
        chart: [{ label: "Principal", value: P, color: C1 }, { label: "Interest", value: i, color: C2 }],
        note: "Formula: I = P × R × T ÷ 100.",
      };
    },
  },

  fd: {
    money: true,
    fields: [
      { key: "p", label: "Deposit amount", type: "number", def: 100000, min: 1, max: 1e12, money: true },
      { key: "r", label: "Annual interest rate", type: "number", def: 6.5, min: 0, max: 100, step: 0.01, suffix: "%" },
      { key: "y", label: "Tenure (years)", type: "number", def: 5, min: 0.25, max: 50, step: 0.25 },
      { key: "n", label: "Compounding", type: "select", def: "4", choices: FREQ },
    ],
    compute: (v, f) => {
      const P = v.p as number, r = (v.r as number) / 100, y = v.y as number, n = Number(v.n);
      const A = (t: number) => P * Math.pow(1 + r / n, n * t);
      const total = A(y);
      const rowsT = Array.from({ length: Math.floor(y) }, (_, k) => [`${k + 1}`, f.money(A(k + 1)), f.money(A(k + 1) - P)]);
      return {
        rows: [{ label: "Maturity amount", value: f.money(total), hl: true }, { label: "Amount deposited", value: f.money(P) }, { label: "Interest earned", value: f.money(total - P) }],
        chart: [{ label: "Deposit", value: P, color: C1 }, { label: "Interest", value: total - P, color: C4 }],
        table: rowsT.length ? { title: "Value by year", head: ["Year", "Value", "Interest so far"], rows: rowsT } : undefined,
        note: "Before taxes. Check your bank's compounding and payout terms.",
      };
    },
  },

  mortgage: {
    money: true,
    fields: [
      { key: "price", label: "Home price", type: "number", def: 400000, min: 1, max: 1e12, money: true },
      { key: "down", label: "Down payment", type: "number", def: 80000, min: 0, max: 1e12, money: true },
      { key: "r", label: "Interest rate", type: "number", def: 6.5, min: 0, max: 100, step: 0.01, suffix: "%" },
      { key: "y", label: "Loan term (years)", type: "number", def: 30, min: 1, max: 50, int: true },
      { key: "tax", label: "Property tax (per year)", type: "number", def: 0, min: 0, max: 1e10, money: true },
      { key: "ins", label: "Home insurance (per year)", type: "number", def: 0, min: 0, max: 1e10, money: true },
    ],
    compute: (v, f) => {
      const loan = (v.price as number) - (v.down as number);
      if (loan <= 0) throw new Error("The down payment must be lower than the home price.");
      const n = (v.y as number) * 12, r = (v.r as number) / 1200;
      const pi = r === 0 ? loan / n : (loan * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      const tax = (v.tax as number) / 12, ins = (v.ins as number) / 12;
      return {
        rows: [
          { label: "Monthly payment", value: f.money(pi + tax + ins), hl: true },
          { label: "Principal & interest", value: f.money(pi) },
          { label: "Loan amount", value: f.money(loan) },
          { label: "Down payment", value: `${f.num(((v.down as number) / (v.price as number)) * 100, 1)}%` },
          { label: "Total interest", value: f.money(pi * n - loan) },
        ],
        chart: [{ label: "Principal & interest", value: pi, color: C1 }, { label: "Property tax", value: tax, color: C3 }, { label: "Insurance", value: ins, color: C4 }].filter((s) => s.value > 0),
        note: "Monthly breakdown shown in the chart. PMI and HOA fees are not included.",
      };
    },
  },

  bmi: {
    fields: [
      { key: "u", label: "Units", type: "select", def: "m", choices: [["m", "Metric (cm, kg)"], ["i", "Imperial (in, lb)"]] },
      { key: "h", label: (r) => (r.u === "i" ? "Height (inches)" : "Height (cm)"), type: "number", def: 170, min: 30, max: 300, step: 0.1 },
      { key: "w", label: (r) => (r.u === "i" ? "Weight (pounds)" : "Weight (kg)"), type: "number", def: 65, min: 2, max: 700, step: 0.1 },
    ],
    compute: (v, f) => {
      const metric = v.u === "m", h = v.h as number, w = v.w as number;
      if (!metric && h > 120) throw new Error("Height looks too large for inches (max 120).");
      const bmi = metric ? w / Math.pow(h / 100, 2) : (703 * w) / (h * h);
      const cat = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal weight" : bmi < 30 ? "Overweight" : "Obese";
      const wt = (b: number) => (metric ? b * Math.pow(h / 100, 2) : (b * h * h) / 703);
      const unit = metric ? "kg" : "lb";
      return {
        rows: [
          { label: "Your BMI", value: f.num(bmi, 1), hl: true },
          { label: "WHO category", value: cat, hl: true },
          { label: "Healthy weight range for your height", value: `${f.num(wt(18.5), 1)} – ${f.num(wt(24.9), 1)} ${unit}` },
        ],
        note: "BMI is a screening indicator, not a diagnosis. It doesn't distinguish muscle from fat and isn't suitable for children. Consult a health professional for advice.",
      };
    },
  },

  percentage: {
    fields: [
      { key: "m", label: "Calculation", type: "select", def: "of", choices: [["of", "What is X% of Y?"], ["pct", "X is what % of Y?"], ["chg", "Percent change from X to Y"]] },
      { key: "a", label: (r) => (r.m === "of" ? "Percentage (X%)" : r.m === "pct" ? "Number X" : "From (X)"), type: "number", def: 15, min: -1e12, max: 1e12, step: "any" as unknown as number },
      { key: "b", label: (r) => (r.m === "of" ? "Of number (Y)" : r.m === "pct" ? "Number Y" : "To (Y)"), type: "number", def: 200, min: -1e12, max: 1e12, step: "any" as unknown as number },
    ],
    compute: (v, f) => {
      const a = v.a as number, b = v.b as number;
      if (v.m === "of") return { rows: [{ label: `${f.num(a)}% of ${f.num(b)}`, value: f.num((a * b) / 100, 6), hl: true }], note: `Formula: ${f.num(b)} × ${f.num(a)} ÷ 100` };
      if (v.m === "pct") {
        if (b === 0) throw new Error("Y can't be zero.");
        return { rows: [{ label: `${f.num(a)} as a percentage of ${f.num(b)}`, value: `${f.num((a / b) * 100, 6)}%`, hl: true }], note: `Formula: ${f.num(a)} ÷ ${f.num(b)} × 100` };
      }
      if (a === 0) throw new Error("Percent change from 0 is undefined.");
      const c = ((b - a) / Math.abs(a)) * 100;
      return { rows: [{ label: c >= 0 ? "Percent increase" : "Percent decrease", value: `${f.num(Math.abs(c), 6)}%`, hl: true }, { label: "Difference", value: f.num(b - a, 6) }], note: `Formula: (${f.num(b)} − ${f.num(a)}) ÷ |${f.num(a)}| × 100` };
    },
  },

  age: {
    fields: [
      { key: "dob", label: "Date of birth", type: "date", def: "2000-01-01" },
      { key: "at", label: "Age at date", type: "date", def: "today" },
    ],
    compute: (v) => {
      const a = parseD(v.dob as string), b = parseD(v.at as string);
      if (b.t < a.t) throw new Error("The “age at” date must be on or after the date of birth.");
      const { y, m, d } = ymd(a, b);
      const days = Math.round((b.t - a.t) / DAY);
      let next = Date.UTC(b.y, a.m - 1, Math.min(a.d, dim(b.y, a.m)));
      if (next < b.t) next = Date.UTC(b.y + 1, a.m - 1, Math.min(a.d, dim(b.y + 1, a.m)));
      const untilNext = Math.round((next - b.t) / DAY);
      return {
        rows: [
          { label: "Age", value: `${plural(y, "year")}, ${plural(m, "month")}, ${plural(d, "day")}`, hl: true },
          { label: "Total months", value: String(y * 12 + m) },
          { label: "Total weeks", value: Math.floor(days / 7).toLocaleString() },
          { label: "Total days", value: days.toLocaleString() },
          { label: "Next birthday", value: untilNext === 0 ? "Today! 🎉" : `in ${plural(untilNext, "day")}` },
        ],
      };
    },
  },

  gst: taxCalculator("GST"),
  vat: taxCalculator("VAT"),

  discount: {
    money: true,
    fields: [
      { key: "p", label: "Original price", type: "number", def: 1000, min: 0, max: 1e12, money: true },
      { key: "d1", label: "Discount", type: "number", def: 20, min: 0, max: 100, step: 0.01, suffix: "%" },
      { key: "d2", label: "Additional discount (optional)", type: "number", def: 0, min: 0, max: 100, step: 0.01, suffix: "%", hint: "Applied after the first discount, e.g. a coupon." },
    ],
    compute: (v, f) => {
      const p = v.p as number, final = p * (1 - (v.d1 as number) / 100) * (1 - (v.d2 as number) / 100);
      return {
        rows: [{ label: "Final price", value: f.money(final), hl: true }, { label: "You save", value: f.money(p - final) }, { label: "Effective discount", value: p ? `${f.num(((p - final) / p) * 100, 2)}%` : "0%" }],
        chart: [{ label: "You pay", value: final, color: C1 }, { label: "You save", value: p - final, color: C3 }].filter((s) => s.value > 0),
      };
    },
  },

  tip: {
    money: true,
    fields: [
      { key: "b", label: "Bill amount", type: "number", def: 85, min: 0, max: 1e9, money: true },
      { key: "t", label: "Tip", type: "number", def: 15, min: 0, max: 100, step: 0.5, suffix: "%" },
      { key: "n", label: "Number of people", type: "number", def: 2, min: 1, max: 100, int: true },
    ],
    compute: (v, f) => {
      const b = v.b as number, tip = (b * (v.t as number)) / 100, total = b + tip, n = v.n as number;
      return {
        rows: [{ label: "Each person pays", value: f.money(total / n), hl: true }, { label: "Tip amount", value: f.money(tip) }, { label: "Total with tip", value: f.money(total) }, { label: "Tip per person", value: f.money(tip / n) }],
        chart: [{ label: "Bill", value: b, color: C1 }, { label: "Tip", value: tip, color: C2 }].filter((s) => s.value > 0),
      };
    },
  },

  datediff: {
    fields: [
      { key: "a", label: "Start date", type: "date", def: "today" },
      { key: "b", label: "End date", type: "date", def: "today+30" },
      { key: "inc", label: "Count end date?", type: "select", def: "no", choices: [["no", "No (exclude end date)"], ["yes", "Yes (include end date)"]] },
    ],
    compute: (v) => {
      let a = parseD(v.a as string), b = parseD(v.b as string);
      if (b.t < a.t) [a, b] = [b, a];
      const days = Math.round((b.t - a.t) / DAY) + (v.inc === "yes" ? 1 : 0);
      const { y, m, d } = ymd(a, b);
      return {
        rows: [
          { label: "Total days", value: days.toLocaleString(), hl: true },
          { label: "Weeks and days", value: `${plural(Math.floor(days / 7), "week")}, ${plural(days % 7, "day")}` },
          { label: "Years, months, days", value: `${plural(y, "year")}, ${plural(m, "month")}, ${plural(d, "day")}` },
          { label: "Total hours", value: (days * 24).toLocaleString() },
        ],
      };
    },
  },

  roi: {
    money: true,
    fields: [
      { key: "i", label: "Initial investment", type: "number", def: 10000, min: 0.01, max: 1e12, money: true },
      { key: "f", label: "Final value", type: "number", def: 15000, min: 0, max: 1e13, money: true },
      { key: "y", label: "Holding period (years)", type: "number", def: 3, min: 0.01, max: 100, step: 0.01 },
    ],
    compute: (v, f) => {
      const i = v.i as number, fin = v.f as number, y = v.y as number;
      const roi = ((fin - i) / i) * 100;
      const cagr = fin > 0 ? (Math.pow(fin / i, 1 / y) - 1) * 100 : -100;
      return {
        rows: [{ label: "Return on investment", value: `${f.num(roi, 2)}%`, hl: true }, { label: "Net profit / loss", value: f.money(fin - i) }, { label: "Annualized return (CAGR)", value: `${f.num(cagr, 2)}%`, hl: true }],
        note: "Fees, taxes and inflation are not included unless already reflected in the values entered.",
      };
    },
  },
};

/* ---------------- UI ---------------- */
function Donut({ data, fmt }: { data: Slice[]; fmt: (n: number) => string }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (!total) return null;
  const R = 52, C = 2 * Math.PI * R;
  let off = 0;
  return (
    <figure style={{ margin: 0, display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }} aria-label="Breakdown chart">
      <svg viewBox="0 0 140 140" width="150" height="150" role="img" aria-label={data.map((d) => `${d.label} ${Math.round((d.value / total) * 100)}%`).join(", ")}>
        <circle cx="70" cy="70" r={R} fill="none" stroke="var(--surface-2)" strokeWidth="22" />
        {data.map((d) => {
          const len = (d.value / total) * C;
          const el = <circle key={d.label} cx="70" cy="70" r={R} fill="none" stroke={d.color} strokeWidth="22" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-off} transform="rotate(-90 70 70)" />;
          off += len;
          return el;
        })}
      </svg>
      <figcaption style={{ display: "grid", gap: 8, fontSize: 14 }}>
        {data.map((d) => (
          <div key={d.label} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 12, height: 12, borderRadius: 4, background: d.color }} />
            <span>{d.label}: <strong style={{ color: "var(--heading)" }}>{fmt(d.value)}</strong> ({Math.round((d.value / total) * 100)}%)</span>
          </div>
        ))}
      </figcaption>
    </figure>
  );
}

export default function Calculator({ impl }: ToolProps) {
  const calc = calcs[impl.split(":")[1]];
  const [raw, setRaw] = useState<Raw>(() => Object.fromEntries((calc?.fields ?? []).map((f) => [f.key, f.type === "date" ? resolveDef(f.def) : String(f.def)])));
  const [cur, setCur] = useState(detectedCurrency);

  const fmt = useMemo<Fmt>(() => {
    const loc = navigator.language;
    const mf = new Intl.NumberFormat(loc, { style: "currency", currency: cur });
    return {
      money: (n) => mf.format(Number.isFinite(n) ? n : 0),
      num: (n, d = 4) => new Intl.NumberFormat(loc, { maximumFractionDigits: d }).format(n),
    };
  }, [cur]);

  const state = useMemo(() => {
    if (!calc) return { errors: {} as Record<string, string>, result: undefined, error: "Unknown calculator." };
    const errors: Record<string, string> = {};
    const vals: Vals = {};
    for (const f of calc.fields) {
      const s = raw[f.key];
      if (f.type === "select") { vals[f.key] = s; continue; }
      if (f.type === "date") {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(parseD(s).t)) errors[f.key] = "Enter a valid date.";
        vals[f.key] = s;
        continue;
      }
      const n = Number(s);
      if (s.trim() === "" || !Number.isFinite(n)) errors[f.key] = "Enter a number.";
      else if (f.min !== undefined && n < f.min) errors[f.key] = `Must be at least ${f.min}.`;
      else if (f.max !== undefined && n > f.max) errors[f.key] = `Must be at most ${f.max.toLocaleString("en-US")}.`;
      else if (f.int && !Number.isInteger(n)) errors[f.key] = "Must be a whole number.";
      vals[f.key] = n;
    }
    if (Object.keys(errors).length) return { errors, result: undefined, error: "" };
    try {
      return { errors, result: calc.compute(vals, fmt), error: "" };
    } catch (e) {
      return { errors, result: undefined, error: e instanceof Error ? e.message : "Calculation failed." };
    }
  }, [calc, raw, fmt]);

  if (!calc) return <ErrorBox message="Unknown calculator." />;
  const { result } = state;

  return (
    <div style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))", alignItems: "start" }}>
      <form className="stack" onSubmit={(e) => e.preventDefault()} aria-label="Calculator inputs" noValidate>
        {calc.money && (
          <Field label="Currency" htmlFor="currency">
            <select id="currency" className="select" value={cur} onChange={(e) => { setCur(e.target.value); try { localStorage.setItem("ilt_currency", e.target.value); } catch {} }}>
              {currencies.map(code => <option key={code} value={code}>{code} — {currencyNames.of(code)}</option>)}
            </select>
          </Field>
        )}
        {calc.fields.map((f) => {
          const id = `f-${f.key}`;
          const label = typeof f.label === "function" ? f.label(raw) : f.label;
          const err = state.errors[f.key];
          return (
            <Field key={f.key} label={label} htmlFor={id} error={err} hint={f.hint}>
              {f.type === "select" ? (
                <select id={id} className="select" value={raw[f.key]} onChange={(e) => setRaw((s) => ({ ...s, [f.key]: e.target.value }))}>
                  {f.choices!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              ) : f.type === "date" ? (
                <input id={id} type="date" className="input" value={raw[f.key]} aria-invalid={!!err} onChange={(e) => setRaw((s) => ({ ...s, [f.key]: e.target.value }))} />
              ) : (
                <div className="input-group">
                  <input id={id} type="number" inputMode="decimal" className={`input ${f.suffix ? "has-r" : ""}`} value={raw[f.key]} min={f.min} max={f.max} step={f.step ?? (f.int ? 1 : "any")} aria-invalid={!!err} onChange={(e) => setRaw((s) => ({ ...s, [f.key]: e.target.value }))} />
                  {f.suffix && <span className="affix r">{f.suffix}</span>}
                </div>
              )}
            </Field>
          );
        })}
      </form>

      <div className="stack" aria-live="polite">
        {state.error && <ErrorBox message={state.error} />}
        {!result && !state.error && <p className="field-hint">Fix the highlighted fields to see your result.</p>}
        {result && (
          <>
            <div className="stat-grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,200px),1fr))" }}>
              {result.rows.map((r) => <Stat key={r.label} label={r.label} value={r.value} hl={r.hl} />)}
            </div>
            {result.chart && <Donut data={result.chart} fmt={fmt.money} />}
            {result.note && <p className="field-hint" style={{ fontSize: 13.5 }}>{result.note}</p>}
          </>
        )}
      </div>

      {result?.table && (
        <div style={{ gridColumn: "1 / -1" }}>
          <h3 style={{ fontSize: 16, marginBottom: 10 }}>{result.table.title}</h3>
          <div className="table-wrap" style={{ maxHeight: 360, overflowY: "auto" }}>
            <table className="tbl">
              <thead><tr>{result.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
              <tbody>{result.table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
