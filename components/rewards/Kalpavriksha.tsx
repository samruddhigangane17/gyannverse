'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useHydrated } from '@/components/games/useHydrated';
import { getKalpavrikshaStage, useAppStore } from '@/store/useAppStore';

export function Kalpavriksha({ compact = false }: { compact?: boolean }) {
  const hydrated = useHydrated();
  const crystals = useAppStore((s) => s.crystals);
  const sessions = useAppStore((s) => s.sessions);
  const mindfulnessCount = useAppStore((s) => s.mindfulnessCount);
  const storedReducedMotion = useAppStore((s) => s.settings.reducedMotion);
  const reducedMotion = hydrated ? storedReducedMotion : false;

  const { stage, label, progressPct } = getKalpavrikshaStage({
    crystals: hydrated ? crystals : 0,
    sessions: hydrated ? sessions : [],
    mindfulnessCount: hydrated ? mindfulnessCount : 0,
  });

  const haloScale = 0.72 + stage * 0.08;
  const glowOpacity = 0.35 + stage * 0.1;

  return (
    <div
      className={`yukti-hud-frame relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#D8B978]/40 bg-[#0B0E24]/75 shadow-[0_24px_60px_rgba(3,5,20,0.68)] backdrop-blur-xl ${
        compact ? 'min-h-[240px] p-4' : 'min-h-[340px] p-5 sm:p-6'
      }`}
    >
      <span className="yukti-hud-corner yukti-hud-corner-tl z-20" aria-hidden="true" />
      <span className="yukti-hud-corner yukti-hud-corner-tr z-20" aria-hidden="true" />
      <span className="yukti-hud-corner yukti-hud-corner-bl z-20" aria-hidden="true" />
      <span className="yukti-hud-corner yukti-hud-corner-br z-20" aria-hidden="true" />

      {/* Scenic Sanctuary Backdrop Inside Showcase Window */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <Image
          src="/images/islands/world-backdrop.webp"
          alt=""
          fill
          className="object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(245,208,122,0.16)_0%,rgba(20,16,52,0.65)_52%,rgba(8,10,28,0.92)_100%)]" />
      </div>

      {/* Top Stage Pill */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-1.5">
        <span
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D8B978]/45 bg-[#090B1A]/75 font-semibold uppercase text-[#EFE4C8] backdrop-blur-md ${
            compact
              ? 'px-2.5 py-0.5 text-[10px] tracking-[0.14em]'
              : 'px-3 py-1 text-[11px] tracking-[0.2em]'
          }`}
        >
          <Sparkles className="h-3 w-3 shrink-0 text-[#D8B978]" aria-hidden="true" />
          Kalpavriksha · Stage {stage}/5
        </span>
        <span
          className={`whitespace-nowrap rounded-full border border-white/15 bg-[#090B1A]/70 font-medium text-slate-300 backdrop-blur ${
            compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
          }`}
        >
          {hydrated ? crystals : 0}/5 Crystals
        </span>
      </div>

      {/* Floating Photorealistic Kalpavriksha Island with Golden Halo */}
      <div className="relative z-10 my-2 flex flex-1 items-center justify-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-44 w-44 rounded-full bg-[#FDE68A]/30 blur-3xl transition-all duration-700"
          style={{ opacity: glowOpacity, transform: `scale(${haloScale})` }}
        />

        {/* Delicate glowing orbital trail matching the Dashboard sanctuary card */}
        <svg
          aria-hidden="true"
          viewBox="0 0 360 150"
          className="pointer-events-none absolute inset-x-0 bottom-4 mx-auto w-[92%] opacity-65"
        >
          <ellipse
            cx="180"
            cy="88"
            rx="162"
            ry="34"
            fill="none"
            stroke="#FDE68A"
            strokeWidth="1.2"
            strokeDasharray="4 6"
          />
        </svg>

        <motion.div
          animate={reducedMotion ? undefined : { y: [0, -7, 0] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
          className={compact ? 'w-48' : 'w-64 sm:w-72'}
        >
          <Image
            src="/images/islands/kalpavriksha.webp"
            alt={`Kalpavriksha tree at stage ${stage} of 5: ${label}`}
            width={512}
            height={512}
            className="h-auto w-full drop-shadow-[0_18px_36px_rgba(216,185,120,0.38)]"
          />
        </motion.div>
      </div>

      {/* Bottom Growth Label & Progress Bar */}
      <div className="relative z-10 rounded-2xl border border-white/15 bg-[#090B1A]/75 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-white">{label}</span>
          <span className="font-mono text-[#D8B978]">{progressPct}%</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-[#D8B978] to-purple-400 transition-all duration-700"
            style={{ width: `${Math.max(8, progressPct)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
