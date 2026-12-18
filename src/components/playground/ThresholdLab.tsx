"use client";

import { useMemo, useState } from "react";
import { gauss, rng } from "@/lib/stats";

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

function simulate(n: number, prevalence: number, separation: number) {
  const r = rng(42);
  const out: { y: number; p: number }[] = [];
  for (let i = 0; i < n; i++) {
    const y = r() < prevalence ? 1 : 0;
    const z = (y ? separation / 2 : -separation / 2) + gauss(r) + Math.log(prevalence / (1 - prevalence));
    out.push({ y, p: sigmoid(z) });
  }
  return out;
}

function metricsAt(data: { y: number; p: number }[], t: number) {
  let tp = 0, fp = 0, tn = 0, fn = 0;
  for (const d of data) {
    if (d.p >= t) {
      if (d.y) tp++;
      else fp++;
    } else if (d.y) fn++;
    else tn++;
  }
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  return {
    tp, fp, tn, fn,
    precision, recall,
    f1: precision + recall ? (2 * precision * recall) / (precision + recall) : 0,
    accuracy: (tp + tn) / data.length,
    flagged: (tp + fp) / data.length,
  };
}

function auc(data: { y: number; p: number }[]) {
  const sorted = [...data].sort((a, b) => a.p - b.p);
  let rankSum = 0;
  let pos = 0;
  sorted.forEach((d, i) => {
    if (d.y) {
      rankSum += i + 1;
      pos++;
    }
  });
  const neg = data.length - pos;
  return (rankSum - (pos * (pos + 1)) / 2) / (pos * neg);
}

function Slider({ label, value, min, max, step, onChange, fmt, color }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; fmt: (v: number) => string; color: string }) {
  return (
    <label className="block">
      <div className="flex justify-between text-sm font-bold">
        <span>{label}</span>
        <span className={`rounded-lg px-2 tabular-nums ${color}`}>{fmt(value)}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full mt-1" />
    </label>
  );
}

export function ThresholdLab() {
  const [threshold, setThreshold] = useState(0.5);
  const [prevalence, setPrevalence] = useState(0.3);
  const [separation, setSeparation] = useState(2.1);
  const [costFN, setCostFN] = useState(10);
  const [costFP, setCostFP] = useState(1);

  const data = useMemo(() => simulate(600, prevalence, separation), [prevalence, separation]);
  const m = metricsAt(data, threshold);
  const A = useMemo(() => auc(data), [data]);
  const curve = useMemo(
    () => Array.from({ length: 99 }, (_, i) => (i + 1) / 100).map((t) => ({ t, ...metricsAt(data, t), cost: 0 })).map((c) => ({ ...c, cost: c.fn * costFN + c.fp * costFP })),
    [data, costFN, costFP],
  );
  const best = curve.reduce((a, b) => (b.cost < a.cost ? b : a));
  const cost = m.fn * costFN + m.fp * costFP;

  // score distribution histograms
  const bins = 25;
  const hist = (y: number) => {
    const h = new Array(bins).fill(0);
    data.filter((d) => d.y === y).forEach((d) => h[Math.min(bins - 1, Math.floor(d.p * bins))]++);
    return h;
  };
  const h0 = hist(0);
  const h1 = hist(1);
  const maxH = Math.max(...h0, ...h1);
  const W = 600, H = 200;

  return (
    <div className="grid xl:grid-cols-[340px_1fr] gap-5">
      <div className="card p-5 space-y-5">
        <h3 className="font-display text-xl font-extrabold">🎚️ Controls</h3>
        <Slider label="Decision threshold" value={threshold} min={0.01} max={0.99} step={0.01} onChange={setThreshold} fmt={(v) => v.toFixed(2)} color="bg-violet-100 text-violet-700" />
        <Slider label="At-risk prevalence" value={prevalence} min={0.05} max={0.6} step={0.01} onChange={setPrevalence} fmt={(v) => `${Math.round(v * 100)}%`} color="bg-pink-100 text-pink-700" />
        <Slider label="Model quality (class separation)" value={separation} min={0} max={5} step={0.1} onChange={setSeparation} fmt={() => `AUC ${A.toFixed(2)}`} color="bg-sky-100 text-sky-700" />
        <div className="rounded-2xl bg-amber-50 p-4 space-y-3">
          <div className="text-sm font-bold">💸 What does each error cost?</div>
          <Slider label="Missed at-risk student (FN)" value={costFN} min={1} max={30} step={1} onChange={setCostFN} fmt={(v) => `${v} pts`} color="bg-rose-100 text-rose-700" />
          <Slider label="Unneeded advisor call (FP)" value={costFP} min={1} max={30} step={1} onChange={setCostFP} fmt={(v) => `${v} pts`} color="bg-amber-100 text-amber-800" />
          <button onClick={() => setThreshold(best.t)} className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-white font-bold py-2 shadow">
            Snap to lowest-cost threshold ({best.t.toFixed(2)})
          </button>
        </div>
        <p className="text-xs text-indigo-950/60">600 simulated students (seeded, reproducible). In the lab you choose the threshold on out-of-fold predictions, never on the test set.</p>
      </div>

      <div className="space-y-5">
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            ["Recall", m.recall, "from-emerald-400 to-teal-500"],
            ["Precision", m.precision, "from-sky-400 to-indigo-500"],
            ["F1", m.f1, "from-violet-500 to-fuchsia-500"],
            ["Accuracy", m.accuracy, "from-slate-400 to-slate-500"],
            ["Flagged", m.flagged, "from-amber-400 to-orange-500"],
          ].map(([l, v, c]) => (
            <div key={l as string} className={`rounded-3xl p-4 text-white bg-gradient-to-br ${c} shadow-lg`}>
              <div className="text-xs font-bold uppercase tracking-widest opacity-90">{l}</div>
              <div className="font-display text-3xl font-extrabold tabular-nums">{((v as number) * 100).toFixed(0)}%</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-5">
          <div className="card p-5">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-lg font-extrabold">Predicted probability by true class</h3>
              <div className="flex gap-3 text-xs font-bold">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-sky-400" /> not at risk</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-pink-500" /> at risk</span>
              </div>
            </div>
            <svg viewBox={`0 0 ${W} ${H + 24}`} className="w-full mt-3">
              {h0.map((c, i) => (
                <rect key={`a${i}`} x={(i * W) / bins + 1} y={H - (c / maxH) * H} width={W / bins - 2} height={(c / maxH) * H} fill="#38bdf8" opacity={0.55} rx={2} />
              ))}
              {h1.map((c, i) => (
                <rect key={`b${i}`} x={(i * W) / bins + 1} y={H - (c / maxH) * H} width={W / bins - 2} height={(c / maxH) * H} fill="#ec4899" opacity={0.55} rx={2} />
              ))}
              <rect x={threshold * W} y={0} width={W - threshold * W} height={H} fill="#8b5cf6" opacity={0.07} />
              <line x1={threshold * W} x2={threshold * W} y1={0} y2={H} stroke="#7c3aed" strokeWidth={3} strokeDasharray="6 4" />
              <text x={Math.min(threshold * W + 6, W - 90)} y={16} fontSize={13} fontWeight={700} fill="#7c3aed">
                flag ≥ {threshold.toFixed(2)}
              </text>
              {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                <text key={t} x={t * W} y={H + 18} fontSize={11} textAnchor={t === 0 ? "start" : t === 1 ? "end" : "middle"} fill="#64748b">
                  {t}
                </text>
              ))}
            </svg>
          </div>

          <div className="card p-5">
            <h3 className="font-display text-lg font-extrabold">Confusion matrix</h3>
            <div className="mt-3 grid grid-cols-[auto_1fr_1fr] gap-2 text-center text-sm">
              <div />
              <div className="font-bold text-xs uppercase text-indigo-900/60">Pred: not at risk</div>
              <div className="font-bold text-xs uppercase text-indigo-900/60">Pred: at risk</div>
              <div className="font-bold text-xs uppercase text-indigo-900/60 self-center [writing-mode:vertical-rl] rotate-180">Actual: no</div>
              <Cell n={m.tn} label="TN" sub="correctly ignored" cls="from-sky-100 to-sky-200 text-sky-900" />
              <Cell n={m.fp} label="FP" sub={`${costFP} pt each`} cls="from-amber-100 to-amber-200 text-amber-900" />
              <div className="font-bold text-xs uppercase text-indigo-900/60 self-center [writing-mode:vertical-rl] rotate-180">Actual: yes</div>
              <Cell n={m.fn} label="FN" sub={`${costFN} pts each`} cls="from-rose-100 to-rose-200 text-rose-900" />
              <Cell n={m.tp} label="TP" sub="students helped" cls="from-emerald-100 to-emerald-200 text-emerald-900" />
            </div>
            <div className="mt-4 rounded-2xl bg-gradient-to-r from-amber-100 to-rose-100 p-3 text-center">
              <div className="text-xs font-bold uppercase">Total cost of errors</div>
              <div className="font-display text-3xl font-extrabold tabular-nums">{cost}</div>
              <div className="text-xs">lowest possible: {best.cost} at t = {best.t.toFixed(2)}</div>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-display text-lg font-extrabold">Precision / recall trade-off across thresholds</h3>
          <svg viewBox="0 0 600 180" className="w-full mt-2">
            {(["recall", "precision"] as const).map((k) => (
              <polyline
                key={k}
                fill="none"
                stroke={k === "recall" ? "#10b981" : "#6366f1"}
                strokeWidth={3}
                points={curve.map((c) => `${c.t * 600},${170 - c[k] * 160}`).join(" ")}
              />
            ))}
            <line x1={threshold * 600} x2={threshold * 600} y1={0} y2={170} stroke="#7c3aed" strokeDasharray="5 4" strokeWidth={2} />
            <line x1={best.t * 600} x2={best.t * 600} y1={0} y2={170} stroke="#f97316" strokeWidth={2} />
          </svg>
          <div className="flex flex-wrap gap-4 text-xs font-bold mt-1">
            <span className="text-emerald-600">━ recall</span>
            <span className="text-indigo-500">━ precision</span>
            <span className="text-violet-600">┅ your threshold</span>
            <span className="text-orange-500">━ lowest cost</span>
          </div>
        </div>

        <div className="rounded-3xl p-5 bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white">
          <b>🧪 Try this:</b> set prevalence to 30% and threshold to 0.5, and note accuracy. Now drag model quality to 0 (AUC 0.5). Accuracy still looks respectable (~60%) while recall
          collapses to about 20%. That is the <b>accuracy trap</b> from Module 1.
        </div>
      </div>
    </div>
  );
}

function Cell({ n, label, sub, cls }: { n: number; label: string; sub: string; cls: string }) {
  return (
    <div className={`rounded-2xl bg-gradient-to-br ${cls} p-3`}>
      <div className="text-xs font-extrabold">{label}</div>
      <div className="font-display text-3xl font-extrabold tabular-nums">{n}</div>
      <div className="text-[11px] opacity-80">{sub}</div>
    </div>
  );
}
