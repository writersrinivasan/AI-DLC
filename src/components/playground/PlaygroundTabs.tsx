"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { DatasetDetective } from "./DatasetDetective";
import { DriftRadar } from "./DriftRadar";
import { FramingCanvas } from "./FramingCanvas";
import { RequestBuilder } from "./RequestBuilder";
import { ThresholdLab } from "./ThresholdLab";

const TOOLS = [
  { id: "canvas", label: "Framing Canvas", emoji: "🎯", module: "M1", color: "from-fuchsia-500 to-pink-500", C: FramingCanvas },
  { id: "detective", label: "Dataset Detective", emoji: "🕵️", module: "M2–3", color: "from-orange-500 to-amber-400", C: DatasetDetective },
  { id: "threshold", label: "Threshold Lab", emoji: "🎚️", module: "M5", color: "from-sky-500 to-indigo-500", C: ThresholdLab },
  { id: "api", label: "API Request Builder", emoji: "🚀", module: "M6", color: "from-cyan-400 to-blue-500", C: RequestBuilder },
  { id: "drift", label: "Drift Radar", emoji: "📡", module: "M7", color: "from-emerald-500 to-teal-500", C: DriftRadar },
] as const;

export function PlaygroundTabs() {
  const params = useSearchParams();
  const router = useRouter();
  const current = TOOLS.find((t) => t.id === params.get("tool")) ?? TOOLS[1];
  const Tool = current.C;

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-2">
        {TOOLS.map((t) => (
          <button
            key={t.id}
            onClick={() => router.replace(`/playground?tool=${t.id}`, { scroll: false })}
            className={`shrink-0 rounded-2xl px-4 py-3 text-left transition-all ${
              t.id === current.id ? `bg-gradient-to-br ${t.color} text-white shadow-xl scale-[1.03]` : "bg-white/80 hover:bg-white shadow-sm"
            }`}
          >
            <div className="text-xl">{t.emoji}</div>
            <div className="font-bold text-sm">{t.label}</div>
            <div className={`text-[11px] font-bold ${t.id === current.id ? "text-white/80" : "text-indigo-900/50"}`}>{t.module}</div>
          </button>
        ))}
      </div>
      <div className="mt-4 animate-pop" key={current.id}>
        <Tool />
      </div>
    </div>
  );
}
