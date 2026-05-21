"use client";

import Link from "next/link";
import { useLayoutStore } from "@/store/layout";
import { cn } from "@/lib/utils";

const MODES = [
  { id: "standard" as const, label: "Standard" },
  { id: "research" as const, label: "Research" },
  { id: "medical" as const, label: "Medical" },
];

export function Nav() {
  const { mode, setMode, compareIds } = useLayoutStore();

  return (
    <header className="border-b border-surface-border bg-surface/80 backdrop-blur sticky top-0 z-50">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold text-accent">
          <span className="text-lg">◈</span>
          <span>NutriSpectrum</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link href="/search" className="rounded px-3 py-1.5 hover:bg-surface-elevated">
            Search
          </Link>
          <Link
            href="/compare"
            className="rounded px-3 py-1.5 hover:bg-surface-elevated"
          >
            Compare
            {compareIds.length > 0 && (
              <span className="ml-1 rounded-full bg-accent/20 px-1.5 text-xs text-accent">
                {compareIds.length}
              </span>
            )}
          </Link>
          <Link href="/assistant" className="rounded px-3 py-1.5 hover:bg-surface-elevated">
            AI Assistant
          </Link>
        </nav>
        <div className="flex rounded-lg border border-surface-border p-0.5">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition",
                mode === m.id
                  ? "bg-accent text-black"
                  : "text-gray-400 hover:text-white"
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
