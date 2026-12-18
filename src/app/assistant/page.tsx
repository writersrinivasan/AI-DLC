import type { Metadata } from "next";
import { Suspense } from "react";
import { CoachChat } from "@/components/CoachChat";

export const metadata: Metadata = { title: "AI Coach · AI DLC Studio" };

export default function AssistantPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-extrabold">
            AI <span className="rainbow-text">Coach</span> 🤖
          </h1>
          <p className="text-indigo-950/70">Agentic tutor built with LangGraph.js, with answers powered by Groq. It is grounded in this workshop&apos;s labs and concepts.</p>
        </div>
      </div>
      <Suspense fallback={<div className="card p-10 text-center">Loading coach…</div>}>
        <CoachChat />
      </Suspense>
    </div>
  );
}
