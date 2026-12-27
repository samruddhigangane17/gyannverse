'use client';

import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';

interface CrystalProps {
  size?: number;
  colorHex?: string;
}

export default function Crystal({
  size = 100,
  colorHex = '#38BDF8',
}: CrystalProps) {
  const reducedMotion = useAppStore((s) => s.settings.reducedMotion);

  return (
    <motion.div
      animate={
        reducedMotion
          ? undefined
          : {
              y: [0, -8, 0],
              rotateY: [0, 12, 0, -12, 0],
            }
      }
      transition={{
        duration: 4.5,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      style={{
        width: size,
        height: size,
        position: 'relative',
        transformStyle: 'preserve-3d',
        filter: `drop-shadow(0 0 18px ${colorHex}aa)`,
      }}
    >
      <svg viewBox="0 0 100 120" width="100%" height="100%" aria-hidden="true">
        <defs>
          <linearGradient id={`crystal-${colorHex}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor={colorHex} />
            <stop offset="100%" stopColor="#1E1B4B" />
          </linearGradient>
        </defs>

        <polygon
          points="50,4 90,38 50,116 10,38"
          fill={`url(#crystal-${colorHex})`}
          stroke="#F8FAFC"
          strokeOpacity="0.7"
          strokeWidth="2"
        />

        <polygon points="50,4 50,116 10,38" fill="#ffffff" opacity="0.22" />
        <polygon points="50,4 90,38 50,116" fill="#0F172A" opacity="0.25" />

        <path
          d="M10 38 L90 38 M50 4 L50 116"
          stroke="#F8FAFC"
          strokeWidth="1"
          opacity="0.6"
        />
      </svg>
    </motion.div>
  );
}
