"use client";

import { Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CATEGORICAL, DATA_URL, NEW_URL, NUMERIC, type Row, cleanNums, gauss, histogram, loadCsv, mean, psi, rng } from "@/lib/stats";

const status = (v: number) =>
  v > 0.25 ? { label: "significant", color: "#ef4444", bg: "bg-rose-100 text-rose-700", dot: "🔴" } : v > 0.1 ? { label: "moderate", color: "#f59e0b", bg: "bg-amber-100 text-amber-800", dot: "🟡" } : { label: "stable", color: "#10b981", bg: "bg-emerald-100 text-emerald-700", dot: "🟢" };

const dedupe = (rows: Row[]) => [...new Map(rows.map((r) => [JSON.stringify(r), r])).values()];

export function DriftRadar() {
  const [ref, setRef] = useState<Row[] | null>(null);
  const [cur, setCur] = useState<Row[] | null>(null);
  const [mode, setMode] = useState<"semester" | "inject">("semester");
  const [feature, setFeature] = useState("attendance_pct");
  const [shift, setShift] = useState(-10);
  const [noise, setNoise] = useState(0);

  useEffect(() => {
    Promise.all([loadCsv(DATA_URL), loadCsv(NEW_URL)]).then(([a, b]) => {
      setRef(dedupe(a.rows));
      setCur(b.rows);
    });
  }, []);

  const table = useMemo(() => {
    if (!ref || !cur) return [];
    return NUMERIC.map((c) => {
      const e = cleanNums(ref, c);
      let a = cleanNums(cur, c);
      if (mode === "inject") {
        const r = rng(7);
        a = c === feature ? e.map((x) => x + shift + noise * gauss(r)) : e;
      }
      return { col: c, psi: psi(e, a), refMean: mean(e), curMean: mean(a), e, a };
    }).sort((x, y) => y.psi - x.psi);
  }, [ref, cur, mode, feature, shift, noise]);

  if (!ref || !cur)
    return (
      <div className="card p-10 grid place-items-center text-indigo-900/60">
        <Loader2 className="animate-spin" /> Loading training data and new semester…
      </div>
    );

  const sel = table.find((t) => t.col === feature) ?? table[0];
  const lo = Math.min(...sel.e, ...sel.a);
  const hi = Math.max(...sel.e, ...sel.a);
  const he = histogram(sel.e, lo, hi, 24);
  const ha = histogram(sel.a, lo, hi, 24);
  const maxH = Math.max(...he, ...ha);
  const W = 600, H = 190;
  const significant = table.filter((t) => t.psi > 0.25);

  const catCompare = (col: string) => {
    const vals = [...new Set([...ref.map((r) => r[col]), ...cur.map((r) => r[col])])];
    return vals.map((v) => ({
      v,
      ref: ref.filter((r) => r[col] === v).length / ref.length,
      cur: mode === "inject" ? ref.filter((r) => r[col] === v).length / ref.length : cur.filter((r) => r[col] === v).length / cur.length,
      unseen: !ref.some((r) => r[col] === v),
    }));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          ["semester", "📅 Real new-semester batch"],
          ["inject", "💉 Drift injector (make your own)"],
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setMode(id as typeof mode)}
            className={`rounded-2xl px-4 py-2.5 font-bold text-sm ${mode === id ? "bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-lg" : "bg-white shadow-sm"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === "inject" && (
        <div className="card p-5 grid md:grid-cols-3 gap-5 items-end bg-gradient-to-br from-cyan-50/90 to-emerald-50/90">
          <label className="block text-sm font-bold">
            Feature to drift
            <select value={feature} onChange={(e) => setFeature(e.target.value)} className="mt-1 w-full rounded-xl border border-cyan-200 bg-white px-3 py-2">
              {NUMERIC.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-bold">
            Shift: <span className="tabular-nums">{shift > 0 ? "+" : ""}{shift}</span>
            <input type="range" min={-30} max={30} step={1} value={shift} onChange={(e) => setShift(Number(e.target.value))} className="w-full" />
          </label>
          <label className="block text-sm font-bold">
            Extra noise (σ): <span className="tabular-nums">{noise}</span>
            <input type="range" min={0} max={20} step={1} value={noise} onChange={(e) => setNoise(Number(e.target.value))} className="w-full" />
          </label>
          <p className="md:col-span-3 text-sm text-indigo-950/70">
            How large a shift does it take before PSI crosses 0.10 (moderate) and 0.25 (significant)? Compare a shift in <b>attendance_pct</b> with the same shift in <b>age</b>.
          </p>
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_1.3fr] gap-5">
        <div className="card p-5">
          <h3 className="font-display text-lg font-extrabold">📡 PSI per feature</h3>
          <p className="text-xs text-indigo-950/60">PSI &lt; 0.10 stable · 0.10–0.25 moderate · &gt; 0.25 significant. Click a row to inspect.</p>
          <div className="mt-3 space-y-1.5">
            {table.map((t) => {
              const s = status(t.psi);
              return (
                <button key={t.col} onClick={() => setFeature(t.col)} className={`w-full flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm ${feature === t.col ? "bg-violet-50 ring-1 ring-violet-200" : "hover:bg-slate-50"}`}>
                  <span className="w-44 text-left font-mono text-xs font-semibold truncate">{t.col}</span>
                  <div className="flex-1 h-3 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${Math.min(100, (t.psi / 2) * 100)}%`, background: s.color }} />
                  </div>
                  <span className="w-12 text-right tabular-nums font-bold text-xs">{t.psi.toFixed(2)}</span>
                  <span className="w-5">{s.dot}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <h3 className="font-display text-lg font-extrabold font-mono">{sel.col}</h3>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${status(sel.psi).bg}`}>
              PSI {sel.psi.toFixed(3)} · {status(sel.psi).label}
            </span>
          </div>
          <svg viewBox={`0 0 ${W} ${H + 22}`} className="w-full mt-3">
            {he.map((v, i) => (
              <rect key={`e${i}`} x={(i * W) / 24 + 1} y={H - (v / maxH) * H} width={W / 24 - 2} height={(v / maxH) * H} fill="#8b5cf6" opacity={0.5} rx={2} />
            ))}
            {ha.map((v, i) => (
              <rect key={`a${i}`} x={(i * W) / 24 + 1} y={H - (v / maxH) * H} width={W / 24 - 2} height={(v / maxH) * H} fill="#f97316" opacity={0.5} rx={2} />
            ))}
            <text x={0} y={H + 16} fontSize={11} fill="#64748b">{lo.toFixed(0)}</text>
            <text x={W} y={H + 16} fontSize={11} fill="#64748b" textAnchor="end">{hi.toFixed(0)}</text>
          </svg>
          <div className="mt-2 flex flex-wrap gap-4 text-sm">
            <span className="flex items-center gap-1.5 font-bold"><span className="w-3 h-3 rounded bg-violet-500" /> training (mean {sel.refMean.toFixed(1)})</span>
            <span className="flex items-center gap-1.5 font-bold"><span className="w-3 h-3 rounded bg-orange-500" /> {mode === "inject" ? "simulated" : "new semester"} (mean {sel.curMean.toFixed(1)})</span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card p-5">
          <h3 className="font-display text-lg font-extrabold">🏷️ Categorical drift: program</h3>
          <div className="mt-3 space-y-2">
            {catCompare("program").map((c) => (
              <div key={c.v} className="text-sm">
                <div className="flex justify-between font-semibold">
                  <span>
                    {c.v} {c.unseen && <span className="ml-1 rounded-full bg-rose-500 text-white text-[10px] px-2 py-0.5">UNSEEN IN TRAINING</span>}
                  </span>
                  <span className="tabular-nums text-xs">{(c.ref * 100).toFixed(0)}% → {(c.cur * 100).toFixed(0)}%</span>
                </div>
                <div className="flex gap-1 mt-1">
                  <div className="h-2.5 rounded-full bg-violet-400" style={{ width: `${c.ref * 100}%` }} />
                </div>
                <div className="flex gap-1 mt-0.5">
                  <div className={`h-2.5 rounded-full ${c.unseen ? "bg-rose-500" : "bg-orange-400"}`} style={{ width: `${c.cur * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-indigo-950/60 mt-3">Other categoricals checked: {CATEGORICAL.slice(1).join(", ")}.</p>
        </div>

        <div className={`rounded-3xl p-6 text-white shadow-xl bg-gradient-to-br ${significant.length ? "from-rose-500 via-pink-500 to-orange-400" : "from-emerald-500 to-cyan-500"}`}>
          <div className="text-sm font-bold uppercase tracking-widest opacity-90">Monitoring verdict</div>
          <div className="font-display text-4xl font-extrabold mt-1">{significant.length ? "INVESTIGATE 🔎" : "ALL GOOD ✅"}</div>
          <ul className="mt-3 space-y-1.5 text-sm">
            {significant.map((t) => (
              <li key={t.col}>
                🔴 <b>{t.col}</b>: PSI {t.psi.toFixed(2)} (mean {t.refMean.toFixed(1)} → {t.curMean.toFixed(1)})
              </li>
            ))}
            {mode === "semester" && <li>🏷️ New category &ldquo;Data Science&rdquo; → the API rejects it with 422</li>}
          </ul>
          <p className="mt-4 text-sm bg-white/20 rounded-2xl p-3">
            Drift alone is not a retraining trigger. Check <b>live recall</b> once labels arrive (Lab 7 shows recall falling from ≈0.81 to ≈0.72), and check whether the drifted features matter to the model.
          </p>
        </div>
      </div>
    </div>
  );
}
