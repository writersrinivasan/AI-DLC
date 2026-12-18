import Link from "next/link";
import { modules } from "@/data/curriculum";

export function LifecycleRing() {
  const R = 41; // % radius
  return (
    <div className="relative aspect-square w-full max-w-[560px] mx-auto">
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full">
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ec4899" />
            <stop offset="35%" stopColor="#f59e0b" />
            <stop offset="65%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={R} fill="none" stroke="url(#ring)" strokeWidth="1.4" strokeDasharray="2.4 1.6">
          <animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="60s" repeatCount="indefinite" />
        </circle>
      </svg>
      <div className="absolute inset-[24%] rounded-full bg-white/85 backdrop-blur shadow-2xl shadow-violet-200 grid place-items-center text-center p-4">
        <div>
          <div className="text-4xl">♻️</div>
          <div className="font-display text-xl sm:text-2xl font-extrabold leading-tight">
            The AI DLC <span className="rainbow-text">loop</span>
          </div>
          <p className="text-xs sm:text-sm text-indigo-900/60 mt-1">8 stages · 1 project · you go round it, again and again</p>
        </div>
      </div>
      {modules.map((m, i) => {
        const a = (i / modules.length) * 2 * Math.PI - Math.PI / 2;
        const x = 50 + R * Math.cos(a);
        const y = 50 + R * Math.sin(a);
        return (
          <Link
            key={m.id}
            href={`/module/${m.id}`}
            className="absolute -translate-x-1/2 -translate-y-1/2 group"
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            <div
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br ${m.gradient} grid place-items-center text-2xl sm:text-3xl shadow-xl ring-4 ring-white group-hover:scale-110 group-hover:-rotate-6 transition-transform`}
            >
              {m.emoji}
            </div>
            <div className="absolute left-1/2 -translate-x-1/2 mt-1.5 whitespace-nowrap text-[11px] sm:text-xs font-bold bg-white/90 rounded-full px-2 py-0.5 shadow">
              {m.id}. {m.short}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
