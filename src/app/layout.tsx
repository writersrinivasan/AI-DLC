import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AI DLC Studio: 3-day hands-on AI Development Life Cycle workshop",
  description:
    "Hands-on labs, playgrounds and an agentic AI coach (LangGraph + Groq) for a 6-hour, 3-day AI Development Life Cycle workshop built around Student Performance Risk Prediction.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} ${bricolage.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="relative min-h-full flex flex-col font-sans overflow-x-hidden">
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="blob w-[38rem] h-[38rem] bg-pink-300 -top-40 -left-40" />
          <div className="blob w-[32rem] h-[32rem] bg-violet-300 top-1/3 -right-40" style={{ animationDelay: "-6s" }} />
          <div className="blob w-[30rem] h-[30rem] bg-cyan-200 bottom-0 left-1/4" style={{ animationDelay: "-12s" }} />
          <div className="blob w-[22rem] h-[22rem] bg-amber-200 top-10 right-1/3" style={{ animationDelay: "-3s" }} />
        </div>
        <Navbar />
        <main className="flex-1 w-full">{children}</main>
        <footer className="mt-20 border-t border-violet-100 bg-white/60 backdrop-blur">
          <div className="h-1.5 rainbow-bar" />
          <div className="mx-auto max-w-7xl px-5 py-8 flex flex-col md:flex-row gap-4 justify-between text-sm text-indigo-900/70">
            <p>
              <span className="font-display font-bold text-indigo-950">AI DLC Studio</span> · 3 days × 2 hours · Student Performance Risk Prediction ·
              synthetic data only
            </p>
            <div className="flex gap-4 font-medium">
              <Link href="/trainer" className="hover:text-fuchsia-600">Trainer Hub</Link>
              <Link href="/library" className="hover:text-fuchsia-600">Library</Link>
              <a href="/starter-kit/aidlc-starter-kit.zip" className="hover:text-fuchsia-600">Starter kit (.zip)</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
