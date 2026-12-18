"use client";

import { Check, Eye, EyeOff, KeyRound, Loader2, ShieldCheck, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { KEY_HEADER, KEY_STORAGE, looksLikeGroqKey, maskKey } from "@/lib/byok";
import { useLocal } from "@/lib/useLocal";

/** BYOK: each learner stores their own Groq key in this browser only. */
export function KeySettings() {
  const [key, setKey] = useLocal<string>(KEY_STORAGE, "");
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [show, setShow] = useState(false);
  const [state, setState] = useState<{ kind: "idle" | "testing" | "ok" | "error"; msg?: string }>({ kind: "idle" });

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("open-key-settings", onOpen);
    return () => window.removeEventListener("open-key-settings", onOpen);
  }, []);

  // Lock page scroll and close on Escape while the dialog is open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    setDraft("");
    setShow(false);
    setState({ kind: "idle" });
  };

  const saveAndTest = async () => {
    const k = draft.trim();
    if (!looksLikeGroqKey(k)) {
      setState({ kind: "error", msg: "Groq keys start with gsk_ followed by letters and numbers." });
      return;
    }
    setState({ kind: "testing" });
    const res = await fetch("/api/assistant/verify", { method: "POST", headers: { [KEY_HEADER]: k } }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    if (res?.ok && data.ok) {
      setKey(k);
      setDraft("");
      setState({ kind: "ok", msg: `Key works: ${data.models} models available. Saved in this browser.` });
    } else {
      setState({ kind: "error", msg: data.error ?? "Could not verify the key." });
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-semibold transition-all ${
          key ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" : "bg-amber-100 text-amber-800 hover:bg-amber-200 pulse-ring"
        }`}
        title={key ? "Your Groq key is set" : "Add your Groq API key for the AI Coach"}
      >
        <KeyRound size={15} />
        <span className="hidden xl:inline">{key ? "Key set" : "Add key"}</span>
        <span className={`w-2 h-2 rounded-full ${key ? "bg-emerald-500" : "bg-amber-500"}`} />
      </button>

      {open && createPortal(
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-indigo-950/50 backdrop-blur-sm" onClick={close}>
          <div className="min-h-full flex items-center justify-center p-4">
          <div className="w-full max-w-lg card p-0 overflow-hidden animate-pop text-left" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Groq API key">
            <div className="p-6 text-white bg-gradient-to-br from-fuchsia-500 via-violet-600 to-indigo-600 relative">
              <button onClick={close} className="absolute right-4 top-4 p-1 rounded-lg hover:bg-white/20" aria-label="Close">
                <X size={18} />
              </button>
              <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest opacity-90">
                <KeyRound size={16} /> Bring your own key
              </div>
              <h2 className="font-display text-2xl font-extrabold mt-1 pr-8">Connect the AI Coach to Groq</h2>
              <p className="text-sm opacity-90 mt-1">Each participant uses their own free Groq key, so the room shares no quota and no one shares secrets.</p>
            </div>

            <div className="p-6 space-y-4 bg-white">
              {key && (
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-emerald-50 px-4 py-3">
                  <div className="text-sm">
                    <div className="font-bold text-emerald-800 flex items-center gap-1.5">
                      <Check size={16} /> Key saved
                    </div>
                    <code className="text-xs text-emerald-900/70">{maskKey(key)}</code>
                  </div>
                  <button onClick={() => (setKey(""), setState({ kind: "idle" }))} className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-sm font-bold text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50">
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              )}

              <ol className="text-sm space-y-1 text-indigo-950/80 list-decimal pl-5">
                <li>
                  Open{" "}
                  <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer" className="font-bold text-violet-700 underline">
                    console.groq.com/keys
                  </a>{" "}
                  and sign in (free).
                </li>
                <li>Click <b>Create API Key</b> and copy it (starts with <code>gsk_</code>).</li>
                <li>Paste it below and press <b>Save & test</b>.</li>
              </ol>

              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 min-w-0 flex items-center rounded-2xl border border-violet-200 bg-white focus-within:ring-2 focus-within:ring-violet-300">
                  <input
                    type={show ? "text" : "password"}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && saveAndTest()}
                    placeholder={key ? "Paste a new key to replace" : "gsk_…"}
                    autoComplete="off"
                    spellCheck={false}
                    className="flex-1 min-w-0 bg-transparent px-4 py-3 text-sm font-mono outline-none"
                  />
                  <button onClick={() => setShow(!show)} className="px-3 text-slate-400 hover:text-slate-700" aria-label={show ? "Hide key" : "Show key"}>
                    {show ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <button
                  onClick={saveAndTest}
                  disabled={!draft.trim() || state.kind === "testing"}
                  className="rounded-2xl bg-gradient-to-r from-fuchsia-500 to-violet-600 px-4 py-3 sm:py-0 whitespace-nowrap justify-center font-bold text-white shadow-lg disabled:opacity-40 inline-flex items-center gap-1.5"
                >
                  {state.kind === "testing" ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} Save & test
                </button>
              </div>

              {state.msg && (
                <div className={`rounded-2xl px-4 py-2.5 text-sm font-semibold animate-pop ${state.kind === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-700"}`}>
                  {state.kind === "ok" ? "✅ " : "⚠️ "}
                  {state.msg}
                </div>
              )}

              <div className="flex gap-2 rounded-2xl bg-violet-50 p-3 text-xs text-indigo-950/75">
                <ShieldCheck size={18} className="text-violet-600 shrink-0" />
                <p>
                  Your key is stored <b>only in this browser</b> (localStorage). It is sent to this app&apos;s server with each AI Coach request and passed straight to Groq.
                  It is never saved or logged on the server. On a shared computer, press <b>Remove</b> when you finish, and revoke the key at console.groq.com after the workshop.
                </p>
              </div>
            </div>
          </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
