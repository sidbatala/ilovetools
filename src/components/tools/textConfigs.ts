export type OptVal = string | number | boolean;
export type Opts = Record<string, OptVal>;
export interface Opt {
  key: string;
  label: string;
  type: "select" | "number" | "checkbox" | "text";
  choices?: [string, string][];
  def: OptVal;
  min?: number;
  max?: number;
  placeholder?: string;
}
export interface Stat { label: string; value: string | number; hl?: boolean }
export interface Out { text?: string; stats?: Stat[]; note?: string }
export interface TextConfig {
  placeholder: string;
  inputLabel?: string;
  outputLabel?: string;
  sample?: string;
  opts?: Opt[];
  run: (input: string, o: Opts) => Out;
  mono?: boolean;
  emptyOk?: boolean;
  ext?: string;
}

/* ---------------- helpers ---------------- */
const STOP = new Set(
  "a about above after again against all am an and any are aren't as at be because been before being below between both but by can can't cannot could couldn't did didn't do does doesn't doing don't down during each few for from further had hadn't has hasn't have haven't having he he'd he'll he's her here here's hers herself him himself his how how's i i'd i'll i'm i've if in into is isn't it it's its itself let's me more most mustn't my myself no nor not of off on once only or other ought our ours ourselves out over own same shan't she she'd she'll she's should shouldn't so some such than that that's the their theirs them themselves then there there's these they they'd they'll they're they've this those through to too under until up very was wasn't we we'd we'll we're we've were weren't what what's when when's where where's which while who who's whom why why's with won't would wouldn't you you'd you'll you're you've your yours yourself yourselves also just will one two may might much many us via per".split(
    " ",
  ),
);

const wordsOf = (t: string) => t.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? [];
const sentencesOf = (t: string) => (t.replace(/\s+/g, " ").trim().match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) ?? []).map((s) => s.trim()).filter(Boolean);
const lines = (t: string) => t.split(/\r?\n/);
const num = (v: OptVal) => (typeof v === "number" ? v : Number(v));
const bytes = (s: string) => new TextEncoder().encode(s).length;

function syllables(word: string) {
  let w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  return Math.max(1, (w.match(/[aeiouy]{1,2}/g) ?? []).length);
}

function toBase64(s: string) {
  const b = new TextEncoder().encode(s);
  let bin = "";
  for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(bin);
}
function fromBase64(s: string) {
  const bin = atob(s);
  const arr = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(arr);
}

function jsonParse(input: string): unknown {
  try {
    return JSON.parse(input);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Invalid JSON";
    const m = /position (\d+)/.exec(msg);
    if (m && !/line \d+/i.test(msg)) {
      const pos = Number(m[1]);
      const before = input.slice(0, pos).split("\n");
      throw new Error(`Invalid JSON: ${msg} (line ${before.length}, column ${before[before.length - 1].length + 1})`);
    }
    throw new Error(`Invalid JSON: ${msg}`);
  }
}
function sortKeys(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === "object") return Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys((v as Record<string, unknown>)[k])]));
  return v;
}

const MORSE: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--",
  N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
  "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "!": "-.-.--", "/": "-..-.", "(": "-.--.", ")": "-.--.-", "&": ".-...", ":": "---...",
  ";": "-.-.-.", "=": "-...-", "+": ".-.-.", "-": "-....-", _: "..--.-", '"': ".-..-.", "@": ".--.-.", "'": ".----.",
};
const MORSE_REV = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));

const HTML_NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", copy: "©", reg: "®", trade: "™", hellip: "…", mdash: "—", ndash: "–", euro: "€", pound: "£", yen: "¥", laquo: "«", raquo: "»" };

function parseCsv(text: string, d: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === d) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (q) throw new Error("Unclosed quote in CSV data.");
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

const DELIMS: [string, string][] = [[",", "Comma (,)"], [";", "Semicolon (;)"], ["\t", "Tab"], ["|", "Pipe (|)"]];
const ENC_DEC: Opt = { key: "mode", label: "Mode", type: "select", def: "enc", choices: [["enc", "Encode"], ["dec", "Decode"]] };

/* ---------------- configs ---------------- */
export const textConfigs: Record<string, TextConfig> = {
  "word-counter": {
    placeholder: "Type or paste your text here…",
    emptyOk: true,
    sample: "Online tools save time. They run in your browser, so there is nothing to install.\n\nTry editing this text to see the statistics change instantly.",
    run: (t) => {
      const w = t.trim() ? t.trim().split(/\s+/).length : 0;
      const sentences = t.trim() ? sentencesOf(t).length : 0;
      const paragraphs = t.trim() ? t.split(/\n\s*\n/).filter((p) => p.trim()).length : 0;
      const mins = (n: number) => (n === 0 ? "0 sec" : n < 1 ? `${Math.max(1, Math.round(n * 60))} sec` : `${Math.round(n * 10) / 10} min`);
      return {
        stats: [
          { label: "Words", value: w, hl: true },
          { label: "Characters", value: [...t].length, hl: true },
          { label: "Characters (no spaces)", value: [...t.replace(/\s/g, "")].length },
          { label: "Sentences", value: sentences },
          { label: "Paragraphs", value: paragraphs },
          { label: "Lines", value: t ? lines(t).length : 0 },
          { label: "Reading time", value: mins(w / 238) },
          { label: "Speaking time", value: mins(w / 150) },
        ],
      };
    },
  },

  "case-converter": {
    placeholder: "Enter the text you want to convert…",
    sample: "the quick brown fox jumps over the lazy dog. online tools are useful!",
    opts: [{
      key: "mode", label: "Convert to", type: "select", def: "title",
      choices: [["upper", "UPPERCASE"], ["lower", "lowercase"], ["title", "Title Case"], ["sentence", "Sentence case"], ["camel", "camelCase"], ["pascal", "PascalCase"], ["snake", "snake_case"], ["kebab", "kebab-case"], ["constant", "CONSTANT_CASE"], ["alt", "aLtErNaTiNg cAsE"]],
    }],
    run: (t, o) => {
      const split = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, "$1 $2").split(/[^\p{L}\p{N}]+/u).filter(Boolean).map((x) => x.toLowerCase());
      const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
      switch (o.mode) {
        case "upper": return { text: t.toUpperCase() };
        case "lower": return { text: t.toLowerCase() };
        case "title": return { text: t.toLowerCase().replace(/(^|[\s\-(\["'])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()) };
        case "sentence": return { text: t.toLowerCase().replace(/(^\s*|[.!?]\s+|\n\s*)(\p{L})/gu, (_, a, b) => a + b.toUpperCase()) };
        case "camel": return { text: lines(t).map((l) => split(l).map((w, i) => (i ? cap(w) : w)).join("")).join("\n") };
        case "pascal": return { text: lines(t).map((l) => split(l).map(cap).join("")).join("\n") };
        case "snake": return { text: lines(t).map((l) => split(l).join("_")).join("\n") };
        case "kebab": return { text: lines(t).map((l) => split(l).join("-")).join("\n") };
        case "constant": return { text: lines(t).map((l) => split(l).join("_").toUpperCase()).join("\n") };
        default: { let i = 0; return { text: [...t].map((c) => (/\p{L}/u.test(c) ? (i++ % 2 ? c.toUpperCase() : c.toLowerCase()) : c)).join("") }; }
      }
    },
  },

  "remove-duplicate-lines": {
    placeholder: "Paste a list, one item per line…",
    sample: "apple\nbanana\nApple\ncherry\nbanana\n\ncherry",
    opts: [
      { key: "cs", label: "Case sensitive", type: "checkbox", def: true },
      { key: "trim", label: "Trim whitespace before comparing", type: "checkbox", def: true },
      { key: "blank", label: "Remove empty lines", type: "checkbox", def: false },
    ],
    run: (t, o) => {
      const seen = new Set<string>();
      const out: string[] = [];
      let removed = 0;
      for (const l of lines(t)) {
        if (o.blank && !l.trim()) { removed++; continue; }
        let k = o.trim ? l.trim() : l;
        if (!o.cs) k = k.toLowerCase();
        if (seen.has(k)) removed++;
        else { seen.add(k); out.push(l); }
      }
      return { text: out.join("\n"), note: `Removed ${removed} duplicate line${removed === 1 ? "" : "s"}. ${out.length} line${out.length === 1 ? "" : "s"} remain.` };
    },
  },

  "sort-lines": {
    placeholder: "Paste lines to sort, one per line…",
    sample: "banana\nApple\ncherry\n10 items\n2 items",
    opts: [
      { key: "mode", label: "Sort by", type: "select", def: "alpha", choices: [["alpha", "Alphabetical"], ["numeric", "Numerical"], ["length", "Line length"], ["random", "Random shuffle"]] },
      { key: "dir", label: "Direction", type: "select", def: "asc", choices: [["asc", "Ascending (A→Z, 0→9)"], ["desc", "Descending (Z→A, 9→0)"]] },
      { key: "cs", label: "Case sensitive", type: "checkbox", def: false },
    ],
    run: (t, o) => {
      const arr = lines(t);
      if (o.mode === "random") {
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor((crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32) * (i + 1));
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return { text: arr.join("\n") };
      }
      const sign = o.dir === "desc" ? -1 : 1;
      const lead = (s: string) => { const m = /^\s*(-?\d+(?:\.\d+)?)/.exec(s); return m ? Number(m[1]) : NaN; };
      arr.sort((a, b) => {
        if (o.mode === "numeric") {
          const x = lead(a), y = lead(b);
          if (Number.isNaN(x) && Number.isNaN(y)) return a.localeCompare(b);
          if (Number.isNaN(x)) return 1;
          if (Number.isNaN(y)) return -1;
          return (x - y) * sign;
        }
        if (o.mode === "length") return (a.length - b.length) * sign;
        return a.localeCompare(b, undefined, { sensitivity: o.cs ? "variant" : "base", numeric: false }) * sign;
      });
      return { text: arr.join("\n") };
    },
  },

  "reverse-text": {
    placeholder: "Type or paste the text to reverse…",
    sample: "Hello world\nOnline tools",
    opts: [{ key: "mode", label: "Reverse", type: "select", def: "chars", choices: [["chars", "Characters"], ["words", "Word order (per line)"], ["lines", "Line order"]] }],
    run: (t, o) => {
      if (o.mode === "chars") return { text: Array.from(t).reverse().join("") };
      if (o.mode === "words") return { text: lines(t).map((l) => l.split(/\s+/).filter(Boolean).reverse().join(" ")).join("\n") };
      return { text: lines(t).reverse().join("\n") };
    },
  },

  "find-replace": {
    placeholder: "Paste the text to search…",
    sample: "The cat sat on the mat. Another cat watched the category list.",
    opts: [
      { key: "find", label: "Find", type: "text", def: "", placeholder: "Text or pattern to find" },
      { key: "rep", label: "Replace with", type: "text", def: "", placeholder: "Replacement" },
      { key: "cs", label: "Case sensitive", type: "checkbox", def: false },
      { key: "word", label: "Whole word", type: "checkbox", def: false },
      { key: "re", label: "Use regex", type: "checkbox", def: false },
    ],
    run: (t, o) => {
      const find = String(o.find);
      if (!find) return { text: t, note: "Enter the text to find above." };
      let src = o.re ? find : find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (o.word) src = `\\b(?:${src})\\b`;
      let re: RegExp;
      try { re = new RegExp(src, `g${o.cs ? "" : "i"}`); } catch (e) { throw new Error(`Invalid regular expression: ${e instanceof Error ? e.message : ""}`); }
      const count = Array.from(t.matchAll(re)).length;
      return { text: t.replace(re, o.re ? String(o.rep) : String(o.rep).replace(/\$/g, "$$$$")), note: `${count} replacement${count === 1 ? "" : "s"} made.` };
    },
  },

  "remove-extra-spaces": {
    placeholder: "Paste text with extra spaces or blank lines…",
    sample: "  This   text has    extra   spaces.  \n\n\n  And   blank   lines.   ",
    opts: [
      { key: "collapse", label: "Collapse repeated spaces", type: "checkbox", def: true },
      { key: "trim", label: "Trim each line", type: "checkbox", def: true },
      { key: "blank", label: "Remove blank lines", type: "checkbox", def: false },
      { key: "join", label: "Join lines into one paragraph", type: "checkbox", def: false },
    ],
    run: (t, o) => {
      let ls = lines(t);
      if (o.collapse) ls = ls.map((l) => l.replace(/[ \t\u00a0]+/g, " "));
      if (o.trim) ls = ls.map((l) => l.trim());
      if (o.blank) ls = ls.filter((l) => l.trim());
      else if (o.trim) ls = ls.join("\n").replace(/\n{3,}/g, "\n\n").split("\n");
      let text = ls.join(o.join ? " " : "\n");
      if (o.join && o.collapse) text = text.replace(/ {2,}/g, " ").trim();
      return { text, note: `Saved ${Math.max(0, t.length - text.length)} characters.` };
    },
  },

  "text-binary": {
    placeholder: "Enter text, or binary digits to decode…",
    sample: "Hello",
    mono: true,
    opts: [{ key: "mode", label: "Mode", type: "select", def: "enc", choices: [["enc", "Text → Binary"], ["dec", "Binary → Text"]] }],
    run: (t, o) => {
      if (o.mode === "enc") return { text: Array.from(new TextEncoder().encode(t), (b) => b.toString(2).padStart(8, "0")).join(" ") };
      const bits = t.replace(/\s+/g, "");
      if (!/^[01]+$/.test(bits)) throw new Error("Binary input may only contain 0, 1 and spaces.");
      if (bits.length % 8) throw new Error("Binary length must be a multiple of 8 bits.");
      const arr = Uint8Array.from(bits.match(/.{8}/g)!, (b) => parseInt(b, 2));
      try { return { text: new TextDecoder("utf-8", { fatal: true }).decode(arr) }; } catch { throw new Error("These bytes aren't valid UTF-8 text."); }
    },
  },

  morse: {
    placeholder: "Enter text, or Morse code to decode…",
    sample: "SOS help",
    mono: true,
    opts: [{ key: "mode", label: "Mode", type: "select", def: "enc", choices: [["enc", "Text → Morse"], ["dec", "Morse → Text"]] }],
    run: (t, o) => {
      if (o.mode === "enc") {
        const words = t.trim().toUpperCase().split(/\s+/).filter(Boolean);
        return {
          text: words.map((w) => Array.from(w).map((c) => { const m = MORSE[c]; if (!m) throw new Error(`Unsupported character “${c}” for Morse code.`); return m; }).join(" ")).join(" / "),
        };
      }
      if (/[^.\-/\s]/.test(t)) throw new Error("Morse input may only contain dots (.), dashes (-), spaces and slashes (/).");
      return {
        text: t.trim().split(/\s*\/\s*/).map((w) => w.trim().split(/\s+/).filter(Boolean).map((code) => { const c = MORSE_REV[code]; if (!c) throw new Error(`Unknown Morse sequence “${code}”.`); return c; }).join("")).join(" "),
      };
    },
  },

  "line-numbers": {
    placeholder: "Paste text to number…",
    sample: "First line\nSecond line\n\nFourth line",
    opts: [
      { key: "start", label: "Start at", type: "number", def: 1 },
      { key: "sep", label: "Separator", type: "text", def: ". " },
      { key: "pad", label: "Pad with zeros", type: "checkbox", def: false },
      { key: "skip", label: "Skip empty lines", type: "checkbox", def: false },
    ],
    run: (t, o) => {
      const start = Math.trunc(num(o.start));
      if (!Number.isFinite(start)) throw new Error("Start number must be a whole number.");
      const ls = lines(t);
      const width = o.pad ? String(start + ls.length).length : 0;
      let n = start;
      return { text: ls.map((l) => (o.skip && !l.trim() ? l : `${String(n++).padStart(width, "0")}${o.sep}${l}`)).join("\n") };
    },
  },

  "text-repeater": {
    placeholder: "Enter the text to repeat…",
    sample: "Hello!",
    opts: [
      { key: "n", label: "Repeat count", type: "number", def: 5, min: 1, max: 10000 },
      { key: "sep", label: "Separator", type: "select", def: " ", choices: [[" ", "Space"], ["\n", "New line"], [", ", "Comma"], ["", "None"]] },
    ],
    run: (t, o) => {
      const n = Math.trunc(num(o.n));
      if (!(n >= 1 && n <= 10000)) throw new Error("Repeat count must be between 1 and 10,000.");
      return { text: Array(n).fill(t).join(String(o.sep)) };
    },
  },

  "json-format": {
    placeholder: '{"name":"I Love Tools","tools":[1,2,3]}',
    sample: '{"name":"I Love Tools","tools":[{"id":"merge-pdf","popular":true},{"id":"emi-calculator","popular":true}],"free":true}',
    mono: true,
    ext: "json",
    opts: [
      { key: "indent", label: "Indentation", type: "select", def: "2", choices: [["2", "2 spaces"], ["4", "4 spaces"], ["tab", "Tab"]] },
      { key: "sort", label: "Sort keys A→Z", type: "checkbox", def: false },
    ],
    run: (t, o) => {
      let v = jsonParse(t);
      if (o.sort) v = sortKeys(v);
      return { text: JSON.stringify(v, null, o.indent === "tab" ? "\t" : Number(o.indent)), note: "✓ Valid JSON" };
    },
  },

  "json-minify": {
    placeholder: "Paste JSON to minify…",
    sample: '{\n  "name": "I Love Tools",\n  "tools": [\n    1,\n    2,\n    3\n  ]\n}',
    mono: true,
    ext: "json",
    run: (t) => {
      const text = JSON.stringify(jsonParse(t));
      const saved = bytes(t) - bytes(text);
      return { text, note: `✓ Valid JSON. ${bytes(t)} → ${bytes(text)} bytes (${saved > 0 ? `saved ${saved}` : "no whitespace to remove"}).` };
    },
  },

  base64: {
    placeholder: "Enter text, or a Base64 string to decode…",
    sample: "Hello, I Love Tools! ✓",
    mono: true,
    opts: [{ ...ENC_DEC }, { key: "url", label: "URL-safe variant", type: "checkbox", def: false }],
    run: (t, o) => {
      if (o.mode === "enc") {
        let b = toBase64(t);
        if (o.url) b = b.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
        return { text: b };
      }
      let s = t.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
      if (!/^[A-Za-z0-9+/]*={0,2}$/.test(s)) throw new Error("Input contains characters that aren't valid Base64.");
      while (s.length % 4) s += "=";
      try { return { text: fromBase64(s) }; } catch { throw new Error("This isn't valid Base64-encoded UTF-8 text."); }
    },
  },

  "url-encode": {
    placeholder: "Enter text or a URL…",
    sample: "https://example.com/search?q=online tools&lang=en",
    mono: true,
    opts: [{ ...ENC_DEC }, { key: "scope", label: "Scope", type: "select", def: "component", choices: [["component", "Component (query values)"], ["full", "Full URL"]] }],
    run: (t, o) => {
      try {
        if (o.mode === "enc") return { text: o.scope === "full" ? encodeURI(t) : encodeURIComponent(t) };
        return { text: o.scope === "full" ? decodeURI(t) : decodeURIComponent(t) };
      } catch { throw new Error("The input contains a malformed percent-encoded sequence."); }
    },
  },

  "html-entities": {
    placeholder: "Enter text or HTML…",
    sample: '<a href="/tools?x=1&y=2">Tom & Jerry\'s</a>',
    mono: true,
    opts: [{ ...ENC_DEC }],
    run: (t, o) => {
      if (o.mode === "enc") return { text: t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;") };
      return {
        text: t.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
          if (e[0] === "#") {
            const code = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
            try { return String.fromCodePoint(code); } catch { return m; }
          }
          return HTML_NAMED[e.toLowerCase()] ?? m;
        }),
      };
    },
  },

  "css-minify": {
    placeholder: "Paste CSS here…",
    sample: "/* Button styles */\n.btn {\n  color: #fff;\n  background: linear-gradient(90deg, #8b35f0, #d946ef);\n  padding: 10px 20px;\n}\n\n.btn:hover { opacity: .9; }",
    mono: true,
    ext: "css",
    run: (t) => {
      const strs: string[] = [];
      let s = t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(["'])(?:\\.|(?!\1)[^\\])*\1/g, (m) => { strs.push(m); return `\u0000${strs.length - 1}\u0000`; });
      s = s.replace(/\s+/g, " ").replace(/\s*([{}:;,>])\s*/g, "$1").replace(/;}/g, "}").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")").trim();
      s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => strs[Number(i)]);
      return { text: s, note: `${bytes(t)} → ${bytes(s)} bytes (${bytes(t) ? Math.round((1 - bytes(s) / bytes(t)) * 100) : 0}% smaller).` };
    },
  },

  "json-csv": {
    placeholder: '[{"name":"Ann","age":30},{"name":"Bob","age":25}]',
    sample: '[{"name":"Ann","city":"Paris, FR","age":30},{"name":"Bob","city":"Rome","age":25}]',
    mono: true,
    ext: "csv",
    opts: [{ key: "d", label: "Delimiter", type: "select", def: ",", choices: DELIMS }],
    run: (t, o) => {
      const v = jsonParse(t);
      const arr = (Array.isArray(v) ? v : [v]) as unknown[];
      if (!arr.length || arr.some((x) => x === null || typeof x !== "object" || Array.isArray(x))) throw new Error("Expected a JSON array of objects, e.g. [{\"a\":1}].");
      const d = String(o.d);
      const keys = Array.from(new Set(arr.flatMap((x) => Object.keys(x as object))));
      const esc = (val: unknown) => {
        const s = val === null || val === undefined ? "" : typeof val === "object" ? JSON.stringify(val) : String(val);
        return new RegExp(`["\\n\\r${d === "\t" ? "\\t" : d.replace(/[|\\]/g, "\\$&")}]`).test(s) ? `"${s.replace(/"/g, '""')}"` : s;
      };
      const rows = [keys.map(esc).join(d), ...arr.map((x) => keys.map((k) => esc((x as Record<string, unknown>)[k])).join(d))];
      return { text: rows.join("\n"), note: `${arr.length} row${arr.length === 1 ? "" : "s"}, ${keys.length} column${keys.length === 1 ? "" : "s"}.` };
    },
  },

  "csv-json": {
    placeholder: "name,age\nAnn,30\nBob,25",
    sample: 'name,city,age\nAnn,"Paris, FR",30\nBob,Rome,25',
    mono: true,
    ext: "json",
    opts: [
      { key: "d", label: "Delimiter", type: "select", def: ",", choices: DELIMS },
      { key: "types", label: "Detect types (numbers, booleans)", type: "checkbox", def: true },
    ],
    run: (t, o) => {
      const rows = parseCsv(t, String(o.d));
      if (rows.length < 2) throw new Error("Provide a header row and at least one data row.");
      const head = rows[0].map((h, i) => h.trim() || `column_${i + 1}`);
      const conv = (s: string): unknown => {
        if (!o.types) return s;
        if (/^-?\d+(\.\d+)?$/.test(s.trim())) return Number(s);
        if (/^(true|false)$/i.test(s.trim())) return s.trim().toLowerCase() === "true";
        if (s.trim() === "null") return null;
        return s;
      };
      const data = rows.slice(1).map((r) => Object.fromEntries(head.map((h, i) => [h, conv(r[i] ?? "")])));
      return { text: JSON.stringify(data, null, 2), note: `${data.length} object${data.length === 1 ? "" : "s"} created.` };
    },
  },

  "number-base": {
    placeholder: "Enter an integer, e.g. 255",
    sample: "255",
    mono: true,
    emptyOk: false,
    opts: [{ key: "from", label: "Input base", type: "select", def: "10", choices: [["2", "Binary (2)"], ["8", "Octal (8)"], ["10", "Decimal (10)"], ["16", "Hexadecimal (16)"]] }],
    run: (t, o) => {
      const base = Number(o.from);
      let s = t.trim().toLowerCase().replace(/[\s_]/g, "");
      const neg = s.startsWith("-");
      if (neg || s.startsWith("+")) s = s.slice(1);
      s = s.replace(/^0[xbo]/, "");
      const digits = "0123456789abcdef".slice(0, base);
      if (!s || [...s].some((c) => !digits.includes(c))) throw new Error(`“${t.trim()}” isn't a valid base-${base} integer.`);
      let n = BigInt(0);
      const B = BigInt(base);
      for (const c of s) n = n * B + BigInt(digits.indexOf(c));
      if (neg) n = -n;
      return { stats: [{ label: "Binary", value: n.toString(2) }, { label: "Octal", value: n.toString(8) }, { label: "Decimal", value: n.toString(10), hl: true }, { label: "Hexadecimal", value: n.toString(16).toUpperCase() }] };
    },
  },

  slug: {
    placeholder: "Enter a title, e.g. How to Merge PDF Files in 2025!",
    sample: "How to Merge PDF Files – Fast & Free in 2025!",
    opts: [
      { key: "sep", label: "Separator", type: "select", def: "-", choices: [["-", "Hyphen (-)"], ["_", "Underscore (_)"]] },
      { key: "stop", label: "Remove stop-words (a, the, of…)", type: "checkbox", def: false },
      { key: "max", label: "Max length (0 = unlimited)", type: "number", def: 0, min: 0, max: 200 },
    ],
    run: (t, o) => {
      const sep = String(o.sep);
      const max = Math.trunc(num(o.max)) || 0;
      if (max < 0) throw new Error("Max length can't be negative.");
      return {
        text: lines(t).map((l) => {
          let w = l.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").split(/[^a-z0-9]+/).filter(Boolean);
          if (o.stop) { const f = w.filter((x) => !STOP.has(x)); if (f.length) w = f; }
          let s = w.join(sep);
          if (max && s.length > max) s = s.slice(0, max).replace(new RegExp(`${sep}[^${sep}]*$`), "") || s.slice(0, max);
          return s;
        }).join("\n"),
      };
    },
  },

  "keyword-density": {
    placeholder: "Paste your article or page copy…",
    sample: "Free online tools help you work faster. Online tools for PDF files, image tools and text tools run directly in your browser, so online tools are private and quick.",
    opts: [
      { key: "mode", label: "Analyze", type: "select", def: "words", choices: [["words", "Single words"], ["phrases", "Two-word phrases"]] },
      { key: "min", label: "Minimum word length", type: "number", def: 3, min: 1, max: 20 },
      { key: "stop", label: "Ignore common stop-words", type: "checkbox", def: true },
      { key: "top", label: "Show top", type: "number", def: 15, min: 1, max: 100 },
    ],
    run: (t, o) => {
      const all = wordsOf(t);
      if (!all.length) return { stats: [] };
      const min = Math.max(1, Math.trunc(num(o.min)) || 1);
      const top = Math.min(100, Math.max(1, Math.trunc(num(o.top)) || 15));
      const ok = (w: string) => w.length >= min && !(o.stop && STOP.has(w));
      const counts = new Map<string, number>();
      if (o.mode === "words") all.forEach((w) => ok(w) && counts.set(w, (counts.get(w) ?? 0) + 1));
      else for (let i = 0; i < all.length - 1; i++) if (ok(all[i]) && ok(all[i + 1])) { const k = `${all[i]} ${all[i + 1]}`; counts.set(k, (counts.get(k) ?? 0) + 1); }
      const sorted = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, top);
      return {
        note: `${all.length} words analyzed · ${counts.size} unique ${o.mode === "words" ? "words" : "phrases"}.`,
        stats: sorted.map(([k, c], i) => ({ label: k, value: `${c}× · ${((c / all.length) * 100).toFixed(1)}%`, hl: i === 0 })),
      };
    },
  },

  "tweet-counter": {
    placeholder: "Write your post…",
    emptyOk: true,
    sample: "Check out these free online tools https://example.com/tools 🚀",
    run: (t) => {
      const urls = t.match(/https?:\/\/\S+/g) ?? [];
      const stripped = t.replace(/https?:\/\/\S+/g, "");
      let len = urls.length * 23;
      for (const ch of stripped) {
        const c = ch.codePointAt(0)!;
        len += (c <= 4351) || (c >= 8192 && c <= 8205) || (c >= 8208 && c <= 8223) || (c >= 8242 && c <= 8247) ? 1 : 2;
      }
      const left = 280 - len;
      return {
        stats: [
          { label: left >= 0 ? "Characters remaining" : "Characters over limit", value: Math.abs(left), hl: true },
          { label: "Weighted length (max 280)", value: len },
          { label: "Characters", value: [...t].length },
          { label: "Words", value: t.trim() ? t.trim().split(/\s+/).length : 0 },
          { label: "Links (23 each)", value: urls.length },
        ],
        note: left < 0 ? "Your post is over the 280-character limit." : undefined,
      };
    },
  },

  summarizer: {
    placeholder: "Paste an article or document (at least a few sentences)…",
    sample: "Browser-based tools process data on the user's device. This means files do not need to be uploaded to a server. As a result, processing is fast and private. Many people use browser tools to merge PDF files, compress images and count words. Developers also rely on them for formatting JSON and testing regular expressions. Because the tools run locally, they keep working even when the connection is slow. The main limitation is that very large files depend on the memory of the device. Overall, browser-based tools are a convenient way to finish everyday tasks quickly.",
    opts: [{ key: "n", label: "Sentences in summary", type: "number", def: 3, min: 1, max: 20 }],
    run: (t, o) => {
      const sents = sentencesOf(t);
      const n = Math.trunc(num(o.n));
      if (!(n >= 1 && n <= 20)) throw new Error("Choose between 1 and 20 sentences.");
      if (sents.length < 2) throw new Error("Enter at least two sentences to summarize.");
      const freq = new Map<string, number>();
      wordsOf(t).forEach((w) => !STOP.has(w) && w.length > 2 && freq.set(w, (freq.get(w) ?? 0) + 1));
      const scored = sents.map((s, i) => {
        const ws = wordsOf(s).filter((w) => !STOP.has(w) && w.length > 2);
        const sum = ws.reduce((a, w) => a + (freq.get(w) ?? 0), 0);
        return { i, s, score: ws.length ? (sum / Math.pow(ws.length, 0.8)) * (i === 0 ? 1.15 : 1) : 0 };
      });
      const pick = scored.sort((a, b) => b.score - a.score).slice(0, Math.min(n, sents.length)).sort((a, b) => a.i - b.i);
      const text = pick.map((p) => p.s).join(" ");
      return {
        text,
        stats: [{ label: "Original sentences", value: sents.length }, { label: "Summary sentences", value: pick.length }, { label: "Length reduction", value: `${Math.max(0, Math.round((1 - text.length / t.trim().length) * 100))}%`, hl: true }],
        note: "Extractive summary: sentences are selected from your text, not rewritten.",
      };
    },
  },

  "keyword-extractor": {
    placeholder: "Paste text to extract keywords from…",
    sample: "Image compression reduces file size. A good image compressor keeps image quality while reducing file size, so websites load faster. Compress images before uploading images to your website.",
    opts: [{ key: "n", label: "Number of keywords", type: "number", def: 10, min: 1, max: 50 }],
    run: (t, o) => {
      const n = Math.trunc(num(o.n));
      if (!(n >= 1 && n <= 50)) throw new Error("Choose between 1 and 50 keywords.");
      const score = new Map<string, { c: number; w: number }>();
      const add = (k: string, w: number) => { const e = score.get(k) ?? { c: 0, w }; e.c++; score.set(k, e); };
      for (const s of sentencesOf(t)) {
        const ws = wordsOf(s);
        ws.forEach((w) => !STOP.has(w) && w.length > 2 && add(w, 1));
        for (let len = 2; len <= 3; len++) for (let i = 0; i + len <= ws.length; i++) {
          const g = ws.slice(i, i + len);
          if (g.every((w) => !STOP.has(w) && w.length > 2)) add(g.join(" "), len);
        }
      }
      const ranked = [...score].filter(([k, v]) => (v.w === 1 ? v.c >= 1 : v.c >= 2)).map(([k, v]) => ({ k, c: v.c, s: v.c * (1 + (v.w - 1) * 0.6) })).sort((a, b) => b.s - a.s);
      const chosen: typeof ranked = [];
      for (const r of ranked) {
        if (chosen.some((c) => c.k.includes(r.k) && c.c >= r.c)) continue; // drop words fully covered by a phrase
        chosen.push(r);
        if (chosen.length >= n) break;
      }
      if (!chosen.length) throw new Error("No keywords found. Try a longer text.");
      return { text: chosen.map((c) => c.k).join(", "), stats: chosen.map((c, i) => ({ label: c.k, value: `${c.c}×`, hl: i === 0 })) };
    },
  },

  readability: {
    placeholder: "Paste English text (a few sentences or more)…",
    sample: "The cat sat on the mat. It was a sunny day, and the birds were singing. Everyone felt happy and relaxed.",
    run: (t) => {
      const ws = wordsOf(t).filter((w) => /[a-z]/.test(w));
      const sents = Math.max(1, sentencesOf(t).length);
      if (ws.length < 5) throw new Error("Enter at least 5 words for a meaningful score.");
      const syl = ws.reduce((a, w) => a + syllables(w), 0);
      const wps = ws.length / sents;
      const spw = syl / ws.length;
      const fre = 206.835 - 1.015 * wps - 84.6 * spw;
      const fk = 0.39 * wps + 11.8 * spw - 15.59;
      const label = fre >= 90 ? "Very easy" : fre >= 80 ? "Easy" : fre >= 70 ? "Fairly easy" : fre >= 60 ? "Plain English" : fre >= 50 ? "Fairly difficult" : fre >= 30 ? "Difficult" : "Very difficult";
      return {
        stats: [
          { label: "Flesch Reading Ease", value: fre.toFixed(1), hl: true },
          { label: "Reading level", value: label, hl: true },
          { label: "Flesch–Kincaid grade", value: Math.max(0, fk).toFixed(1) },
          { label: "Words", value: ws.length },
          { label: "Sentences", value: sents },
          { label: "Syllables (estimated)", value: syl },
          { label: "Avg words / sentence", value: wps.toFixed(1) },
          { label: "Avg syllables / word", value: spw.toFixed(2) },
        ],
        note: "Syllables are estimated with a heuristic, so scores are approximate. Formulas are calibrated for English.",
      };
    },
  },

  sentiment: {
    placeholder: "Paste a review, comment or message in English…",
    sample: "I love this product. The design is beautiful and it works great, but the battery life is not good and support was slow.",
    run: (t) => {
      const POS = "good great excellent amazing awesome wonderful fantastic love loved loves like liked happy glad pleased perfect best better beautiful nice fast easy helpful friendly useful reliable smooth recommend enjoy enjoyed fun brilliant superb outstanding impressive satisfied delightful positive success successful safe clean comfortable quick simple worth".split(" ");
      const NEG = "bad terrible awful horrible poor worst worse hate hated hates dislike angry sad disappointed disappointing slow broken useless difficult hard annoying boring ugly dirty unsafe expensive painful fail failed failure problem problems issue issues bug buggy confusing rude waste regret negative unhappy unreliable complicated mess lousy dreadful".split(" ");
      const P = new Set(POS), N = new Set(NEG);
      const NEGATE = new Set(["not", "no", "never", "hardly", "barely", "without", "isn't", "wasn't", "don't", "doesn't", "didn't", "can't", "won't", "aren't", "weren't", "couldn't", "wouldn't"]);
      const BOOST = new Set(["very", "really", "extremely", "so", "absolutely", "incredibly", "totally"]);
      const ws = wordsOf(t).map((w) => w.replace(/’/g, "'"));
      const pos: string[] = [], neg: string[] = [];
      let sp = 0, sn = 0;
      ws.forEach((w, i) => {
        const kind = P.has(w) ? 1 : N.has(w) ? -1 : 0;
        if (!kind) return;
        let weight = 1;
        let negated = false;
        for (let k = Math.max(0, i - 3); k < i; k++) { if (NEGATE.has(ws[k])) negated = true; if (BOOST.has(ws[k])) weight = 1.5; }
        const eff = negated ? -kind : kind;
        if (eff > 0) { sp += weight; pos.push(negated ? `not ${w}` : w); } else { sn += weight; neg.push(negated ? `not ${w}` : w); }
      });
      if (!ws.length) throw new Error("Enter some text to analyze.");
      const total = sp + sn;
      const score = total ? (sp - sn) / total : 0;
      const label = !total ? "Neutral" : score > 0.25 ? "Positive" : score < -0.25 ? "Negative" : "Mixed / neutral";
      return {
        stats: [
          { label: "Overall tone", value: label, hl: true },
          { label: "Score (−100 to 100)", value: Math.round(score * 100) },
          { label: "Positive words", value: pos.length },
          { label: "Negative words", value: neg.length },
        ],
        text: `Positive: ${pos.join(", ") || "—"}\nNegative: ${neg.join(", ") || "—"}`,
        note: "Lexicon-based estimate for English text. Sarcasm and context can mislead it.",
      };
    },
  },
};
