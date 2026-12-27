'use client';

import { motion } from 'framer-motion';

interface CrystalProps {
  size?: number;
}

export default function Crystal({
  size = 100,
}: CrystalProps) {
  return (
    <motion.div
      animate={{
        y: [0, -12, 0],
        rotateY: [0, 15, 0, -15, 0],
      }}
      transition={{
        duration: 4,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      style={{
        width: size,
        height: size,
        position: 'relative',
        transformStyle: 'preserve-3d',
        filter:
          'drop-shadow(0 0 18px rgba(34,211,238,0.8))',
      }}
    >
      <svg
        viewBox="0 0 100 120"
        width="100%"
        height="100%"
      >
        <defs>
          <linearGradient
            id="crystalGradient"
            x1="0"
            y1="0"
            x2="1"
            y2="1"
          >
            <stop offset="0%" stopColor="#e0faff" />
            <stop offset="45%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
        </defs>

        <polygon
          points="50,4 90,38 50,116 10,38"
          fill="url(#crystalGradient)"
          stroke="#a5f3fc"
          strokeWidth="2"
        />

        <polygon
          points="50,4 50,116 10,38"
          fill="#ffffff"
          opacity="0.25"
        />

        <polygon
          points="50,4 90,38 50,116"
          fill="#1d4ed8"
          opacity="0.25"
        />

        <path
          d="M10 38 L90 38 M50 4 L50 116"
          stroke="#cffafe"
          strokeWidth="1"
          opacity="0.7"
        />
      </svg>
    </motion.div>
  );
}