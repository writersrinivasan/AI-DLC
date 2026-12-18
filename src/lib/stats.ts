export type Row = Record<string, string>;

export const DATA_URL = "/starter-kit/aidlc-starter-kit/data/student_performance.csv";
export const NEW_URL = "/starter-kit/aidlc-starter-kit/data/new_semester_batch.csv";

export const NUMERIC = [
  "age",
  "attendance_pct",
  "assignments_submitted_pct",
  "avg_quiz_score",
  "midterm_score",
  "lms_logins_per_week",
  "hours_studied_per_week",
  "late_submissions",
  "distance_from_campus_km",
];
export const CATEGORICAL = ["program", "study_mode", "has_part_time_job", "scholarship"];

// The workshop CSVs contain no quoted commas, so a simple split is enough.
export function parseCsv(text: string): { columns: string[]; rows: Row[] } {
  const lines = text.trim().split(/\r?\n/);
  const columns = lines[0].split(",");
  const rows = lines.slice(1).map((l) => {
    const cells = l.split(",");
    return Object.fromEntries(columns.map((c, i) => [c, cells[i] ?? ""]));
  });
  return { columns, rows };
}

export async function loadCsv(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load ${url}`);
  return parseCsv(await res.text());
}

export const nums = (rows: Row[], col: string) => rows.map((r) => r[col]).filter((v) => v !== "" && v !== undefined).map(Number).filter((v) => !Number.isNaN(v));

export function quantile(sorted: number[], q: number) {
  if (!sorted.length) return NaN;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

export const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / (a.length || 1);

/** Clean like features.clean(): impossible attendance → NaN (excluded). */
export function cleanNums(rows: Row[], col: string) {
  const v = nums(rows, col);
  return col === "attendance_pct" ? v.filter((x) => x >= 0 && x <= 100) : v;
}

/** Population Stability Index with quantile bins from the reference sample (same as the Day 3 notebook). */
export function psi(expected: number[], actual: number[], bins = 10) {
  const s = [...expected].sort((a, b) => a - b);
  const edges = [...new Set(Array.from({ length: bins + 1 }, (_, i) => quantile(s, i / bins)))];
  edges[0] = -Infinity;
  edges[edges.length - 1] = Infinity;
  const hist = (arr: number[]) => {
    const h = new Array(edges.length - 1).fill(0);
    for (const x of arr) {
      for (let i = 0; i < edges.length - 1; i++) {
        if (x >= edges[i] && (x < edges[i + 1] || (i === edges.length - 2 && x <= edges[i + 1]))) {
          h[i]++;
          break;
        }
      }
    }
    return h.map((c) => Math.max(c / arr.length, 1e-4));
  };
  const e = hist(expected);
  const a = hist(actual);
  return e.reduce((sum, ei, i) => sum + (a[i] - ei) * Math.log(a[i] / ei), 0);
}

export function histogram(values: number[], min: number, max: number, bins = 20) {
  const w = (max - min) / bins || 1;
  const h = new Array(bins).fill(0);
  for (const v of values) h[Math.min(bins - 1, Math.max(0, Math.floor((v - min) / w)))]++;
  return h.map((c) => c / (values.length || 1));
}

/** Deterministic pseudo-random generator (mulberry32) for reproducible simulations. */
export function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gauss(r: () => number) {
  const u = 1 - r();
  const v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
