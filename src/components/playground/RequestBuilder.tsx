"use client";

import { useState } from "react";
import { CodeBlock } from "@/components/CodeBlock";

type Spec = { name: string; kind: "int" | "float" | "enum"; required: boolean; min?: number; max?: number; options?: string[] };

// Mirrors the Pydantic schema in api/main.py so learners can predict the API's behaviour.
const SPEC: Spec[] = [
  { name: "age", kind: "int", required: true, min: 15, max: 80 },
  { name: "attendance_pct", kind: "float", required: true, min: 0, max: 100 },
  { name: "assignments_submitted_pct", kind: "float", required: true, min: 0, max: 100 },
  { name: "avg_quiz_score", kind: "float", required: true, min: 0, max: 100 },
  { name: "midterm_score", kind: "float", required: false, min: 0, max: 100 },
  { name: "lms_logins_per_week", kind: "int", required: true, min: 0, max: 100 },
  { name: "hours_studied_per_week", kind: "float", required: false, min: 0, max: 100 },
  { name: "late_submissions", kind: "int", required: true, min: 0, max: 50 },
  { name: "distance_from_campus_km", kind: "float", required: true, min: 0, max: 500 },
  { name: "program", kind: "enum", required: true, options: ["Arts", "Business", "Engineering", "Science"] },
  { name: "study_mode", kind: "enum", required: true, options: ["Full-time", "Part-time"] },
  { name: "has_part_time_job", kind: "enum", required: true, options: ["Yes", "No"] },
  { name: "scholarship", kind: "enum", required: true, options: ["Yes", "No"] },
];

type Form = Record<string, string>;
const VALID: Form = {
  age: "20", attendance_pct: "62.5", assignments_submitted_pct: "58", avg_quiz_score: "48.5", midterm_score: "41",
  lms_logins_per_week: "2", hours_studied_per_week: "5.5", late_submissions: "4", distance_from_campus_km: "18.2",
  program: "Engineering", study_mode: "Full-time", has_part_time_job: "Yes", scholarship: "No",
};
const PRESETS: { label: string; form: Form; leak?: boolean }[] = [
  { label: "✅ Valid", form: VALID },
  { label: "❌ Invalid (sample_invalid.json)", form: { ...VALID, age: "twenty", attendance_pct: "150", lms_logins_per_week: "-3", midterm_score: "", hours_studied_per_week: "", study_mode: "Weekends", has_part_time_job: "Maybe" } },
  { label: "🚰 Leakage field", form: VALID, leak: true },
  { label: "🆕 Unknown program", form: { ...VALID, program: "Data Science" } },
  { label: "🕳️ Missing midterm (week 3)", form: { ...VALID, midterm_score: "" } },
];

function build(form: Form, leak: boolean) {
  const payload: Record<string, unknown> = {};
  for (const s of SPEC) {
    const raw = (form[s.name] ?? "").trim();
    if (raw === "") continue;
    payload[s.name] = s.kind === "enum" || Number.isNaN(Number(raw)) ? raw : Number(raw);
  }
  if (leak) payload.final_exam_score = 35;
  return payload;
}

function validate(payload: Record<string, unknown>) {
  const errors: { loc: string; msg: string }[] = [];
  for (const s of SPEC) {
    const v = payload[s.name];
    if (v === undefined) {
      if (s.required) errors.push({ loc: s.name, msg: "Field required" });
      continue;
    }
    if (s.kind === "enum") {
      if (s.name === "program") {
        if (!s.options!.includes(String(v))) errors.push({ loc: s.name, msg: `Value error, unknown program '${v}'. Model v1 was trained on ${JSON.stringify(s.options)}` });
      } else if (!s.options!.includes(String(v))) errors.push({ loc: s.name, msg: `Input should be ${s.options!.map((o) => `'${o}'`).join(" or ")}` });
      continue;
    }
    if (typeof v !== "number") {
      errors.push({ loc: s.name, msg: `Input should be a valid ${s.kind === "int" ? "integer" : "number"}, unable to parse string` });
      continue;
    }
    if (s.kind === "int" && !Number.isInteger(v)) errors.push({ loc: s.name, msg: "Input should be a valid integer, got a number with a fractional part" });
    if (s.min !== undefined && v < s.min) errors.push({ loc: s.name, msg: `Input should be greater than or equal to ${s.min}` });
    if (s.max !== undefined && v > s.max) errors.push({ loc: s.name, msg: `Input should be less than or equal to ${s.max}` });
  }
  for (const k of Object.keys(payload)) if (!SPEC.some((s) => s.name === k)) errors.push({ loc: k, msg: "Extra inputs are not permitted" });
  return errors;
}

export function RequestBuilder() {
  const [form, setForm] = useState<Form>(VALID);
  const [leak, setLeak] = useState(false);
  const payload = build(form, leak);
  const errors = validate(payload);
  const json = JSON.stringify(payload, null, 2);
  const curl = `curl -s -X POST http://localhost:8000/predict -H "Content-Type: application/json" -d '${JSON.stringify(payload)}'`;

  return (
    <div className="space-y-5">
      <div className="card p-5">
        <h3 className="font-display text-xl font-extrabold">🚀 API Request Builder</h3>
        <p className="text-sm text-indigo-950/70">Build a /predict request and see what the Pydantic schema in <code>api/main.py</code> will do with it, before you run curl. Then run it for real in Lab 6.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => {
                setForm(p.form);
                setLeak(Boolean(p.leak));
              }}
              className="rounded-xl bg-gradient-to-r from-cyan-50 to-blue-50 ring-1 ring-cyan-200 px-3 py-1.5 text-sm font-bold hover:ring-cyan-400"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-5">
        <div className="card p-5">
          <div className="grid sm:grid-cols-2 gap-3">
            {SPEC.map((s) => {
              const err = errors.find((e) => e.loc === s.name);
              return (
                <label key={s.name} className="block">
                  <span className="text-xs font-bold font-mono">
                    {s.name}
                    {!s.required && <span className="ml-1 text-sky-600">(optional)</span>}
                  </span>
                  {s.kind === "enum" ? (
                    <input
                      list={`opt-${s.name}`}
                      value={form[s.name] ?? ""}
                      onChange={(e) => setForm({ ...form, [s.name]: e.target.value })}
                      className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm ${err ? "border-rose-400 bg-rose-50" : "border-violet-100 bg-white"}`}
                    />
                  ) : (
                    <input
                      value={form[s.name] ?? ""}
                      onChange={(e) => setForm({ ...form, [s.name]: e.target.value })}
                      placeholder={`${s.kind} ${s.min}–${s.max}`}
                      className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm tabular-nums ${err ? "border-rose-400 bg-rose-50" : "border-violet-100 bg-white"}`}
                    />
                  )}
                  {s.options && (
                    <datalist id={`opt-${s.name}`}>
                      {s.options.map((o) => (
                        <option key={o} value={o} />
                      ))}
                    </datalist>
                  )}
                </label>
              );
            })}
            <label className="sm:col-span-2 flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm font-bold">
              <input type="checkbox" checked={leak} onChange={(e) => setLeak(e.target.checked)} />
              Sneak in <code className="font-mono">final_exam_score</code> (leakage!)
            </label>
          </div>
        </div>

        <div className="space-y-4">
          <div className={`rounded-3xl p-5 text-white shadow-xl bg-gradient-to-br ${errors.length ? "from-rose-500 to-orange-400" : "from-emerald-500 to-cyan-500"}`}>
            <div className="text-sm font-bold uppercase tracking-widest opacity-90">Predicted response</div>
            <div className="font-display text-3xl font-extrabold">{errors.length ? "422 Unprocessable Entity" : "200 OK"}</div>
            {errors.length ? (
              <ul className="mt-2 space-y-1 text-sm font-mono">
                {errors.map((e, i) => (
                  <li key={i} className="bg-white/15 rounded-lg px-2 py-1">
                    body.{e.loc}: {e.msg}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm">
                Passes validation → the pipeline returns <code className="font-mono">at_risk</code>, <code className="font-mono">risk_probability</code>, <code className="font-mono">risk_band</code>, threshold and model version.
              </p>
            )}
          </div>
          <CodeBlock code={json} lang="json" title="request body" />
          <CodeBlock code={curl} lang="bash" title="curl" />
        </div>
      </div>
    </div>
  );
}
