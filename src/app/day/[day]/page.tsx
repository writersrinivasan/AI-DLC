import { ArrowLeft, ArrowRight, Bot, Clock, Target } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Checklist } from "@/components/Checklist";
import { modules } from "@/data/curriculum";
import { blockStyle, days, fmt, getDay, handsOnPct } from "@/data/schedule";

export function generateStaticParams() {
  return days.map((d) => ({ day: String(d.day) }));
}

export async function generateMetadata({ params }: PageProps<"/day/[day]">): Promise<Metadata> {
  const d = getDay(Number((await params).day));
  return { title: d ? `Day ${d.day}: ${d.title} · AI DLC Studio` : "AI DLC Studio" };
}

async function DayContent({ params }: { params: PageProps<"/day/[day]">["params"] }) {
  const d = getDay(Number((await params).day));
  if (!d) notFound();
  const h = handsOnPct(d);
  const dayModules = d.modules.map((id) => modules.find((m) => m.id === id)!);
  const byType = Object.entries(
    d.blocks.reduce<Record<string, number>>((acc, b) => ((acc[b.type] = (acc[b.type] ?? 0) + b.minutes), acc), {}),
  ).sort((a, b) => b[1] - a[1]);

  return (
    <div className="mx-auto max-w-7xl px-5 pt-8">
      {/* HERO */}
      <section className={`relative overflow-hidden rounded-[2rem] bg-gradient-to-br ${d.gradient} text-white p-8 sm:p-12 shadow-2xl`}>
        <div className="absolute -right-6 -top-10 text-[12rem] opacity-20 select-none">{d.emoji}</div>
        <div className="relative">
          <div className="flex items-center gap-3 text-sm font-bold uppercase tracking-widest">
            <span className="rounded-full bg-white/25 px-3 py-1">Day {d.day} of 3</span>
            <span className="flex items-center gap-1">
              <Clock size={15} /> 120 minutes
            </span>
          </div>
          <h1 className="font-display text-5xl sm:text-6xl font-extrabold mt-3">{d.title}</h1>
          <p className="text-lg sm:text-xl mt-2 opacity-95 max-w-2xl">{d.theme}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {dayModules.map((m) => (
              <Link key={m.id} href={`/module/${m.id}`} className="rounded-2xl bg-white/20 hover:bg-white/30 backdrop-blur px-4 py-2.5 font-bold transition-colors">
                {m.emoji} M{m.id} · {m.short} <span className="opacity-75 font-medium">({m.minutes}′)</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* MISSION + MIX */}
      <section className="mt-6 grid lg:grid-cols-[1.4fr_1fr] gap-5">
        <div className="card p-6">
          <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-fuchsia-600">
            <Target size={16} /> Today&apos;s mission
          </div>
          <p className="mt-2 text-lg font-medium">{d.mission}</p>
          <div className="mt-4 grid sm:grid-cols-2 gap-2">
            {d.outcomes.map((o, i) => (
              <div key={o} className="flex items-start gap-2 rounded-xl bg-gradient-to-r from-violet-50 to-pink-50 px-3 py-2 text-sm font-semibold">
                <span className="grid place-items-center w-6 h-6 rounded-full bg-white text-violet-600 text-xs shrink-0">{i + 1}</span>
                {o}
              </div>
            ))}
          </div>
        </div>
        <div className="card p-6">
          <div className="text-sm font-bold uppercase tracking-widest text-emerald-600">Session mix</div>
          <div className="mt-2 flex items-end gap-2">
            <span className="font-display text-5xl font-extrabold text-emerald-600">{h.pct}%</span>
            <span className="pb-2 font-semibold text-indigo-950/70">hands-on ({h.hands} of {h.total} min)</span>
          </div>
          <div className="mt-4 space-y-2">
            {byType.map(([type, min]) => {
              const s = blockStyle[type as keyof typeof blockStyle];
              return (
                <div key={type} className="flex items-center gap-2 text-sm">
                  <span className="w-32 font-semibold">
                    {s.emoji} {s.label}
                  </span>
                  <div className="flex-1 h-3 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${(min / h.total) * 100}%`, background: s.color }} />
                  </div>
                  <span className="w-12 text-right tabular-nums font-bold">{min}′</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* RUN-SHEET */}
      <section className="mt-8">
        <h2 className="font-display text-3xl font-extrabold">Minute-by-minute run-sheet ⏱️</h2>
        <p className="text-indigo-950/70">Click any block to open its module. Times are relative to session start.</p>
        <div className="mt-5 relative">
          <div className="absolute left-[4.6rem] top-2 bottom-2 w-1 rounded-full bg-gradient-to-b from-pink-400 via-violet-400 to-cyan-400 hidden sm:block" />
          <ol className="space-y-3">
            {d.blocks.map((b, i) => {
              const s = blockStyle[b.type];
              const m = modules.find((x) => x.id === b.module);
              return (
                <li key={i} className="sm:grid sm:grid-cols-[4rem_2rem_1fr] items-start gap-3">
                  <div className="font-mono text-sm font-bold text-indigo-900/70 pt-4 tabular-nums">
                    {fmt(b.start)}
                  </div>
                  <div className="hidden sm:grid place-items-center pt-3">
                    <span className="w-5 h-5 rounded-full ring-4 ring-white shadow" style={{ background: s.color }} />
                  </div>
                  <Link
                    href={m ? `/module/${m.id}` : "#"}
                    className="card p-4 flex flex-col sm:flex-row sm:items-center gap-3 hover:-translate-y-0.5 transition-transform"
                    style={{ borderLeft: `6px solid ${s.color}` }}
                  >
                    <span className={`self-start rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap ${s.bg}`}>
                      {s.emoji} {s.label}
                    </span>
                    <div className="flex-1">
                      <div className="font-display text-lg font-bold">{b.title}</div>
                      <div className="text-sm text-indigo-950/70">{b.detail}</div>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      {m && <span className={`rounded-lg px-2 py-1 font-bold text-white bg-gradient-to-r ${m.gradient}`}>M{m.id}</span>}
                      <span className="font-display text-xl font-extrabold tabular-nums w-14 text-right">{b.minutes}′</span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* PREP + EXIT */}
      <section className="mt-8 grid lg:grid-cols-3 gap-5">
        <div className="card p-6">
          <h3 className="font-display text-xl font-bold">🧰 Trainer prep checklist</h3>
          <div className="mt-3">
            <Checklist id={`day${d.day}-prep`} items={d.prep} color="from-fuchsia-500 to-violet-500" />
          </div>
        </div>
        <div className="card p-6">
          <h3 className="font-display text-xl font-bold">🎒 End-of-day deliverables</h3>
          <div className="mt-3">
            <Checklist id={`day${d.day}-deliver`} items={dayModules.flatMap((m) => m.deliverables)} />
          </div>
        </div>
        <div className="grid gap-5">
          <div className="card p-6 bg-gradient-to-br from-amber-50/90 to-pink-50/90">
            <h3 className="font-display text-xl font-bold">🎟️ Exit ticket</h3>
            <p className="mt-2 font-medium">{d.exitTicket}</p>
          </div>
          <div className="card p-6 bg-gradient-to-br from-cyan-50/90 to-violet-50/90">
            <h3 className="font-display text-xl font-bold">🚀 Stretch / homework</h3>
            <p className="mt-2 font-medium">{d.stretch}</p>
            <Link href="/assistant" className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-violet-700 hover:underline">
              <Bot size={16} /> Ask the coach for help
            </Link>
          </div>
        </div>
      </section>

      {/* NAV */}
      <div className="mt-10 flex justify-between">
        {d.day > 1 ? (
          <Link href={`/day/${d.day - 1}`} className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 font-bold shadow ring-1 ring-violet-100">
            <ArrowLeft size={18} /> Day {d.day - 1}
          </Link>
        ) : (
          <span />
        )}
        {d.day < 3 ? (
          <Link href={`/day/${d.day + 1}`} className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-fuchsia-500 to-violet-600 text-white px-5 py-3 font-bold shadow-lg">
            Day {d.day + 1} <ArrowRight size={18} />
          </Link>
        ) : (
          <Link href="/trainer" className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-white px-5 py-3 font-bold shadow-lg">
            Trainer Hub <ArrowRight size={18} />
          </Link>
        )}
      </div>
    </div>
  );
}

// Params are read inside <Suspense> so client navigations render the shell instantly.
export default function DayPage({ params }: PageProps<"/day/[day]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DayContent params={params} />
    </Suspense>
  );
}

function PageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-8 animate-pulse">
      <div className="h-64 rounded-[2rem] bg-gradient-to-br from-pink-200 via-violet-200 to-cyan-200" />
      <div className="mt-6 grid lg:grid-cols-2 gap-5">
        <div className="card h-48" />
        <div className="card h-48" />
      </div>
    </div>
  );
}
