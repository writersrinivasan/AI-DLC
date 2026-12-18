"use client";

import { ChevronDown, Loader2, Send, Trash2, User } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Markdown } from "@/components/Markdown";
import { modules } from "@/data/curriculum";
import { KEY_STORAGE } from "@/lib/byok";
import { CoachError, type CoachReply, type Mode, askCoach, openKeySettings } from "@/lib/coach";
import { useLocal } from "@/lib/useLocal";

type Msg = { role: "user" | "assistant"; content: string; meta?: CoachReply; error?: boolean; keyError?: boolean };

const MODES: { id: Mode | null; label: string; emoji: string; color: string }[] = [
  { id: null, label: "Auto (router)", emoji: "🧭", color: "from-slate-700 to-slate-500" },
  { id: "tutor", label: "Tutor", emoji: "🎓", color: "from-violet-500 to-fuchsia-500" },
  { id: "code_mentor", label: "Code Mentor", emoji: "💻", color: "from-sky-500 to-indigo-500" },
  { id: "lab_coach", label: "Lab Coach", emoji: "🧗", color: "from-emerald-500 to-teal-500" },
  { id: "quiz_master", label: "Quiz Master", emoji: "🧠", color: "from-pink-500 to-rose-500" },
  { id: "framing_reviewer", label: "Framing Reviewer", emoji: "🎯", color: "from-orange-500 to-amber-400" },
];

const NODE_STYLE: Record<string, { emoji: string; color: string }> = {
  router: { emoji: "🧭", color: "#475569" },
  retrieve: { emoji: "📚", color: "#f59e0b" },
  tutor: { emoji: "🎓", color: "#a855f7" },
  code_mentor: { emoji: "💻", color: "#3b82f6" },
  lab_coach: { emoji: "🧗", color: "#10b981" },
  quiz_master: { emoji: "🧠", color: "#ec4899" },
  framing_reviewer: { emoji: "🎯", color: "#f97316" },
  off_topic: { emoji: "🛡️", color: "#64748b" },
};

const STARTERS = [
  { day: "Day 1", color: "bg-pink-100 text-pink-800", items: ["Why is accuracy misleading for our at-risk problem?", "What is target leakage? Show me where it hides in our dataset.", "My pipeline gives ValueError: could not convert string to float: 'Male'. Why?"] },
  { day: "Day 2", color: "bg-violet-100 text-violet-800", items: ["Quiz me on precision, recall and ROC-AUC", "Why choose the threshold on out-of-fold predictions?", "How do I add GradientBoostingClassifier to make_pipeline?"] },
  { day: "Day 3", color: "bg-emerald-100 text-emerald-800", items: ["joblib.load fails with AttributeError: Can't get attribute 'add_features'. Fix?", "Explain PSI vs KS test with our attendance drift", "Data drift vs concept drift: which one hit our new semester?"] },
];

export function CoachChat() {
  const params = useSearchParams();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState(params.get("q") ?? "");
  const [mode, setMode] = useState<Mode | null>((params.get("mode") as Mode) || null);
  const [moduleId, setModuleId] = useState<number | null>(params.get("module") ? Number(params.get("module")) : null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ serverKey: boolean; models: { router: string; answer: string } } | null>(null);
  const [userKey] = useLocal<string>(KEY_STORAGE, "");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    fetch("/api/assistant").then((r) => r.json()).then(setStatus, () => null);
    inputRef.current?.focus();
  }, []);
  useEffect(() => {
    // Block body on purpose: newer browsers return a Promise from scrollIntoView, and effects must not return one.
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  const lastMeta = [...messages].reverse().find((m) => m.meta)?.meta;

  const send = async (text = input) => {
    const content = text.trim();
    if (!content || loading) return;
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const reply = await askCoach({
        messages: next.filter((m) => !m.error).map(({ role, content }) => ({ role, content })),
        mode,
        module: moduleId,
      });
      setMessages([...next, { role: "assistant", content: reply.answer, meta: reply }]);
    } catch (e) {
      const keyError = e instanceof CoachError && ["missing_key", "invalid_key", "bad_key"].includes(e.code ?? "");
      setMessages([...next, { role: "assistant", content: e instanceof Error ? e.message : String(e), error: true, keyError }]);
      if (keyError) openKeySettings();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid xl:grid-cols-[minmax(0,1fr)_360px] gap-5">
      {/* CHAT */}
      <div className="card flex flex-col h-[calc(100vh-11rem)] min-h-[560px] overflow-hidden">
        {status && !userKey && !status.serverKey && (
          <div className="m-4 mb-0 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-amber-50 to-pink-50 border border-amber-200 p-3 text-sm">
            <span>
              🔑 <b>Bring your own key:</b> add your free Groq API key to start chatting. It stays in this browser.
            </span>
            <button onClick={openKeySettings} className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-violet-600 text-white px-3 py-1.5 font-bold shadow">
              Add Groq key
            </button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {messages.length === 0 && (
            <div className="text-center py-6">
              <div className="mx-auto w-20 h-20 rounded-3xl bg-gradient-to-br from-fuchsia-500 via-violet-500 to-cyan-400 grid place-items-center text-4xl shadow-xl pulse-ring">🤖</div>
              <h2 className="font-display text-3xl font-extrabold mt-4">
                Hi! I&apos;m your <span className="rainbow-text">AI DLC Coach</span>
              </h2>
              <p className="text-indigo-950/70 mt-1 max-w-lg mx-auto">Ask about concepts, paste an error, request a quiz, or get unstuck in a lab. I route your question to the right specialist.</p>
              <div className="mt-6 grid md:grid-cols-3 gap-3 text-left">
                {STARTERS.map((s) => (
                  <div key={s.day} className="space-y-2">
                    <div className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${s.color}`}>{s.day}</div>
                    {s.items.map((q) => (
                      <button key={q} onClick={() => send(q)} className="block w-full text-left text-sm rounded-2xl bg-white hover:bg-violet-50 ring-1 ring-violet-100 px-3 py-2.5 font-medium transition-colors">
                        {q}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="flex justify-end gap-2 animate-pop">
                <div className="max-w-[85%] rounded-3xl rounded-tr-md bg-gradient-to-br from-fuchsia-500 to-violet-600 text-white px-4 py-3 shadow-lg whitespace-pre-wrap text-[15px]">{m.content}</div>
                <div className="w-9 h-9 rounded-xl bg-violet-100 grid place-items-center shrink-0">
                  <User size={18} className="text-violet-700" />
                </div>
              </div>
            ) : (
              <div key={i} className="flex gap-2 animate-pop">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-violet-500 grid place-items-center shrink-0 text-lg">{m.meta ? NODE_STYLE[m.meta.intent]?.emoji : "⚠️"}</div>
                <div className={`max-w-[92%] rounded-3xl rounded-tl-md px-5 py-4 shadow-sm ${m.error ? "bg-rose-50 text-rose-800" : "bg-white ring-1 ring-violet-100"}`}>
                  {m.meta && (
                    <div className="flex flex-wrap items-center gap-2 mb-2 text-xs">
                      <span className="rounded-full px-2.5 py-1 font-bold text-white" style={{ background: NODE_STYLE[m.meta.intent]?.color }}>
                        {m.meta.persona}
                      </span>
                      {m.meta.module && (
                        <Link href={`/module/${m.meta.module}`} className="rounded-full bg-violet-50 text-violet-700 px-2.5 py-1 font-bold hover:bg-violet-100">
                          Module {m.meta.module}
                        </Link>
                      )}
                      <span className="text-indigo-900/50 font-semibold">{(m.meta.totalMs / 1000).toFixed(1)}s</span>
                    </div>
                  )}
                  {m.error ? (
                    <div>
                      <p>⚠️ {m.content}</p>
                      {m.keyError && (
                        <button onClick={openKeySettings} className="mt-2 rounded-xl bg-white px-3 py-1.5 text-sm font-bold text-violet-700 ring-1 ring-violet-200">
                          🔑 Open key settings
                        </button>
                      )}
                    </div>
                  ) : (
                    <Markdown>{m.content}</Markdown>
                  )}
                  {m.meta && <TraceDetails meta={m.meta} />}
                </div>
              </div>
            ),
          )}
          {loading && (
            <div className="flex gap-2 items-center text-indigo-900/60 font-semibold">
              <Loader2 className="animate-spin" size={18} /> routing → retrieving → thinking…
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* COMPOSER */}
        <div className="border-t border-violet-100 bg-white/70 p-3 space-y-2">
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {MODES.map((md) => (
              <button
                key={md.label}
                onClick={() => setMode(md.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${mode === md.id ? `bg-gradient-to-r ${md.color} text-white shadow` : "bg-slate-100 hover:bg-slate-200"}`}
              >
                {md.emoji} {md.label}
              </button>
            ))}
            <select
              value={moduleId ?? ""}
              onChange={(e) => setModuleId(e.target.value ? Number(e.target.value) : null)}
              className="shrink-0 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold outline-none"
            >
              <option value="">📚 Any module</option>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.emoji} M{m.id} · {m.short}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2 items-end">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={Math.min(6, Math.max(1, input.split("\n").length))}
              placeholder="Ask anything about the AI lifecycle, paste code or an error…  (Enter to send, Shift+Enter for new line)"
              className="flex-1 resize-none rounded-2xl border border-violet-200 bg-white px-4 py-3 text-[15px] outline-none focus:ring-2 focus:ring-violet-300"
            />
            <button
              onClick={() => send()}
              disabled={loading || !input.trim()}
              className="h-12 w-12 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-violet-600 text-white grid place-items-center shadow-lg disabled:opacity-40"
              aria-label="Send"
            >
              <Send size={18} />
            </button>
            {messages.length > 0 && (
              <button onClick={() => setMessages([])} className="h-12 w-12 rounded-2xl bg-slate-100 grid place-items-center hover:bg-slate-200" aria-label="Clear chat" title="Clear chat">
                <Trash2 size={18} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* GRAPH PANEL */}
      <aside className="space-y-4">
        <GraphPanel meta={lastMeta} loading={loading} />
        <div className="card p-5 text-sm">
          <h3 className="font-display text-lg font-bold">How to use the coach in class</h3>
          <ul className="mt-2 space-y-1.5 text-indigo-950/80">
            <li>🧗 In labs, use the <b>I&apos;m stuck</b> buttons for a hint without spoilers.</li>
            <li>💻 Paste full tracebacks for the Code Mentor.</li>
            <li>🧠 Quiz Master makes warm-ups for Day 2 and Day 3.</li>
            <li>✅ Always verify answers. The AI can be wrong.</li>
          </ul>
          <p className="mt-3 text-xs font-semibold">
            🔑 Key in use:{" "}
            {userKey ? <span className="text-emerald-700">yours (this browser)</span> : status?.serverKey ? <span className="text-sky-700">trainer&apos;s server key</span> : <span className="text-amber-700">none yet</span>}
            <button onClick={openKeySettings} className="ml-2 underline text-violet-700">
              change
            </button>
          </p>
          {status && (
            <p className="mt-1 text-xs text-indigo-900/50">
              Models: router <code>{status.models.router}</code> · answers <code>{status.models.answer}</code>
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}

function TraceDetails({ meta }: { meta: CoachReply }) {
  return (
    <details className="mt-3 group">
      <summary className="cursor-pointer list-none inline-flex items-center gap-1 text-xs font-bold text-violet-600">
        <ChevronDown size={14} className="group-open:rotate-180 transition-transform" /> Agent trace & sources
      </summary>
      <div className="mt-2 space-y-1 text-xs">
        {meta.trace.map((t, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="rounded-md px-1.5 py-0.5 font-bold text-white" style={{ background: NODE_STYLE[t.node]?.color ?? "#64748b" }}>
              {t.node}
            </span>
            <span className="text-indigo-950/70">{t.detail}</span>
            <span className="ml-auto tabular-nums text-indigo-900/50">{t.ms}ms</span>
          </div>
        ))}
        {meta.sources.length > 0 && (
          <div className="pt-2 flex flex-wrap gap-1.5">
            {meta.sources.map((s, i) => (
              <Link key={i} href={`/module/${s.moduleId}`} className="rounded-full bg-amber-50 text-amber-800 px-2 py-0.5 hover:bg-amber-100">
                [{i + 1}] M{s.moduleId} · {s.title.length > 40 ? s.title.slice(0, 40) + "…" : s.title}
              </Link>
            ))}
          </div>
        )}
      </div>
    </details>
  );
}

function GraphPanel({ meta, loading }: { meta?: CoachReply; loading: boolean }) {
  const visited = new Set(meta?.trace.map((t) => t.node) ?? []);
  const specialists = ["tutor", "code_mentor", "lab_coach", "quiz_master", "framing_reviewer", "off_topic"];
  return (
    <div className="card p-5">
      <div className="text-xs font-bold uppercase tracking-widest text-violet-600">LangGraph · live path</div>
      <h3 className="font-display text-lg font-bold">How your question flowed</h3>
      <div className="mt-3 space-y-2">
        <div className="rounded-xl bg-indigo-950 text-white text-xs font-bold text-center py-1.5">START</div>
        <div className="text-center text-slate-400">↓</div>
        <GraphNode visited={visited} loading={loading} id="router" label="router · classify intent" />
        <div className="text-center text-slate-400">↓</div>
        <GraphNode visited={visited} loading={loading} id="retrieve" label="retrieve · curriculum RAG" />
        <div className="text-center text-slate-400">↓ conditional edge</div>
        <div className="grid grid-cols-2 gap-2">
          {specialists.map((s) => (
            <GraphNode visited={visited} loading={loading} key={s} id={s} label={s.replace("_", " ")} />
          ))}
        </div>
        <div className="text-center text-slate-400">↓</div>
        <div className="rounded-xl bg-indigo-950 text-white text-xs font-bold text-center py-1.5">END</div>
      </div>
      {meta && (
        <p className="mt-3 text-xs text-indigo-950/70">
          Router said <b>{meta.intent}</b> ({meta.reason}). Total {(meta.totalMs / 1000).toFixed(2)}s on Groq.
        </p>
      )}
    </div>
  );
}

function GraphNode({ id, label, visited, loading }: { id: string; label: string; visited: Set<string>; loading: boolean }) {
  const on = visited.has(id);
  const s = NODE_STYLE[id];
  return (
    <div
      className={`rounded-xl px-3 py-2 text-xs font-bold text-center transition-all ${on ? "text-white shadow-lg scale-105" : "bg-slate-100 text-slate-500"} ${loading && (id === "router" || id === "retrieve") ? "animate-pulse" : ""}`}
      style={on ? { background: s?.color } : undefined}
    >
      {s?.emoji} {label}
    </div>
  );
}
