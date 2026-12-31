'use client';

import Link from 'next/link';
import { Compass, Gamepad2, RefreshCw, Sparkles, WifiOff } from 'lucide-react';

export default function OfflineFallbackPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 py-12 text-center">
      <div className="yukti-hud-frame yukti-glass w-full space-y-6 rounded-3xl border border-[#D8B978]/40 bg-[#090C22]/90 p-7 shadow-2xl sm:p-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/35 bg-cyan-400/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-cyan-200">
          <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
          Offline Mode Active
        </span>

        <div className="space-y-2">
          <h1 className="font-[family-name:var(--font-display),Georgia,serif] text-3xl font-semibold text-white sm:text-4xl">
            Your Sanctuary Still Works Offline
          </h1>
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-300">
            This specific route wasn&apos;t cached before your connection dropped,
            or your device is currently offline. Your locally saved crystals,
            games, Shanti Sthal breathing tools, and Dashboard stay ready below.
          </p>
        </div>

        <div className="grid gap-3 text-left sm:grid-cols-2">
          <Link
            href="/world"
            className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/5 p-4 transition hover:border-[#D8B978]/60 hover:bg-white/10"
          >
            <Compass className="h-5 w-5 shrink-0 text-[#D8B978]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-white">Five Realms Map</p>
              <p className="text-xs text-slate-400">Open Prithvi, Jal, Agni, Vayu &amp; Akash</p>
            </div>
          </Link>

          <Link
            href="/play/memory-garden"
            className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/5 p-4 transition hover:border-emerald-300/60 hover:bg-white/10"
          >
            <Gamepad2 className="h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-white">Memory Garden</p>
              <p className="text-xs text-slate-400">Play offline and save progress locally</p>
            </div>
          </Link>

          <Link
            href="/shanti"
            className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/5 p-4 transition hover:border-sky-300/60 hover:bg-white/10"
          >
            <Sparkles className="h-5 w-5 shrink-0 text-sky-300" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-white">Shanti Sthal</p>
              <p className="text-xs text-slate-400">Guided lotus breathing &amp; calm reflection</p>
            </div>
          </Link>

          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/5 p-4 transition hover:border-amber-300/60 hover:bg-white/10"
          >
            <Compass className="h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-white">Journey Dashboard</p>
              <p className="text-xs text-slate-400">Review streaks, XP, badges &amp; crystals</p>
            </div>
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D8B978] px-6 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A] hover:bg-[#EFE4C8]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retry Connection
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-5 py-2 text-xs font-semibold text-white hover:bg-white/10"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
