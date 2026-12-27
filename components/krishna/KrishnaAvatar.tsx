'use client';

export function KrishnaAvatar({ size = 64 }: { size?: number }) {
  return (
    <div
      className="relative shrink-0 select-none"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-sky-400/35 via-indigo-400/20 to-[#D8B978]/40 blur-md" />
      <svg
        viewBox="0 0 96 96"
        width={size}
        height={size}
        className="relative drop-shadow-[0_0_12px_rgba(56,189,248,0.45)]"
      >
        <defs>
          <radialGradient id="krishnaAura" cx="50%" cy="45%" r="50%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
            <stop offset="65%" stopColor="#6366F1" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#111126" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="krishnaSkin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
          <linearGradient id="krishnaGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="100%" stopColor="#D8B978" />
          </linearGradient>
        </defs>

        <circle cx="48" cy="48" r="46" fill="url(#krishnaAura)" />
        <circle
          cx="48"
          cy="48"
          r="42"
          fill="none"
          stroke="url(#krishnaGold)"
          strokeWidth="1.2"
          strokeOpacity="0.55"
        />

        {/* Peacock feather above crown */}
        <path
          d="M54 20 C62 8, 72 10, 68 20 C64 26, 56 26, 54 20 Z"
          fill="#0EA5E9"
          opacity="0.9"
        />
        <ellipse cx="62" cy="17" rx="4.2" ry="5.5" fill="#1E1B4B" />
        <circle cx="62" cy="16.5" r="2.2" fill="#34D399" />
        <circle cx="62" cy="16.5" r="1" fill="#FDE68A" />

        {/* Golden crown (Mukut) */}
        <path
          d="M34 34 L38 22 L48 27 L58 22 L62 34 Z"
          fill="url(#krishnaGold)"
        />
        <circle cx="48" cy="24" r="2" fill="#38BDF8" />

        {/* Flowing dark hair & shoulders */}
        <path
          d="M30 46 C28 32, 36 27, 48 27 C60 27, 68 32, 66 46 C68 54, 65 60, 60 62 L36 62 C31 60, 28 54, 30 46 Z"
          fill="#1E1B4B"
        />
        <path
          d="M24 84 C26 68, 36 62, 48 62 C60 62, 70 68, 72 84 Z"
          fill="#D8B978"
        />
        <path
          d="M29 84 C31 71, 39 66, 48 66 C57 66, 65 71, 67 84 Z"
          fill="#1D4ED8"
          opacity="0.85"
        />

        {/* Peaceful face */}
        <ellipse cx="48" cy="46" rx="14" ry="15.5" fill="url(#krishnaSkin)" />

        {/* Tilak */}
        <path
          d="M46.5 34 L48 39 L49.5 34"
          fill="none"
          stroke="#FEF3C7"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Calm eyes & gentle smile */}
        <path
          d="M40 44 Q43 42.5 45.5 44"
          fill="none"
          stroke="#0F172A"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M50.5 44 Q53 42.5 56 44"
          fill="none"
          stroke="#0F172A"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M43.5 52 Q48 55.5 52.5 52"
          fill="none"
          stroke="#0F172A"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Golden flute motif */}
        <line
          x1="28"
          y1="67"
          x2="68"
          y2="61"
          stroke="url(#krishnaGold)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
