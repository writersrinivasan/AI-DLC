"use client";

import { CheckCircle2, Circle, RotateCcw } from "lucide-react";
import { useChecklist } from "@/lib/useLocal";

export function Checklist({ id, items, color = "from-emerald-400 to-teal-500" }: { id: string; items: string[]; color?: string }) {
  const { done, toggle, reset } = useChecklist(`check:${id}`);
  const pct = Math.round((done.filter((d) => items.includes(d)).length / items.length) * 100);

  return (
    <div>
      <div className="flex items-center gap-3 mb-3">
        <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
          <div className={`h-full bg-gradient-to-r ${color} transition-all duration-500`} style={{ width: `${pct}%` }} />
        </div>
        <span className="text-xs font-bold tabular-nums w-10 text-right">{pct}%</span>
        <button onClick={reset} className="text-slate-400 hover:text-slate-700" aria-label="Reset checklist" title="Reset">
          <RotateCcw size={14} />
        </button>
      </div>
      <ul className="space-y-1.5">
        {items.map((item) => {
          const checked = done.includes(item);
          return (
            <li key={item}>
              <button
                onClick={() => toggle(item)}
                className={`w-full flex items-start gap-2.5 text-left px-3 py-2 rounded-xl transition-colors ${checked ? "bg-emerald-50" : "hover:bg-violet-50"}`}
              >
                {checked ? (
                  <CheckCircle2 size={18} className="text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <Circle size={18} className="text-slate-300 shrink-0 mt-0.5" />
                )}
                <span className={`text-sm ${checked ? "line-through text-slate-400" : ""}`}>{item}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
