"use client";

import { Bot, BookOpen, FlaskConical, GraduationCap, Menu, Presentation, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { KeySettings } from "@/components/KeySettings";

const links = [
  { href: "/day/1", label: "Day 1", dot: "bg-pink-500" },
  { href: "/day/2", label: "Day 2", dot: "bg-violet-500" },
  { href: "/day/3", label: "Day 3", dot: "bg-emerald-500" },
  { href: "/playground", label: "Playground", icon: FlaskConical },
  { href: "/assistant", label: "AI Coach", icon: Bot },
  { href: "/library", label: "Library", icon: BookOpen },
  { href: "/trainer", label: "Trainer Hub", icon: Presentation },
];

export function Navbar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => path === href || (href !== "/" && path.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-white/70 bg-white/70 backdrop-blur-xl">
      <nav className="mx-auto max-w-7xl px-5 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="grid place-items-center w-9 h-9 rounded-xl bg-gradient-to-br from-pink-500 via-violet-500 to-cyan-400 text-white shadow-lg shadow-violet-300 group-hover:rotate-12 transition-transform">
            <GraduationCap size={20} />
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight">
            AI<span className="rainbow-text">·DLC</span> Studio
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-1">
          {links.map((l) => {
            const Icon = l.icon;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold transition-all ${
                  active(l.href)
                    ? "bg-gradient-to-r from-fuchsia-500 to-violet-600 text-white shadow-md shadow-fuchsia-200"
                    : "text-indigo-950/75 hover:bg-violet-50 hover:text-violet-700"
                }`}
              >
                {l.dot && <span className={`w-2 h-2 rounded-full ${active(l.href) ? "bg-white" : l.dot}`} />}
                {Icon && <Icon size={15} />}
                {l.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-1">
          <KeySettings />
          <button className="lg:hidden p-2 rounded-xl hover:bg-violet-50" onClick={() => setOpen(!open)} aria-label="Toggle menu">
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="lg:hidden border-t border-violet-100 bg-white/95 px-5 py-3 grid gap-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`px-3 py-2 rounded-xl font-semibold ${active(l.href) ? "bg-violet-100 text-violet-700" : ""}`}
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
