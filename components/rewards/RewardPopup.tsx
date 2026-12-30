'use client';

import { motion } from 'framer-motion';
import Crystal from './Crystal';
import { Kalpavriksha } from './Kalpavriksha';
import { useAppStore } from '@/store/useAppStore';

interface RewardPopupProps {
  awarded: boolean;
  gameTitle?: string;
  colorHex?: string;
  onClose: () => void;
}

export default function RewardPopup({
  awarded,
  gameTitle = 'this island activity',
  colorHex = '#38BDF8',
  onClose,
}: RewardPopupProps) {
  const reducedMotion = useAppStore((s) => s.settings.reducedMotion);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090A1A]/80 px-4 backdrop-blur-md">
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Activity reward"
        initial={reducedMotion ? false : { opacity: 0, scale: 0.9, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative flex w-full max-w-2xl flex-col items-center gap-4 rounded-3xl border border-[#D8B978]/40 bg-gradient-to-b from-[#211C3B] to-[#111126] p-6 text-center text-white shadow-[0_0_60px_rgba(216,185,120,0.25)] sm:p-8"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D8B978]">
          {awarded ? 'Element Crystal Awakened' : 'Activity Completed'}
        </p>

        <div className="grid w-full items-stretch gap-4 sm:grid-cols-[0.9fr_1.15fr]">
          <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#111126]/60 p-4">
            <Crystal size={110} colorHex={colorHex} />
            <span className="text-sm font-semibold text-white">
              {awarded ? '+1 Island Crystal' : 'Crystal Already Held'}
            </span>
          </div>
          <Kalpavriksha compact />
        </div>

        <h2 className="text-2xl font-semibold text-white">
          {awarded ? 'Crystal Unlocked!' : 'Well Done!'}
        </h2>
        <p className="text-sm text-slate-300">
          {awarded
            ? `You completed ${gameTitle} and nourished your Kalpavriksha with a new elemental crystal.`
            : `You completed ${gameTitle}. Your focus continues to nourish the Kalpavriksha.`}
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[#D8B978] px-6 py-2.5 text-sm font-semibold text-[#111126] transition hover:bg-[#EFE4C8]"
        >
          Continue Journey
        </button>
      </motion.div>
    </div>
  );
}
