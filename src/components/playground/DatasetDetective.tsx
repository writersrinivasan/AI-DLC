"use client";

import { Eye, Loader2, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DATA_URL, type Row, loadCsv, mean, nums } from "@/lib/stats";

interface ColProfile {
  name: string;
  kind: "numeric" | "text";
  missing: number;
  unique: number;
  min?: number;
  max?: number;
  avg?: number;
  top?: [string, number][];
  corr?: number;
  flags: string[];
}

function pearson(x: number[], y: number[]) {
  const mx = mean(x);
  const my = mean(y);
  let n = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < x.length; i++) {
    n += (x[i] - mx) * (y[i] - my);
    dx += (x[i] - mx) ** 2;
    dy += (y[i] - my) ** 2;
  }
  return n / Math.sqrt(dx * dy);
}

function profile(columns: string[], rows: Row[]): ColProfile[] {
  return columns.map((c) => {
    const vals = rows.map((r) => r[c]);
    const present = vals.filter((v) => v !== "");
    const numeric = present.length > 0 && present.every((v) => !Number.isNaN(Number(v)));
    const p: ColProfile = {
      name: c,
      kind: numeric ? "numeric" : "text",
      missing: vals.length - present.length,
      unique: new Set(present).size,
      flags: [],
    };
    if (numeric) {
      const n = nums(rows, c);
      p.min = Math.min(...n);
      p.max = Math.max(...n);
      p.avg = mean(n);
      if (c !== "at_risk") {
        const pairs = rows.filter((r) => r[c] !== "");
        p.corr = pearson(
          pairs.map((r) => Number(r[c])),
          pairs.map((r) => Number(r.at_risk)),
        );
      }
    } else {
      const counts = new Map<string, number>();
      present.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1));
      p.top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
    }
    if (p.missing) p.flags.push("missing values");
    if (c.endsWith("_pct") && (p.min! < 0 || p.max! > 100)) p.flags.push("impossible values");
    if (c === "gender" && p.unique > 2) p.flags.push("dirty labels");
    if (c === "enrollment_date" && present.some((v) => v.includes("/")) && present.some((v) => v.includes("-"))) p.flags.push("mixed formats");
    if (p.corr !== undefined && Math.abs(p.corr) > 0.7) p.flags.push("suspiciously strong");
    if (c.endsWith("_id")) p.flags.push("identifier");
    return p;
  });
}

const TRAPS = [
  { id: "dupes", emoji: "👯", name: "Duplicate rows" },
  { id: "labels", emoji: "🔤", name: "Dirty category labels" },
  { id: "missing", emoji: "🕳️", name: "Missing values" },
  { id: "impossible", emoji: "💥", name: "Impossible numbers" },
  { id: "dates", emoji: "📅", name: "Mixed date formats" },
  { id: "leak", emoji: "🚰", name: "Target leakage" },
  { id: "id", emoji: "🪪", name: "Identifier column" },
];

export function DatasetDetective() {
  const [data, setData] = useState<{ columns: string[]; rows: Row[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [found, setFound] = useState<string[]>([]);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    loadCsv(DATA_URL).then(setData, (e) => setError(String(e)));
  }, []);

  const prof = useMemo(() => (data ? profile(data.columns, data.rows) : []), [data]);

  const evidence = useMemo(() => {
    if (!data) return {} as Record<string, string>;
    const keys = data.rows.map((r) => JSON.stringify(r));
    const dupes = keys.length - new Set(keys).size;
    const g = prof.find((p) => p.name === "gender");
    const missingCols = prof.filter((p) => p.missing).map((p) => `${p.name} (${p.missing})`);
    const att = nums(data.rows, "attendance_pct").filter((v) => v < 0 || v > 100);
    const slash = data.rows.filter((r) => r.enrollment_date.includes("/")).length;
    const leakMatch = data.rows.filter((r) => (Number(r.final_exam_score) < 50 ? "1" : "0") === r.at_risk).length / data.rows.length;
    return {
      dupes: `${dupes} exact duplicate rows → df.duplicated().sum()`,
      labels: `gender has ${g?.unique} spellings: ${g?.top?.map(([v]) => `"${v}"`).join(", ")}`,
      missing: `Missing in ${missingCols.join(", ")}`,
      impossible: `${att.length} attendance values outside 0–100: ${att.sort((a, b) => a - b).join(", ")}`,
      dates: `${slash} dates written DD/MM/YYYY, the rest YYYY-MM-DD`,
      leak: `final_exam_score < 50 reproduces at_risk for ${(leakMatch * 100).toFixed(1)}% of rows. It is only known after the term!`,
      id: `student_id has ${prof.find((p) => p.name === "student_id")?.unique} unique values: it identifies, it doesn't predict`,
    };
  }, [data, prof]);

  if (error) return <div className="card p-6 text-rose-600">{error}</div>;
  if (!data)
    return (
      <div className="card p-10 grid place-items-center text-indigo-900/60">
        <Loader2 className="animate-spin" /> Loading student_performance.csv…
      </div>
    );

  const shown = prof.filter((p) => p.name.includes(filter.toLowerCase()));
  const flagCount = prof.reduce((a, p) => a + p.flags.length, 0);

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-4 gap-3">
        {[
          ["Rows", data.rows.length, "from-orange-400 to-amber-300"],
          ["Columns", data.columns.length, "from-pink-500 to-rose-400"],
          ["At-risk rate", `${((nums(data.rows, "at_risk").filter((v) => v === 1).length / data.rows.length) * 100).toFixed(1)}%`, "from-violet-500 to-indigo-400"],
          ["Red flags", flagCount, "from-rose-500 to-red-400"],
        ].map(([l, v, c]) => (
          <div key={l as string} className={`rounded-3xl p-4 text-white bg-gradient-to-br ${c} shadow-lg`}>
            <div className="text-xs font-bold uppercase tracking-widest opacity-90">{l}</div>
            <div className="font-display text-3xl font-extrabold">{v}</div>
          </div>
        ))}
      </div>

      {/* TRAP HUNT */}
      <div className="card p-5 bg-gradient-to-br from-amber-50/90 to-pink-50/90">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-xl font-extrabold">🏁 Trap hunt: {found.length}/7 found</h3>
          <span className="text-sm text-indigo-950/70">Find it in the profile below first, then click to reveal the evidence.</span>
        </div>
        <div className="mt-3 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {TRAPS.map((t) => {
            const ok = found.includes(t.id);
            return (
              <button
                key={t.id}
                onClick={() => setFound(ok ? found.filter((f) => f !== t.id) : [...found, t.id])}
                className={`text-left rounded-2xl p-3 transition-all ${ok ? "bg-white ring-2 ring-emerald-400 shadow" : "bg-white/60 hover:bg-white"}`}
              >
                <div className="flex items-center gap-2 font-bold">
                  <span className="text-2xl">{t.emoji}</span> {t.name}
                  {ok && <span className="ml-auto text-emerald-500">✓</span>}
                </div>
                {ok && <div className="mt-1.5 text-xs text-indigo-950/80 animate-pop">{evidence[t.id]}</div>}
              </button>
            );
          })}
          {found.length === 7 && (
            <div className="rounded-2xl p-3 bg-gradient-to-br from-emerald-400 to-cyan-400 text-white font-display text-xl font-extrabold grid place-items-center animate-pop">
              🎉 All traps found!
            </div>
          )}
        </div>
      </div>

      {/* PROFILE */}
      <div className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-xl font-extrabold">🔬 Column profile (auto data dictionary)</h3>
          <label className="flex items-center gap-2 rounded-xl bg-violet-50 px-3 py-1.5">
            <Search size={15} className="text-violet-500" />
            <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="filter columns" className="bg-transparent outline-none text-sm" />
          </label>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-indigo-900/60">
                <th className="py-2 pr-3">Column</th>
                <th className="pr-3">Type</th>
                <th className="pr-3">Missing</th>
                <th className="pr-3">Unique</th>
                <th className="pr-3">Range / top values</th>
                <th className="pr-3">Corr. with at_risk</th>
                <th>Flags</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p.name} className={`border-t border-violet-50 ${p.flags.length ? "bg-rose-50/40" : ""}`}>
                  <td className="py-2 pr-3 font-mono font-semibold">{p.name}</td>
                  <td className="pr-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${p.kind === "numeric" ? "bg-sky-100 text-sky-700" : "bg-fuchsia-100 text-fuchsia-700"}`}>{p.kind}</span>
                  </td>
                  <td className="pr-3 tabular-nums">{p.missing ? <b className="text-rose-600">{p.missing}</b> : 0}</td>
                  <td className="pr-3 tabular-nums">{p.unique}</td>
                  <td className="pr-3 text-xs">
                    {p.kind === "numeric" ? (
                      <span className="tabular-nums">
                        {p.min} → <b className={p.max! > 100 && p.name.endsWith("_pct") ? "text-rose-600" : ""}>{p.max}</b> (mean {p.avg?.toFixed(1)})
                      </span>
                    ) : (
                      <span className="line-clamp-2">{p.top?.map(([v, n]) => `${v} (${n})`).join(", ")}</span>
                    )}
                  </td>
                  <td className="pr-3">
                    {p.corr !== undefined && (
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full ${Math.abs(p.corr) > 0.7 ? "bg-rose-500" : p.corr < 0 ? "bg-violet-400" : "bg-amber-400"}`}
                            style={{ width: `${Math.abs(p.corr) * 100}%` }}
                          />
                        </div>
                        <span className="tabular-nums text-xs">{p.corr.toFixed(2)}</span>
                      </div>
                    )}
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {p.flags.map((f) => (
                        <span key={f} className="rounded-full bg-rose-100 text-rose-700 px-2 py-0.5 text-[11px] font-bold whitespace-nowrap">
                          ⚠ {f}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* PREVIEW */}
      <div className="card p-5">
        <h3 className="font-display text-xl font-extrabold flex items-center gap-2">
          <Eye size={18} /> First 10 rows
        </h3>
        <div className="mt-3 overflow-x-auto">
          <table className="text-xs">
            <thead>
              <tr>
                {data.columns.map((c) => (
                  <th key={c} className="px-2 py-1.5 text-left font-mono bg-violet-50 whitespace-nowrap">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.rows.slice(0, 10).map((r, i) => (
                <tr key={i} className="border-t border-violet-50">
                  {data.columns.map((c) => {
                    const v = r[c];
                    const bad =
                      v === "" ||
                      (c === "attendance_pct" && (Number(v) > 100 || Number(v) < 0)) ||
                      (c === "gender" && !["M", "F"].includes(v)) ||
                      (c === "enrollment_date" && v.includes("/"));
                    return (
                      <td key={c} className={`px-2 py-1 whitespace-nowrap tabular-nums ${bad ? "bg-rose-100 text-rose-700 font-bold" : ""} ${c === "final_exam_score" ? "bg-amber-50" : ""}`}>
                        {v === "" ? "∅" : v}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
