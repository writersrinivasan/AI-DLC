import { readFile } from "node:fs/promises";
import path from "node:path";
import { ArrowLeft, ArrowRight, Clock, Target } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ModuleTabs } from "@/components/ModuleTabs";
import { getModule, modules } from "@/data/curriculum";

export function generateStaticParams() {
  return modules.map((m) => ({ id: String(m.id) }));
}

export async function generateMetadata({ params }: PageProps<"/module/[id]">): Promise<Metadata> {
  const m = getModule(Number((await params).id));
  return { title: m ? `M${m.id} · ${m.title} · AI DLC Studio` : "AI DLC Studio" };
}

async function readKitFile(file: string) {
  "use cache";
  return readFile(path.join(process.cwd(), "public", "starter-kit", "aidlc-starter-kit", file), "utf8");
}

async function ModuleContent({ params }: { params: PageProps<"/module/[id]">["params"] }) {
  const m = getModule(Number((await params).id));
  if (!m) notFound();

  const files: Record<string, string> = {};
  for (const s of m.lab.steps) if (s.file) files[s.file] = await readKitFile(s.file);

  const prev = getModule(m.id - 1);
  const next = getModule(m.id + 1);

  return (
    <div className="mx-auto max-w-7xl px-5 pt-8">
      <div className="flex items-center gap-2 text-sm font-semibold text-indigo-900/60">
        <Link href={`/day/${m.day}`} className="hover:text-violet-700">
          Day {m.day}
        </Link>
        <span>›</span>
        <span>Module {m.id}</span>
      </div>

      <section className={`mt-3 relative overflow-hidden rounded-[2rem] bg-gradient-to-br ${m.gradient} text-white p-8 sm:p-10 shadow-2xl`}>
        <div className="absolute -right-4 -bottom-10 text-[11rem] opacity-25 select-none">{m.emoji}</div>
        <div className="relative max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
            <span className="rounded-full bg-white/25 px-3 py-1">Module {m.id} of 8</span>
            <span className="rounded-full bg-white/25 px-3 py-1 flex items-center gap-1">
              <Clock size={14} /> {m.minutes} min
            </span>
            <span className="rounded-full bg-white/25 px-3 py-1">🛠️ {m.lab.steps.length} lab steps</span>
            <span className="rounded-full bg-white/25 px-3 py-1">⚡ {m.challenges.length} challenges</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold mt-4 leading-tight">{m.title}</h1>
          <p className="text-xl mt-2 opacity-95">{m.tagline}</p>
          <div className="mt-5 inline-flex items-start gap-2 rounded-2xl bg-white/20 backdrop-blur px-4 py-3">
            <Target size={18} className="mt-0.5 shrink-0" />
            <span>
              <b>Learning outcome:</b> {m.outcome}
            </span>
          </div>
        </div>
      </section>

      <div className="mt-4">
        <ModuleTabs m={m} files={files} />
      </div>

      <div className="mt-10 flex justify-between gap-3">
        {prev ? (
          <Link href={`/module/${prev.id}`} className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 font-bold shadow ring-1 ring-violet-100">
            <ArrowLeft size={18} /> {prev.emoji} {prev.short}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/module/${next.id}`} className={`inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r ${next.gradient} text-white px-5 py-3 font-bold shadow-lg`}>
            {next.emoji} {next.short} <ArrowRight size={18} />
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
export default function ModulePage({ params }: PageProps<"/module/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ModuleContent params={params} />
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
