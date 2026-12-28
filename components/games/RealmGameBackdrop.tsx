'use client';

import type { IslandSlug } from '@/types';

const LEAF_NODES = [
  { left: '8%', top: '18%', delay: '0s', duration: '7.5s' },
  { left: '19%', top: '68%', delay: '1.4s', duration: '8.2s' },
  { left: '78%', top: '24%', delay: '0.7s', duration: '7.8s' },
  { left: '88%', top: '62%', delay: '2.1s', duration: '8.6s' },
  { left: '46%', top: '12%', delay: '1.8s', duration: '9.0s' },
];

const EMBER_NODES = [
  { left: '12%', bottom: '8%', delay: '0s', duration: '5.5s' },
  { left: '26%', bottom: '4%', delay: '1.1s', duration: '6.2s' },
  { left: '48%', bottom: '10%', delay: '0.6s', duration: '5.8s' },
  { left: '71%', bottom: '6%', delay: '1.7s', duration: '6.4s' },
  { left: '86%', bottom: '12%', delay: '2.3s', duration: '5.9s' },
];

const STAR_NODES = [
  { left: '14%', top: '16%', size: 'h-1.5 w-1.5', delay: '0s' },
  { left: '32%', top: '28%', size: 'h-1 w-1', delay: '0.9s' },
  { left: '66%', top: '14%', size: 'h-1.5 w-1.5', delay: '1.5s' },
  { left: '84%', top: '34%', size: 'h-1 w-1', delay: '0.4s' },
  { left: '22%', top: '76%', size: 'h-1 w-1', delay: '2.0s' },
  { left: '76%', top: '78%', size: 'h-1.5 w-1.5', delay: '1.2s' },
];

export function RealmGameBackdrop({
  slug,
  accentHex,
  secondaryHex,
  reducedMotion,
}: {
  slug: IslandSlug;
  accentHex: string;
  secondaryHex: string;
  reducedMotion: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Element-tinted cosmic gradient wash */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 18% 22%, ${accentHex}20 0%, transparent 45%), radial-gradient(circle at 82% 76%, ${secondaryHex}1c 0%, transparent 48%), linear-gradient(180deg, #07091A 0%, #0A0D24 55%, #060817 100%)`,
        }}
      />

      {/* Prithvi: Soft drifting emerald leaves */}
      {slug === 'prithvi' ? (
        <div className="absolute inset-0">
          {LEAF_NODES.map((leaf, i) => (
            <span
              key={i}
              className={`absolute h-3 w-5 rounded-tl-full rounded-br-full border border-emerald-300/35 bg-emerald-400/20 ${
                reducedMotion ? '' : 'yukti-animate-float'
              }`}
              style={{
                left: leaf.left,
                top: leaf.top,
                animationDelay: leaf.delay,
                animationDuration: leaf.duration,
              }}
            />
          ))}
        </div>
      ) : null}

      {/* Jal: Tranquil expanding ripple rings */}
      {slug === 'jal' ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="h-[420px] w-[420px] rounded-full border border-sky-400/15 bg-sky-400/[0.03] blur-[1px]" />
          <span className="absolute h-[640px] w-[640px] rounded-full border border-teal-300/10" />
        </div>
      ) : null}

      {/* Agni: Rising warm golden fire embers */}
      {slug === 'agni' ? (
        <div className="absolute inset-0">
          {EMBER_NODES.map((ember, i) => (
            <span
              key={i}
              className={`absolute h-2 w-2 rounded-full bg-amber-300/65 shadow-[0_0_12px_rgba(251,146,60,0.85)] ${
                reducedMotion ? '' : 'yukti-animate-twinkle'
              }`}
              style={{
                left: ember.left,
                bottom: ember.bottom,
                animationDelay: ember.delay,
                animationDuration: ember.duration,
              }}
            />
          ))}
        </div>
      ) : null}

      {/* Vayu: Subtle sky-cyan air streams */}
      {slug === 'vayu' ? (
        <svg
          viewBox="0 0 1200 600"
          className="absolute inset-0 h-full w-full opacity-25"
          preserveAspectRatio="none"
        >
          <path
            d="M -60 180 C 260 110, 580 260, 1260 140"
            fill="none"
            stroke="#7DD3FC"
            strokeWidth="1.5"
            strokeDasharray="10 18"
          />
          <path
            d="M -40 430 C 320 350, 740 480, 1240 360"
            fill="none"
            stroke="#E0F2FE"
            strokeWidth="1.2"
            strokeDasharray="6 14"
          />
        </svg>
      ) : null}

      {/* Akash: Subtle celestial starlight grid + constellations */}
      {slug === 'akash' ? (
        <>
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(rgba(192, 132, 252, 0.38) 1px, transparent 1px)',
              backgroundSize: '44px 44px',
            }}
          />
          {STAR_NODES.map((star, i) => (
            <span
              key={i}
              className={`absolute rounded-full bg-purple-200 shadow-[0_0_10px_rgba(192,132,252,0.85)] ${star.size} ${
                reducedMotion ? '' : 'yukti-animate-twinkle'
              }`}
              style={{ left: star.left, top: star.top, animationDelay: star.delay }}
            />
          ))}
        </>
      ) : null}
    </div>
  );
}
