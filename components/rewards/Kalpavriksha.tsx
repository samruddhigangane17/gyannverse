'use client';

import { motion } from 'framer-motion';
import { getKalpavrikshaStage, useAppStore } from '@/store/useAppStore';

const BLOOM_COLORS = ['#34D399', '#38BDF8', '#FB923C', '#7DD3FC', '#C084FC'];

export function Kalpavriksha({ compact = false }: { compact?: boolean }) {
  const crystals = useAppStore((s) => s.crystals);
  const sessions = useAppStore((s) => s.sessions);
  const mindfulnessCount = useAppStore((s) => s.mindfulnessCount);
  const reducedMotion = useAppStore((s) => s.settings.reducedMotion);

  const { stage, label, progressPct } = getKalpavrikshaStage({
    crystals,
    sessions,
    mindfulnessCount,
  });

  const activeBranches = Math.max(1, Math.min(5, stage + 1));

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-[#D8B978]/30 bg-gradient-to-b from-[#1A1638]/90 to-[#0E1328]/90 ${
        compact ? 'p-4' : 'p-6'
      }`}
    >
      <div className="relative flex items-center justify-center">
        <div
          className="absolute h-36 w-36 rounded-full bg-[#D8B978]/15 blur-2xl"
          aria-hidden="true"
        />
        <svg
          viewBox="0 0 200 180"
          className={compact ? 'h-36 w-40' : 'h-48 w-56'}
          role="img"
          aria-label={`Kalpavriksha tree at stage ${stage} of 5: ${label}`}
        >
          {/* Floating island soil base */}
          <ellipse cx="100" cy="154" rx="64" ry="12" fill="#2A2454" />
          <path d="M46 154 L100 174 L154 154 Z" fill="#181534" />

          {/* Luminous trunk */}
          <path
            d="M94 154 C94 126, 90 105, 86 86 M106 154 C106 126, 110 105, 114 86 M100 154 L100 72"
            stroke="#D8B978"
            strokeWidth={4 + stage * 0.5}
            strokeLinecap="round"
            fill="none"
          />

          {/* Branches */}
          {activeBranches >= 1 && (
            <path d="M100 105 C78 96, 62 84, 54 70" stroke="#D8B978" strokeWidth="3" fill="none" strokeLinecap="round" />
          )}
          {activeBranches >= 2 && (
            <path d="M100 105 C122 96, 138 84, 146 70" stroke="#D8B978" strokeWidth="3" fill="none" strokeLinecap="round" />
          )}
          {activeBranches >= 3 && (
            <path d="M100 84 C84 68, 74 54, 72 42" stroke="#D8B978" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          )}
          {activeBranches >= 4 && (
            <path d="M100 84 C116 68, 126 54, 128 42" stroke="#D8B978" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          )}

          {/* Canopy blooms colored by the five elements */}
          {BLOOM_COLORS.slice(0, activeBranches).map((color, i) => {
            const positions = [
              [54, 68, 18 + stage * 2],
              [146, 68, 18 + stage * 2],
              [72, 42, 16 + stage * 2],
              [128, 42, 16 + stage * 2],
              [100, 32, 20 + stage * 2],
            ];
            const [cx, cy, r] = positions[i];
            return (
              <g key={color}>
                <circle cx={cx} cy={cy} r={r + 5} fill={color} opacity="0.2" />
                <motion.circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={color}
                  opacity="0.72"
                  animate={
                    reducedMotion
                      ? undefined
                      : { scale: [1, 1.07, 1], opacity: [0.65, 0.85, 0.65] }
                  }
                  transition={{
                    duration: 3 + i * 0.4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              </g>
            );
          })}

          {/* Golden blossom sparks at higher stages */}
          {stage >= 2 && (
            <g fill="#FDE68A">
              <circle cx="44" cy="54" r="2.2" />
              <circle cx="155" cy="52" r="2.2" />
              <circle cx="100" cy="18" r="2.8" />
            </g>
          )}
        </svg>
      </div>

      <div className="mt-2 w-full space-y-1.5 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D8B978]">
          Kalpavriksha · Stage {stage}/5
        </p>
        <p className="text-sm font-semibold text-white">{label}</p>
        <div className="mx-auto h-1.5 w-44 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-[#D8B978] to-purple-400 transition-all duration-500"
            style={{ width: `${Math.max(8, progressPct)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
