"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, Terminal } from "lucide-react";

const COMMANDS = ["cp .env.example .env.local", "npm run dev"];

export function QuickStartTerminal() {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(COMMANDS.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors in non-secure contexts
    }
  }

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0b0b0d]/90 text-left shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)] backdrop-blur-xl">
      {/* Top specular highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent"
      />

      {/* Window chrome */}
      <div className="flex items-center justify-between border-b border-white/[0.07] bg-white/[0.025] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="ml-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
            <Terminal className="size-3.5 text-primary" />
            Quick start
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] font-medium text-zinc-300 transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
          aria-label="Copy quick start commands"
        >
          {copied ? (
            <>
              <Check className="size-3 text-primary" />
              <span className="text-primary">Copied</span>
            </>
          ) : (
            <>
              <Copy className="size-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Compact 2-column body */}
      <div className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:px-5 sm:py-4">
        <div className="space-y-1.5 font-mono text-xs sm:text-sm">
          <div className="flex items-center gap-3">
            <span className="select-none text-primary">$</span>
            <code className="text-zinc-100">cp .env.example .env.local</code>
          </div>
          <div className="flex items-center gap-3">
            <span className="select-none text-primary">$</span>
            <code className="text-zinc-100">npm run dev</code>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-xl border border-primary/35 bg-primary/10 px-3.5 py-2 font-mono text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-black"
          >
            /admin
            <ArrowUpRight className="size-3.5" />
          </Link>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 font-mono text-xs font-medium text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
          >
            /blog
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
