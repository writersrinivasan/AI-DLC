"use client";

import { Bot, CheckCircle2, Circle, ExternalLink, Lightbulb, Pause, Play, RotateCcw, Sparkles, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CodeBlock } from "@/components/CodeBlock";
import type { Challenge, Module, QuizQ } from "@/data/curriculum";
import { useChecklist } from "@/lib/useLocal";

const TABS = [
  { id: "lab", label: "Hands-on Lab", emoji: "🛠️" },
  { id: "challenges", label: "Challenges", emoji: "⚡" },
  { id: "learn", label: "Learn", emoji: "📘" },
  { id: "cases", label: "Use Cases", emoji: "🌍" },
  { id: "quiz", label: "Quiz", emoji: "🧠" },
  { id: "trainer", label: "Trainer Notes", emoji: "🎓" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const coachLink = (m: Module, q: string, mode = "lab_coach") => `/assistant?module=${m.id}&mode=${mode}&q=${encodeURIComponent(q)}`;

export function ModuleTabs({ m, files }: { m: Module; files: Record<string, string> }) {
  const [tab, setTab] = useState<TabId>("lab");
  return (
    <div>
      <div className="sticky top-16 z-30 py-3 backdrop-blur-xl">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`shrink-0 rounded-2xl px-4 py-2.5 text-sm font-bold transition-all ${
                tab === t.id ? `bg-gradient-to-r ${m.gradient} text-white shadow-lg scale-[1.03]` : "bg-white/80 hover:bg-white shadow-sm"
              }`}
            >
              {t.emoji} {t.label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 animate-pop" key={tab}>
        {tab === "lab" && <Lab m={m} files={files} />}
        {tab === "challenges" && <Challenges m={m} />}
        {tab === "learn" && <Learn m={m} />}
        {tab === "cases" && <Cases m={m} />}
        {tab === "quiz" && <Quiz m={m} />}
        {tab === "trainer" && <Trainer m={m} />}
      </div>
    </div>
  );
}

// ───────────────────────────────── LAB
function Lab({ m, files }: { m: Module; files: Record<string, string> }) {
  const { done, toggle, reset } = useChecklist(`lab:${m.id}`);
  const steps = m.lab.steps;
  const ids = steps.map((_, i) => `s${i}`);
  const completed = ids.filter((id) => done.includes(id)).length;

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_280px] gap-6">
      <div className="space-y-5 min-w-0">
        <div className={`rounded-3xl p-6 text-white bg-gradient-to-r ${m.gradient} shadow-xl`}>
          <div className="text-sm font-bold uppercase tracking-widest opacity-90">⏱ {m.lab.minutes} minutes</div>
          <h2 className="font-display text-3xl font-extrabold">{m.lab.title}</h2>
          <p className="mt-1 text-lg opacity-95">{m.lab.goal}</p>
        </div>
        {steps.map((s, i) => {
          const checked = done.includes(`s${i}`);
          const lang = s.lang ?? "python";
          const code = s.file ? files[s.file] : s.code;
          return (
            <div key={i} id={`step-${i + 1}`} className={`card p-5 sm:p-6 transition-all ${checked ? "ring-2 ring-emerald-300" : ""}`}>
              <div className="flex items-start gap-4">
                <button
                  onClick={() => toggle(`s${i}`)}
                  className={`shrink-0 grid place-items-center w-11 h-11 rounded-2xl font-display text-lg font-extrabold transition-all ${
                    checked ? "bg-emerald-500 text-white" : `bg-gradient-to-br ${m.gradient} text-white shadow-md hover:scale-105`
                  }`}
                  title="Mark step done"
                >
                  {checked ? <CheckCircle2 /> : i + 1}
                </button>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display text-xl font-bold">{s.title}</h3>
                  <p className="mt-1 text-indigo-950/80">{s.instruction}</p>
                  {code && (
                    <div className="mt-3">
                      <CodeBlock code={code} lang={lang} title={s.file ?? lang} maxHeight={s.file ? 420 : undefined} />
                    </div>
                  )}
                  {s.expected && (
                    <div className="mt-3 flex gap-2 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm">
                      <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                      <span>
                        <b className="text-emerald-700">Expected:</b> {s.expected}
                      </span>
                    </div>
                  )}
                  {s.tip && (
                    <div className="mt-2 flex gap-2 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-sm">
                      <Lightbulb size={18} className="text-amber-600 shrink-0 mt-0.5" />
                      <span>{s.tip}</span>
                    </div>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      onClick={() => toggle(`s${i}`)}
                      className={`text-sm font-bold rounded-xl px-3 py-1.5 ${checked ? "bg-slate-100 text-slate-600" : "bg-emerald-500 text-white"}`}
                    >
                      {checked ? "Undo" : "✓ Done"}
                    </button>
                    <Link
                      href={coachLink(m, `I'm working on "${m.lab.title}", step ${i + 1}: "${s.title}". Give me a hint without spoiling the full solution.`)}
                      className="text-sm font-bold rounded-xl px-3 py-1.5 bg-violet-100 text-violet-700 hover:bg-violet-200 inline-flex items-center gap-1"
                    >
                      <Bot size={15} /> I&apos;m stuck
                    </Link>
                    {lang === "python" && code && (
                      <Link
                        href={coachLink(m, `Explain this code line by line for a beginner:\n\n${code.slice(0, 1500)}`, "code_mentor")}
                        className="text-sm font-bold rounded-xl px-3 py-1.5 bg-sky-100 text-sky-700 hover:bg-sky-200 inline-flex items-center gap-1"
                      >
                        <Sparkles size={15} /> Explain this code
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <aside className="lg:sticky lg:top-36 self-start space-y-4">
        <div className="card p-5">
          <div className="text-sm font-bold uppercase tracking-widest text-indigo-900/60">Lab progress</div>
          <div className="font-display text-4xl font-extrabold mt-1">
            {completed}/{steps.length}
          </div>
          <div className="mt-2 h-3 rounded-full bg-slate-100 overflow-hidden">
            <div className={`h-full bg-gradient-to-r ${m.gradient} transition-all duration-500`} style={{ width: `${(completed / steps.length) * 100}%` }} />
          </div>
          {completed === steps.length && <div className="mt-3 text-center text-lg font-bold animate-pop">🎉 Lab complete!</div>}
          <ol className="mt-4 space-y-1">
            {steps.map((s, i) => (
              <li key={i}>
                <a href={`#step-${i + 1}`} className="flex items-center gap-2 text-sm rounded-lg px-2 py-1 hover:bg-violet-50">
                  {done.includes(`s${i}`) ? <CheckCircle2 size={15} className="text-emerald-500" /> : <Circle size={15} className="text-slate-300" />}
                  <span className="truncate">{s.title}</span>
                </a>
              </li>
            ))}
          </ol>
          <button onClick={reset} className="mt-3 text-xs text-slate-500 hover:text-slate-800 inline-flex items-center gap-1">
            <RotateCcw size={12} /> reset progress
          </button>
        </div>
        <div className="card p-5">
          <div className="text-sm font-bold uppercase tracking-widest text-indigo-900/60">Deliverables</div>
          <ul className="mt-2 space-y-1 text-sm">
            {m.deliverables.map((d) => (
              <li key={d}>📦 {d}</li>
            ))}
          </ul>
          <a href="/starter-kit/aidlc-starter-kit.zip" className={`mt-4 block text-center rounded-xl py-2 font-bold text-white bg-gradient-to-r ${m.gradient}`}>
            ⬇ Starter kit
          </a>
        </div>
      </aside>
    </div>
  );
}

// ───────────────────────────────── CHALLENGES
function Timer({ minutes }: { minutes: number }) {
  const [left, setLeft] = useState(minutes * 60);
  const [started, setRunning] = useState(false);
  const running = started && left > 0;
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(t);
  }, [running]);
  const pct = 1 - left / (minutes * 60);
  return (
    <div className="flex items-center gap-3">
      <div className="relative w-14 h-14">
        <svg viewBox="0 0 36 36" className="w-14 h-14 -rotate-90">
          <circle cx="18" cy="18" r="15.5" fill="none" stroke="#f1f5f9" strokeWidth="4" />
          <circle cx="18" cy="18" r="15.5" fill="none" stroke={left === 0 ? "#ef4444" : "#f59e0b"} strokeWidth="4" strokeDasharray={`${pct * 97.4} 97.4`} strokeLinecap="round" />
        </svg>
        <span className="absolute inset-0 grid place-items-center text-xs font-bold tabular-nums">
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
        </span>
      </div>
      <button onClick={() => setRunning(!running)} className="rounded-xl bg-amber-400 text-amber-950 p-2 hover:bg-amber-300" aria-label="start/pause">
        {running ? <Pause size={16} /> : <Play size={16} />}
      </button>
      <button onClick={() => (setRunning(false), setLeft(minutes * 60))} className="rounded-xl bg-slate-100 p-2 hover:bg-slate-200" aria-label="reset">
        <RotateCcw size={16} />
      </button>
      {left === 0 && <span className="font-bold text-rose-600 animate-pop">⏰ Time!</span>}
    </div>
  );
}

function ChallengeCard({ c, m, i }: { c: Challenge; m: Module; i: number }) {
  const [show, setShow] = useState<"none" | "hint" | "solution">("none");
  const colors = ["from-amber-400 to-orange-500", "from-pink-500 to-fuchsia-500", "from-cyan-400 to-blue-500", "from-lime-400 to-emerald-500"];
  return (
    <div className="card overflow-hidden">
      <div className={`h-2 bg-gradient-to-r ${colors[i % colors.length]}`} />
      <div className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-amber-600">Challenge {i + 1} · {c.minutes} min</div>
            <h3 className="font-display text-2xl font-extrabold">{c.title}</h3>
          </div>
          <Timer minutes={c.minutes} />
        </div>
        <p className="mt-3 text-indigo-950/85 text-[15px]">{c.task}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={() => setShow(show === "hint" ? "none" : "hint")} className="rounded-xl bg-amber-100 text-amber-800 px-3 py-1.5 text-sm font-bold">
            💡 {show === "hint" ? "Hide hint" : "Hint"}
          </button>
          <button onClick={() => setShow(show === "solution" ? "none" : "solution")} className="rounded-xl bg-violet-100 text-violet-800 px-3 py-1.5 text-sm font-bold">
            🔑 {show === "solution" ? "Hide solution" : "Reveal solution"}
          </button>
          <Link href={coachLink(m, `Challenge "${c.title}": ${c.task}\nHelp me think through it step by step, hints first.`)} className="rounded-xl bg-sky-100 text-sky-800 px-3 py-1.5 text-sm font-bold inline-flex items-center gap-1">
            <Bot size={15} /> Coach me
          </Link>
        </div>
        {show === "hint" && <div className="mt-3 rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm animate-pop">{c.hint}</div>}
        {show === "solution" && <div className="mt-3 rounded-2xl bg-violet-50 border border-violet-200 p-4 text-sm animate-pop">{c.solution}</div>}
      </div>
    </div>
  );
}

function Challenges({ m }: { m: Module }) {
  return (
    <div className="grid lg:grid-cols-2 gap-5">
      {m.challenges.map((c, i) => (
        <ChallengeCard key={c.title} c={c} m={m} i={i} />
      ))}
    </div>
  );
}

// ───────────────────────────────── LEARN
function Learn({ m }: { m: Module }) {
  const tints = ["from-pink-50 to-orange-50", "from-violet-50 to-sky-50", "from-emerald-50 to-cyan-50", "from-amber-50 to-lime-50", "from-fuchsia-50 to-indigo-50"];
  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-6">
      <div className="grid md:grid-cols-2 gap-5">
        {m.concepts.map((c, i) => (
          <div key={c.title} className={`card p-6 bg-gradient-to-br ${tints[i % tints.length]}`}>
            <div className="flex items-center gap-2">
              <span className={`grid place-items-center w-8 h-8 rounded-xl text-white font-bold text-sm bg-gradient-to-br ${m.gradient}`}>{i + 1}</span>
              <h3 className="font-display text-xl font-bold">{c.title}</h3>
            </div>
            <p className="mt-3 text-indigo-950/80">{c.body}</p>
            <ul className="mt-3 space-y-1.5">
              {c.points.map((p) => (
                <li key={p} className="flex gap-2 text-sm">
                  <span style={{ color: m.accent }}>◆</span>
                  {p}
                </li>
              ))}
            </ul>
            <Link href={coachLink(m, `Explain "${c.title}" with an everyday analogy and an example from the Student Risk project.`, "tutor")} className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-violet-700 hover:underline">
              <Bot size={15} /> Explain it differently
            </Link>
          </div>
        ))}
      </div>
      <aside className="space-y-5">
        <div className="card p-5 bg-gradient-to-br from-rose-50 to-orange-50">
          <h3 className="font-display text-lg font-bold flex items-center gap-2">
            <TriangleAlert size={18} className="text-rose-500" /> Common pitfalls
          </h3>
          <ul className="mt-2 space-y-2 text-sm">
            {m.pitfalls.map((p) => (
              <li key={p} className="flex gap-2">
                <span>🚫</span>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <h3 className="font-display text-lg font-bold">🔗 Go deeper</h3>
          <ul className="mt-2 space-y-2 text-sm">
            {m.resources.map((r) => (
              <li key={r.url}>
                <a href={r.url} target="_blank" rel="noreferrer" className="flex items-start gap-1.5 font-semibold text-violet-700 hover:underline">
                  <ExternalLink size={14} className="mt-0.5 shrink-0" /> {r.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <h3 className="font-display text-lg font-bold">🧰 Tools</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {m.tools.map((t) => (
              <span key={t} className="rounded-full bg-violet-50 text-violet-700 px-3 py-1 text-xs font-bold">
                {t}
              </span>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}

// ───────────────────────────────── USE CASES
function Cases({ m }: { m: Module }) {
  const colors = ["from-pink-500 to-rose-500", "from-sky-500 to-indigo-500", "from-emerald-500 to-teal-500"];
  return (
    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
      {m.useCases.map((u, i) => (
        <div key={u.title} className="card overflow-hidden flex flex-col">
          <div className={`p-5 text-white bg-gradient-to-br ${colors[i % colors.length]}`}>
            <div className="text-xs font-bold uppercase tracking-widest opacity-90">{u.industry}</div>
            <div className="font-display text-xl font-extrabold">{u.title}</div>
          </div>
          <div className="p-5 space-y-3 flex-1 flex flex-col">
            <p className="text-sm">
              <b>Scenario:</b> {u.scenario}
            </p>
            <p className="text-sm">
              <b>How this stage applies:</b> {u.apply}
            </p>
            <div className="mt-auto rounded-2xl bg-amber-50 border border-amber-200 p-3 text-sm">
              <b>🛠️ 3-minute activity:</b> {u.activity}
            </div>
            <Link href={coachLink(m, `Use case "${u.title}" (${u.industry}): ${u.activity}\nHere is my answer: `, "tutor")} className="text-sm font-bold text-violet-700 hover:underline inline-flex items-center gap-1">
              <Bot size={15} /> Check my answer with the coach
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}

// ───────────────────────────────── QUIZ
function Quiz({ m }: { m: Module }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const total = m.quiz.length;
  const answered = Object.keys(answers).length;
  const score = m.quiz.filter((q, i) => answers[i] === q.answer).length;

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className={`rounded-3xl p-5 text-white bg-gradient-to-r ${m.gradient} flex items-center justify-between`}>
        <div>
          <div className="text-sm font-bold uppercase tracking-widest opacity-90">Knowledge check</div>
          <div className="font-display text-2xl font-extrabold">
            {answered === total ? `You scored ${score}/${total} ${score === total ? "🏆" : score >= total / 2 ? "🎉" : "💪"}` : `${answered}/${total} answered`}
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={coachLink(m, `Give me 4 new practice questions on Module ${m.id}: ${m.title}.`, "quiz_master")} className="rounded-xl bg-white/20 hover:bg-white/30 px-3 py-2 text-sm font-bold">
            ✨ More questions
          </Link>
          <button onClick={() => setAnswers({})} className="rounded-xl bg-white/20 hover:bg-white/30 px-3 py-2 text-sm font-bold">
            Retry
          </button>
        </div>
      </div>
      {m.quiz.map((q, i) => (
        <QuizCard key={i} q={q} i={i} picked={answers[i]} onPick={(o) => answers[i] === undefined && setAnswers({ ...answers, [i]: o })} />
      ))}
    </div>
  );
}

function QuizCard({ q, i, picked, onPick }: { q: QuizQ; i: number; picked?: number; onPick: (o: number) => void }) {
  const letters = "ABCD";
  return (
    <div className="card p-5">
      <div className="font-display text-lg font-bold">
        {i + 1}. {q.q}
      </div>
      <div className="mt-3 grid sm:grid-cols-2 gap-2">
        {q.options.map((o, oi) => {
          const state = picked === undefined ? "idle" : oi === q.answer ? "correct" : oi === picked ? "wrong" : "dim";
          return (
            <button
              key={oi}
              onClick={() => onPick(oi)}
              className={`text-left rounded-2xl px-4 py-3 text-sm font-semibold border-2 transition-all ${
                state === "idle"
                  ? "border-violet-100 bg-white hover:border-violet-400 hover:bg-violet-50"
                  : state === "correct"
                    ? "border-emerald-400 bg-emerald-50"
                    : state === "wrong"
                      ? "border-rose-400 bg-rose-50"
                      : "border-transparent bg-slate-50 opacity-60"
              }`}
            >
              <span className="mr-2 font-extrabold text-violet-500">{letters[oi]}</span>
              {o}
            </button>
          );
        })}
      </div>
      {picked !== undefined && (
        <div className={`mt-3 rounded-2xl p-3 text-sm animate-pop ${picked === q.answer ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}>
          <b>{picked === q.answer ? "✅ Correct! " : "❌ Not quite. "}</b>
          {q.explain}
        </div>
      )}
    </div>
  );
}

// ───────────────────────────────── TRAINER
function Trainer({ m }: { m: Module }) {
  return (
    <div className="grid lg:grid-cols-3 gap-5">
      <div className="card p-6">
        <h3 className="font-display text-xl font-bold">⏱️ Timing ({m.minutes} min)</h3>
        <ol className="mt-3 space-y-2">
          {m.trainer.timing.map((t, i) => (
            <li key={t} className="flex gap-3 text-sm">
              <span className={`grid place-items-center w-6 h-6 rounded-full text-white text-xs font-bold shrink-0 bg-gradient-to-br ${m.gradient}`}>{i + 1}</span>
              {t}
            </li>
          ))}
        </ol>
      </div>
      <div className="card p-6">
        <h3 className="font-display text-xl font-bold">💡 Facilitation tips</h3>
        <ul className="mt-3 space-y-2 text-sm">
          {m.trainer.tips.map((t) => (
            <li key={t} className="flex gap-2">
              <span>✨</span>
              {t}
            </li>
          ))}
        </ul>
      </div>
      <div className="card p-6">
        <h3 className="font-display text-xl font-bold">💬 Discussion prompts</h3>
        <ul className="mt-3 space-y-2 text-sm">
          {m.trainer.discussion.map((t) => (
            <li key={t} className="rounded-xl bg-cyan-50 px-3 py-2">
              {t}
            </li>
          ))}
        </ul>
        <h3 className="font-display text-lg font-bold mt-5">🚫 Watch for</h3>
        <ul className="mt-2 space-y-1 text-sm">
          {m.pitfalls.map((p) => (
            <li key={p}>• {p}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
