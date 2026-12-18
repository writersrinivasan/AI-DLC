"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { highlight } from "sugar-high";

const LANG_STYLE: Record<string, string> = {
  python: "from-sky-400 to-yellow-300",
  bash: "from-emerald-400 to-lime-300",
  json: "from-amber-400 to-orange-400",
  markdown: "from-fuchsia-400 to-pink-300",
  text: "from-slate-300 to-slate-400",
};

export function CodeBlock({ code, lang = "python", title, maxHeight }: { code: string; lang?: string; title?: string; maxHeight?: number }) {
  const [copied, setCopied] = useState(false);
  const html = lang === "python" || lang === "json" ? highlight(code) : null;

  return (
    <div className="code-block group relative rounded-2xl overflow-hidden bg-slate-950 ring-1 ring-white/10 shadow-xl shadow-indigo-900/20">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900/80 border-b border-white/5">
        <div className="flex items-center gap-2">
          <span className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-300" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          </span>
          <span className={`ml-2 text-[11px] font-bold uppercase tracking-wider bg-gradient-to-r ${LANG_STYLE[lang] ?? LANG_STYLE.text} bg-clip-text text-transparent`}>
            {title ?? lang}
          </span>
        </div>
        <button
          onClick={() => {
            navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white px-2 py-1 rounded-lg hover:bg-white/10"
        >
          {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="p-4 overflow-auto text-[13px] leading-relaxed font-mono text-slate-100" style={maxHeight ? { maxHeight } : undefined}>
        {html ? <code dangerouslySetInnerHTML={{ __html: html }} /> : <code>{code}</code>}
      </pre>
    </div>
  );
}
