"use client";

import { Download, Loader2, Sparkles, Wand2 } from "lucide-react";
import { useState } from "react";
import { Markdown } from "@/components/Markdown";
import { CoachError, askCoach, openKeySettings } from "@/lib/coach";
import { useLocal } from "@/lib/useLocal";

const FIELDS = [
  { id: "problem", label: "Business problem", emoji: "💼", hint: "What decision is hard today? Who feels the pain?", color: "from-pink-500 to-rose-400" },
  { id: "users", label: "Users & action", emoji: "🧑‍🏫", hint: "Who sees the prediction, and what will they do differently?", color: "from-orange-400 to-amber-300" },
  { id: "task", label: "ML task type", emoji: "🧩", hint: "Binary classification? Regression? Ranking?", color: "from-lime-400 to-emerald-400" },
  { id: "target", label: "Target & prediction moment", emoji: "🎯", hint: "Exact label definition, unit of prediction, when the score is produced", color: "from-emerald-400 to-teal-500" },
  { id: "signals", label: "Signals available at prediction time", emoji: "📡", hint: "Which columns exist by then? Which would be leakage?", color: "from-cyan-400 to-sky-500" },
  { id: "metric", label: "Success metric & baseline", emoji: "📏", hint: "ML metric, business metric, the baseline to beat", color: "from-sky-500 to-indigo-500" },
  { id: "risks", label: "Risks: privacy, fairness, harm", emoji: "⚖️", hint: "Who could be hurt by errors? Mitigations?", color: "from-violet-500 to-purple-500" },
  { id: "human", label: "Human in the loop & 'is ML right?'", emoji: "🤝", hint: "Why not a simple rule? Who reviews the score?", color: "from-fuchsia-500 to-pink-500" },
] as const;

type Canvas = Record<(typeof FIELDS)[number]["id"], string>;
const EMPTY = Object.fromEntries(FIELDS.map((f) => [f.id, ""])) as Canvas;

const EXAMPLE: Canvas = {
  problem: "About 30% of students score below 50 in the final exam. Advisors only find out after results, when it is too late to help.",
  users: "Academic advisors get a weekly list of high-risk students and book a support meeting within 7 days.",
  task: "Binary classification with probability output",
  target: "at_risk = 1 if final_exam_score < 50. One row = one student in one semester. Score produced at week 7 after the midterm.",
  signals: "attendance, assignments submitted, quiz average, midterm, LMS logins, study hours, late submissions, program, study mode, job, scholarship. NOT final_exam_score (leakage) or student_id.",
  metric: "Recall ≥ 0.80 on at-risk students, precision ≥ 0.55, ROC-AUC ≥ 0.80. Baseline: rule 'midterm < 50' and 'flag nobody' (69% accuracy trap). Business: pass-rate uplift for contacted students.",
  risks: "Stigmatising students; unequal recall across gender or part-time students; personal data misuse. Mitigations: subgroup audit, supportive messaging, data minimisation, synthetic data for training.",
  human: "The score only prioritises advisor outreach; advisors decide. A single rule catches only ~50% of at-risk students, so ML adds value.",
};

export function FramingCanvas() {
  const [canvas, setCanvas] = useLocal<Canvas>("framing-canvas", EMPTY);
  const [review, setReview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filled = FIELDS.filter((f) => canvas[f.id]?.trim()).length;
  const markdown = `# Problem framing canvas\n\n${FIELDS.map((f) => `## ${f.emoji} ${f.label}\n${canvas[f.id] || "_(empty)_"}`).join("\n\n")}`;

  const runReview = async () => {
    setLoading(true);
    setError(null);
    setReview(null);
    try {
      const r = await askCoach({ messages: [{ role: "user", content: `Review my problem framing:\n\n${markdown}` }], mode: "framing_reviewer", module: 1 });
      setReview(r.answer);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      if (e instanceof CoachError && ["missing_key", "invalid_key", "bad_key"].includes(e.code ?? "")) openKeySettings();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="card p-5 flex flex-wrap items-center gap-3 justify-between">
        <div>
          <h3 className="font-display text-xl font-extrabold">🎯 Problem Framing Canvas</h3>
          <p className="text-sm text-indigo-950/70">Fill all 8 boxes as a team (12 min), then let the AI reviewer score it against the rubric. Saved in this browser automatically.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setCanvas(EXAMPLE)} className="rounded-xl bg-amber-100 text-amber-800 px-3 py-2 text-sm font-bold inline-flex items-center gap-1">
            <Wand2 size={15} /> Load example
          </button>
          <button onClick={() => setCanvas(EMPTY)} className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold">
            Clear
          </button>
          <button
            onClick={() => {
              const blob = new Blob([markdown], { type: "text/markdown" });
              const a = document.createElement("a");
              a.href = URL.createObjectURL(blob);
              a.download = "problem_framing_canvas.md";
              a.click();
            }}
            className="rounded-xl bg-sky-100 text-sky-800 px-3 py-2 text-sm font-bold inline-flex items-center gap-1"
          >
            <Download size={15} /> Export .md
          </button>
          <button
            onClick={runReview}
            disabled={loading || filled < 3}
            className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-violet-600 text-white px-4 py-2 text-sm font-bold inline-flex items-center gap-1.5 shadow-lg disabled:opacity-50"
          >
            {loading ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />} AI review ({filled}/8)
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
        {FIELDS.map((f) => (
          <div key={f.id} className="card overflow-hidden flex flex-col">
            <div className={`px-4 py-2.5 text-white font-bold bg-gradient-to-r ${f.color} flex items-center gap-2`}>
              <span className="text-lg">{f.emoji}</span> {f.label}
            </div>
            <textarea
              value={canvas[f.id] ?? ""}
              onChange={(e) => setCanvas({ ...canvas, [f.id]: e.target.value })}
              placeholder={f.hint}
              rows={6}
              className="flex-1 p-4 text-sm bg-transparent outline-none resize-none placeholder:text-indigo-900/35"
            />
          </div>
        ))}
      </div>

      {error && <div className="card p-4 text-rose-700 bg-rose-50">⚠️ {error}</div>}
      {review && (
        <div className="card p-6 animate-pop">
          <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-fuchsia-600">
            <Sparkles size={16} /> Framing Reviewer · LangGraph + Groq
          </div>
          <div className="mt-2">
            <Markdown>{review}</Markdown>
          </div>
          <p className="mt-4 text-xs text-indigo-950/60">AI feedback can be wrong. Discuss it as a team and keep only what you can justify.</p>
        </div>
      )}
    </div>
  );
}
