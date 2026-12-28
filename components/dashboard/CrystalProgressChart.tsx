'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Droplets, Flame, Leaf, Sparkles, Wind } from 'lucide-react';
import { FlowLink } from '@/components/layout/FlowLink';
import { useAppStore } from '@/store/useAppStore';
import type { GameId, IslandSlug } from '@/types';

export interface CrystalDatum {
  slug: IslandSlug;
  gameId: GameId;
  name: string;
  domain: string;
  sessions: number;
  progress: number;
  accuracy: number;
  color: string;
}

function ElementIcon({
  slug,
  color,
}: {
  slug: IslandSlug;
  color: string;
}) {
  const props = { className: 'h-3.5 w-3.5', style: { color }, 'aria-hidden': true as const };
  switch (slug) {
    case 'prithvi':
      return <Leaf {...props} />;
    case 'jal':
      return <Droplets {...props} />;
    case 'agni':
      return <Flame {...props} />;
    case 'vayu':
      return <Wind {...props} />;
    case 'akash':
      return <Sparkles {...props} />;
  }
}

export function CrystalProgressChart({
  data,
}: {
  data: CrystalDatum[];
}) {
  const reducedMotion = useAppStore((s) => s.settings.reducedMotion);
  const [hoveredSlug, setHoveredSlug] = useState<IslandSlug | null>(null);

  const activeItem = hoveredSlug
    ? data.find((d) => d.slug === hoveredSlug)
    : undefined;

  return (
    <div className="flex flex-1 flex-col justify-between">
      {/* Faceted Glowing Crystal Pillars */}
      <div
        className="mt-4 grid h-60 grid-cols-5 items-end gap-2 px-1 pb-2 sm:gap-4 sm:px-3"
        role="list"
        aria-label="Island skill progress bars"
      >
        {data.map((item, idx) => {
          const pct = Math.max(0, Math.min(100, item.progress));
          // Scale crystal obelisk height from 26px (when 0) up to 150px (when 100)
          const crystalHeight = Math.round(26 + (pct / 100) * 124);
          const isEmpty = pct === 0;

          return (
            <div
              key={item.slug}
              role="listitem"
              className="group flex flex-col items-center justify-end"
              onMouseEnter={() => setHoveredSlug(item.slug)}
              onMouseLeave={() => setHoveredSlug(null)}
            >
              <FlowLink
                href={`/play/${item.gameId}`}
                flowLabel={`Entering ${item.name}`}
                accentHex={item.color}
                aria-label={`${item.name} (${item.domain}): ${pct}% progress`}
                className="flex w-full flex-col items-center rounded-2xl py-1 transition hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-[#D8B978]"
              >
                {/* Numeric Score above Peak */}
                <span className="mb-2 font-mono text-xs font-bold text-[#EFE4C8] sm:text-sm">
                  {pct}
                </span>

                {/* Animated Crystal Obelisk SVG */}
                <motion.div
                  initial={reducedMotion ? false : { scaleY: 0.25, opacity: 0.5 }}
                  animate={{ scaleY: 1, opacity: isEmpty ? 0.62 : 1 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.75,
                    delay: reducedMotion ? 0 : idx * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    height: `${crystalHeight}px`,
                    transformOrigin: 'bottom center',
                    filter: `drop-shadow(0 0 ${isEmpty ? 8 : 16}px ${item.color}99)`,
                  }}
                  className="relative flex w-8 items-end justify-center sm:w-10"
                >
                  <svg
                    viewBox="0 0 48 140"
                    preserveAspectRatio="none"
                    className="h-full w-full overflow-visible"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient
                        id={`pillar-main-${item.slug}`}
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="100%"
                      >
                        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                        <stop offset="35%" stopColor={item.color} stopOpacity="0.95" />
                        <stop offset="100%" stopColor="#141132" stopOpacity="0.92" />
                      </linearGradient>
                    </defs>

                    {/* Outer crystal silhouette */}
                    <polygon
                      points="24,2 44,24 41,134 24,139 7,134 4,24"
                      fill={`url(#pillar-main-${item.slug})`}
                      stroke="#F8FAFC"
                      strokeOpacity="0.65"
                      strokeWidth="1.2"
                    />
                    {/* Left bright highlight facet */}
                    <polygon
                      points="24,2 24,139 7,134 4,24"
                      fill="#FFFFFF"
                      opacity="0.24"
                    />
                    {/* Right shaded facet */}
                    <polygon
                      points="24,2 44,24 41,134 24,139"
                      fill="#07091B"
                      opacity="0.26"
                    />
                    {/* Inner vertical specular ridge */}
                    <line
                      x1="24"
                      y1="2"
                      x2="24"
                      y2="138"
                      stroke="#FFFFFF"
                      strokeOpacity="0.72"
                      strokeWidth="1.1"
                    />
                    {/* Shoulder ridge */}
                    <polyline
                      points="4,24 24,30 44,24"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeOpacity="0.55"
                      strokeWidth="1"
                    />
                  </svg>
                </motion.div>

                {/* Glowing Base Pool */}
                <span
                  aria-hidden="true"
                  className="-mt-1 h-2 w-10 rounded-full blur-[3px] transition-opacity group-hover:opacity-100 sm:w-12"
                  style={{
                    backgroundColor: item.color,
                    opacity: isEmpty ? 0.3 : 0.68,
                  }}
                />

                {/* Element Glyph + Island Name */}
                <span className="mt-2.5 flex items-center gap-1 text-xs font-semibold text-white">
                  <ElementIcon slug={item.slug} color={item.color} />
                  <span>{item.name}</span>
                </span>
              </FlowLink>
            </div>
          );
        })}
      </div>

      {/* Clean Interactive Domain Detail Strip */}
      <div className="mt-2 flex min-h-8 items-center justify-between rounded-2xl border border-white/10 bg-[#080A1E]/65 px-4 py-1.5 text-xs text-slate-300">
        {activeItem ? (
          <>
            <span>
              <strong className="text-white">{activeItem.name}</strong> ·{' '}
              {activeItem.domain}
            </span>
            <span className="text-[#EFE4C8]">
              {activeItem.sessions} {activeItem.sessions === 1 ? 'run' : 'runs'} ·{' '}
              {activeItem.accuracy}% accuracy
            </span>
          </>
        ) : (
          <>
            <span>Hover or select any elemental crystal to inspect or play</span>
            <span className="text-[#D8B978]">Max 100 per realm</span>
          </>
        )}
      </div>
    </div>
  );
}
