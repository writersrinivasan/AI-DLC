import type { Metadata } from "next";
import { Suspense } from "react";
import { PlaygroundTabs } from "@/components/playground/PlaygroundTabs";

export const metadata: Metadata = { title: "Playground · AI DLC Studio" };

export default function PlaygroundPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-8">
      <h1 className="font-display text-5xl font-extrabold">
        Hands-on <span className="rainbow-text">Playground</span> 🧪
      </h1>
      <p className="mt-2 text-lg text-indigo-950/70 max-w-3xl">
        Five interactive tools, one for each stage of the lifecycle. They run on the workshop&apos;s real dataset in your browser with nothing to install, which makes
        them ideal for live demos and for learners who are still setting up Python.
      </p>
      <div className="mt-6">
        <Suspense fallback={<div className="card p-10 text-center">Loading tools…</div>}>
          <PlaygroundTabs />
        </Suspense>
      </div>
    </div>
  );
}
