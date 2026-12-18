import { modules } from "@/data/curriculum";

// A tiny, dependency-free retriever over the workshop curriculum (BM25-style scoring).
// It keeps the AI Coach grounded in *this* workshop's content and is simple enough to explain to learners.

export interface Chunk {
  id: string;
  moduleId: number;
  kind: "concept" | "lab" | "pitfall" | "use-case" | "challenge";
  title: string;
  text: string;
}

export interface Source {
  moduleId: number;
  kind: Chunk["kind"];
  title: string;
  score: number;
}

const STOP = new Set(
  "a an the and or of to in on for is are be with what how why when which do does i my we our it this that can should vs from at by as into your you me about".split(" "),
);

const tokenize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9_\s-]/g, " ")
    .split(/[\s-]+/)
    .filter((t) => t.length > 1 && !STOP.has(t));

const chunks: Chunk[] = modules.flatMap((m) => [
  ...m.concepts.map((c, i) => ({
    id: `${m.id}-c${i}`,
    moduleId: m.id,
    kind: "concept" as const,
    title: c.title,
    text: `${c.title}. ${c.body} ${c.points.join(" ")}`,
  })),
  ...m.lab.steps.map((s, i) => ({
    id: `${m.id}-l${i}`,
    moduleId: m.id,
    kind: "lab" as const,
    title: `${m.lab.title}, step ${i + 1}: ${s.title}`,
    text: `${s.title}. ${s.instruction} ${s.expected ?? ""} ${s.tip ?? ""}\n${(s.code ?? "").slice(0, 1200)}`,
  })),
  { id: `${m.id}-p`, moduleId: m.id, kind: "pitfall" as const, title: `Common pitfalls: ${m.short}`, text: m.pitfalls.join(" ") },
  ...m.useCases.map((u, i) => ({
    id: `${m.id}-u${i}`,
    moduleId: m.id,
    kind: "use-case" as const,
    title: `${u.industry}: ${u.title}`,
    text: `${u.scenario} ${u.apply}`,
  })),
  ...m.challenges.map((c, i) => ({
    id: `${m.id}-x${i}`,
    moduleId: m.id,
    kind: "challenge" as const,
    title: c.title,
    text: `${c.task} Hint: ${c.hint}`,
  })),
]);

const docs = chunks.map((c) => tokenize(`${c.title} ${c.text}`));
const avgLen = docs.reduce((a, d) => a + d.length, 0) / docs.length;
const df = new Map<string, number>();
docs.forEach((d) => new Set(d).forEach((t) => df.set(t, (df.get(t) ?? 0) + 1)));

export function retrieve(query: string, moduleHint: number | null, k = 5): { chunks: Chunk[]; sources: Source[] } {
  const q = tokenize(query);
  const N = docs.length;
  const scored = chunks.map((chunk, i) => {
    const d = docs[i];
    let score = 0;
    for (const t of q) {
      const tf = d.filter((x) => x === t).length;
      if (!tf) continue;
      const idf = Math.log(1 + (N - (df.get(t) ?? 0) + 0.5) / ((df.get(t) ?? 0) + 0.5));
      score += idf * ((tf * 2.2) / (tf + 1.2 * (0.25 + 0.75 * (d.length / avgLen))));
    }
    if (moduleHint && chunk.moduleId === moduleHint) score = score * 1.5 + 0.5;
    return { chunk, score };
  });
  const top = scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
  return {
    chunks: top.map((t) => t.chunk),
    sources: top.map((t) => ({ moduleId: t.chunk.moduleId, kind: t.chunk.kind, title: t.chunk.title, score: +t.score.toFixed(2) })),
  };
}
