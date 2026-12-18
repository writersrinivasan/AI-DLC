import { ArrowRight, Bot, Download, FlaskConical, Sparkles } from "lucide-react";
import Link from "next/link";
import { LifecycleRing } from "@/components/LifecycleRing";
import { modules } from "@/data/curriculum";
import { blockStyle, days, handsOnPct } from "@/data/schedule";

const traps = [
  ["👯", "Duplicate rows"],
  ["🔤", "Dirty category labels"],
  ["🕳️", "Missing values"],
  ["💥", "Impossible numbers"],
  ["📅", "Mixed date formats"],
  ["🚰", "A target-leakage column"],
  ["🪪", "An identifier in disguise"],
];

const tools = [
  { href: "/playground?tool=detective", emoji: "🕵️", title: "Dataset Detective", text: "Profile the real CSV in your browser and hunt the 7 traps.", color: "from-orange-400 to-amber-300" },
  { href: "/playground?tool=threshold", emoji: "🎚️", title: "Threshold Lab", text: "Drag a threshold, see the confusion matrix and the cost of errors live.", color: "from-sky-500 to-indigo-500" },
  { href: "/playground?tool=drift", emoji: "📡", title: "Drift Radar", text: "Compare training vs the new semester with PSI, feature by feature.", color: "from-emerald-400 to-teal-500" },
  { href: "/playground?tool=canvas", emoji: "🎯", title: "Framing Canvas", text: "Frame the problem, then get it scored by the AI reviewer.", color: "from-fuchsia-500 to-pink-500" },
  { href: "/playground?tool=api", emoji: "🚀", title: "API Request Builder", text: "Craft /predict requests and see what Pydantic would reject.", color: "from-cyan-400 to-blue-500" },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-7xl px-5">
      {/* ───────── HERO */}
      <section className="pt-14 pb-10 grid lg:grid-cols-[1.1fr_1fr] gap-10 items-center">
        <div className="animate-pop">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-sm font-bold shadow-sm ring-1 ring-fuchsia-100">
            <Sparkles size={15} className="text-fuchsia-500" /> 6 hours · 3 days × 2 hours · 8 modules · hands-on first
          </span>
          <h1 className="font-display mt-5 text-5xl sm:text-6xl xl:text-7xl font-extrabold leading-[1.02] tracking-tight">
            Build an AI product <span className="rainbow-text">end-to-end</span> in three sessions.
          </h1>
          <p className="mt-5 text-lg text-indigo-950/75 max-w-xl">
            One real-feeling project, <b>Student Performance Risk Prediction</b>, taken from a fuzzy business worry to a deployed, monitored, retrained model.
            Every concept arrives with a lab, a challenge and an AI coach.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/day/1" className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-fuchsia-500 via-pink-500 to-orange-400 px-6 py-3.5 font-bold text-white shadow-lg shadow-pink-300 hover:scale-[1.03] transition-transform">
              Start Day 1 <ArrowRight size={18} />
            </Link>
            <Link href="/assistant" className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-500 px-6 py-3.5 font-bold text-white shadow-lg shadow-violet-300 hover:scale-[1.03] transition-transform">
              <Bot size={18} /> Ask the AI Coach
            </Link>
            <a href="/starter-kit/aidlc-starter-kit.zip" className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 font-bold shadow-md ring-1 ring-violet-100 hover:bg-violet-50">
              <Download size={18} /> Starter kit
            </a>
          </div>
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl">
            {[
              ["8", "modules", "text-pink-600"],
              ["40+", "lab steps", "text-orange-500"],
              ["20", "challenges", "text-emerald-600"],
              ["~80%", "hands-on", "text-violet-600"],
            ].map(([n, l, c]) => (
              <div key={l} className="card px-4 py-3 text-center">
                <div className={`font-display text-3xl font-extrabold ${c}`}>{n}</div>
                <div className="text-xs font-semibold text-indigo-900/60">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <LifecycleRing />
      </section>

      {/* ───────── DAYS */}
      <section className="py-10">
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold">Three sessions, one loop</h2>
        <p className="text-indigo-950/70 mt-1">Each day is a 120-minute run-sheet with mini-talks kept short and lots of time for the labs.</p>
        <div className="mt-6 grid md:grid-cols-3 gap-5">
          {days.map((d) => {
            const h = handsOnPct(d);
            return (
              <Link key={d.day} href={`/day/${d.day}`} className="group card overflow-hidden hover:-translate-y-1 transition-transform">
                <div className={`bg-gradient-to-br ${d.gradient} p-6 text-white relative`}>
                  <div className="absolute right-4 top-3 text-6xl opacity-30 group-hover:scale-110 transition-transform">{d.emoji}</div>
                  <div className="text-sm font-bold uppercase tracking-widest opacity-90">Day {d.day} · 2 hours</div>
                  <div className="font-display text-3xl font-extrabold mt-1">{d.title}</div>
                  <div className="text-sm mt-1 opacity-90">{d.theme}</div>
                </div>
                <div className="p-5">
                  <div className="flex h-3 rounded-full overflow-hidden">
                    {d.blocks.map((b, i) => (
                      <div key={i} style={{ width: `${(b.minutes / h.total) * 100}%`, background: blockStyle[b.type].color }} title={`${b.title} · ${b.minutes} min`} />
                    ))}
                  </div>
                  <div className="mt-2 text-sm font-bold text-emerald-600">{h.pct}% hands-on ({h.hands} of {h.total} min)</div>
                  <ul className="mt-3 space-y-1.5">
                    {d.modules.map((id) => {
                      const m = modules.find((x) => x.id === id)!;
                      return (
                        <li key={id} className="flex items-center gap-2 text-sm">
                          <span className={`w-7 h-7 rounded-lg grid place-items-center bg-gradient-to-br ${m.gradient}`}>{m.emoji}</span>
                          <span className="font-semibold">{m.title}</span>
                          <span className="ml-auto text-xs text-indigo-900/50">{m.minutes}′</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ───────── PROJECT */}
      <section className="py-10 grid lg:grid-cols-2 gap-6">
        <div className="card p-7">
          <div className="text-sm font-bold uppercase tracking-widest text-fuchsia-600">The common project</div>
          <h2 className="font-display text-3xl font-extrabold mt-1">Student Performance Risk Prediction 🎓</h2>
          <p className="mt-3 text-indigo-950/75">
            A university wants to warn advisors <b>by week 7</b> which students are likely to score below 50 in the final exam, so they can offer help early.
            Learners take it through all 8 stages using a synthetic 600-student dataset, so no real records are ever used.
          </p>
          <div className="mt-5 grid grid-cols-3 gap-3 text-center">
            {[
              ["612", "rows (with dupes)"],
              ["18", "columns"],
              ["30%", "at-risk"],
            ].map(([n, l]) => (
              <div key={l} className="rounded-2xl bg-gradient-to-br from-fuchsia-50 to-orange-50 p-3">
                <div className="font-display text-2xl font-extrabold">{n}</div>
                <div className="text-xs font-semibold text-indigo-900/60">{l}</div>
              </div>
            ))}
          </div>
          <p className="mt-5 text-sm text-indigo-950/70">
            <b>Plus a drifted &ldquo;new semester&rdquo; batch</b> for the Day 3 monitoring lab: attendance drops, LMS use jumps, a brand-new program appears and exams get harder.
          </p>
        </div>
        <div className="card p-7 bg-gradient-to-br from-amber-50/90 to-pink-50/90">
          <div className="text-sm font-bold uppercase tracking-widest text-orange-600">Day 1 race</div>
          <h2 className="font-display text-3xl font-extrabold mt-1">Can your team find all 7 traps? 🏁</h2>
          <p className="mt-2 text-indigo-950/70">The dataset has deliberate real-world problems planted in it. Finding them is the core hands-on skill of data understanding.</p>
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {traps.map(([e, t], i) => (
              <div key={t} className="rounded-2xl bg-white p-3 shadow-sm text-center animate-pop" style={{ animationDelay: `${i * 60}ms` }}>
                <div className="text-3xl">{e}</div>
                <div className="text-xs font-bold mt-1">{t}</div>
              </div>
            ))}
            <Link href="/playground?tool=detective" className="rounded-2xl bg-gradient-to-br from-orange-500 to-pink-500 text-white p-3 grid place-items-center text-center text-sm font-bold shadow-lg hover:scale-105 transition-transform">
              Start hunting →
            </Link>
          </div>
        </div>
      </section>

      {/* ───────── TOOLS */}
      <section className="py-10">
        <div className="flex items-end justify-between flex-wrap gap-3">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold">
              Hands-on <span className="rainbow-text">playgrounds</span>
            </h2>
            <p className="text-indigo-950/70 mt-1">Interactive tools that make the hardest ideas tangible, in the browser with nothing to install.</p>
          </div>
          <Link href="/playground" className="inline-flex items-center gap-1.5 font-bold text-violet-700 hover:underline">
            <FlaskConical size={18} /> Open Playground
          </Link>
        </div>
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {tools.map((t) => (
            <Link key={t.title} href={t.href} className="card p-5 hover:-translate-y-1 transition-transform group">
              <div className={`w-12 h-12 rounded-2xl grid place-items-center text-2xl bg-gradient-to-br ${t.color} shadow-md group-hover:rotate-6 transition-transform`}>{t.emoji}</div>
              <div className="font-display text-lg font-bold mt-3">{t.title}</div>
              <p className="text-sm text-indigo-950/70 mt-1">{t.text}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ───────── COACH */}
      <section className="py-10">
        <div className="card overflow-hidden grid lg:grid-cols-2">
          <div className="p-8 bg-gradient-to-br from-indigo-950 via-violet-900 to-fuchsia-900 text-white">
            <div className="text-sm font-bold uppercase tracking-widest text-fuchsia-300">Agentic AI · LangGraph + Groq</div>
            <h2 className="font-display text-3xl font-extrabold mt-1">An AI Coach that routes, retrieves and specialises</h2>
            <p className="mt-3 text-white/80">
              A LangGraph state machine classifies every question, retrieves the matching curriculum material, then hands off to one of six specialist agents,
              each running on Groq&apos;s fast inference. Learners see the trace, so the coach doubles as a live demo of agentic AI.
            </p>
            <Link href="/assistant" className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-white text-violet-800 px-5 py-3 font-bold hover:scale-[1.03] transition-transform">
              <Bot size={18} /> Talk to the coach
            </Link>
          </div>
          <div className="p-8 grid gap-3 content-center">
            {[
              ["🧭", "Router", "llama-3.1-8b-instant picks the intent and the module", "from-slate-700 to-slate-500"],
              ["📚", "Retriever", "BM25 search over this workshop's labs & concepts", "from-amber-500 to-orange-500"],
              ["🎓 💻 🧗 🧠 🎯 🛡️", "6 specialists", "Tutor · Code Mentor · Lab Coach · Quiz Master · Framing Reviewer · Scope Guard", "from-fuchsia-500 to-violet-600"],
            ].map(([e, t, d, c]) => (
              <div key={t} className="flex items-center gap-4">
                <div className={`shrink-0 rounded-2xl bg-gradient-to-br ${c} text-white px-4 py-3 font-bold min-w-36 text-center shadow-md`}>
                  <div className="text-xl">{e}</div>
                  <div className="text-sm">{t}</div>
                </div>
                <div className="text-sm text-indigo-950/75">{d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── DELIVERABLES */}
      <section className="py-10">
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold">What every team ships 📦</h2>
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {modules.map((m) => (
            <Link key={m.id} href={`/module/${m.id}`} className="card p-5 hover:-translate-y-1 transition-transform">
              <div className={`h-1.5 -mx-5 -mt-5 mb-4 rounded-t-3xl bg-gradient-to-r ${m.gradient}`} />
              <div className="flex items-center gap-2 font-display font-bold">
                <span className="text-2xl">{m.emoji}</span> {m.short}
              </div>
              <ul className="mt-2 text-sm space-y-1 text-indigo-950/75">
                {m.deliverables.map((d) => (
                  <li key={d}>✓ {d}</li>
                ))}
              </ul>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
