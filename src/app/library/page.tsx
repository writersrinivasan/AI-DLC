import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@/components/CodeBlock";
import { modules } from "@/data/curriculum";
import { cheatsheets, glossary } from "@/data/library";

export const metadata: Metadata = { title: "Library · AI DLC Studio" };

export default function LibraryPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-8">
      <h1 className="font-display text-5xl font-extrabold">
        Learning <span className="rainbow-text">Library</span> 📚
      </h1>
      <p className="mt-2 text-lg text-indigo-950/70 max-w-3xl">Cheat sheets to keep open during the labs, a glossary of every term used in the workshop, and curated links for going deeper after the sessions.</p>

      <section className="mt-8">
        <h2 className="font-display text-3xl font-extrabold">⚡ Cheat sheets</h2>
        <div className="mt-4 grid lg:grid-cols-2 gap-5">
          {cheatsheets.map((c) => (
            <div key={c.title} className="card overflow-hidden">
              <div className={`px-5 py-3 text-white font-display text-lg font-bold bg-gradient-to-r ${c.color}`}>
                {c.emoji} {c.title}
              </div>
              <div className="p-4">
                <CodeBlock code={c.code} lang={c.lang} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-3xl font-extrabold">🔤 Glossary</h2>
        <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {glossary.map((g) => {
            const m = modules.find((x) => x.id === g.module)!;
            return (
              <div key={g.term} className="card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-display text-lg font-bold">{g.term}</div>
                  <Link href={`/module/${m.id}`} className={`shrink-0 rounded-lg px-2 py-0.5 text-xs font-bold text-white bg-gradient-to-r ${m.gradient}`}>
                    M{m.id}
                  </Link>
                </div>
                <p className="mt-1 text-sm text-indigo-950/75">{g.def}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-3xl font-extrabold">🔗 Go deeper, by module</h2>
        <div className="mt-4 grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {modules.map((m) => (
            <div key={m.id} className="card overflow-hidden">
              <div className={`h-2 bg-gradient-to-r ${m.gradient}`} />
              <div className="p-4">
                <Link href={`/module/${m.id}`} className="font-display font-bold hover:underline">
                  {m.emoji} {m.short}
                </Link>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {m.resources.map((r) => (
                    <li key={r.url}>
                      <a href={r.url} target="_blank" rel="noreferrer" className="flex gap-1.5 text-violet-700 hover:underline">
                        <ExternalLink size={13} className="mt-1 shrink-0" />
                        {r.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
