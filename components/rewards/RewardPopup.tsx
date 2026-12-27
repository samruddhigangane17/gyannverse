'use client';

import { motion } from 'framer-motion';
import Crystal from './Crystal';

interface RewardPopupProps {
  awarded: boolean;
  onClose: () => void;
}

export default function RewardPopup({
  awarded,
  onClose,
}: RewardPopupProps) {
  return (
    <div
      className="
        fixed inset-0 z-50 flex items-center justify-center
        bg-black/70 px-6 backdrop-blur-sm
      "
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Game completion reward"
        initial={{ opacity: 0, scale: 0.6, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{
          duration: 0.5,
          type: 'spring',
        }}
        className="
          relative flex w-full max-w-md flex-col items-center
          rounded-3xl border border-cyan-400/50
          bg-gradient-to-b from-slate-800 to-slate-950
          p-8 text-center text-white
          shadow-[0_0_50px_rgba(34,211,238,0.3)]
        "
      >
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-sm font-semibold uppercase tracking-widest text-cyan-300"
        >
          Game Completed
        </motion.p>

        <div
          className="my-6"
          style={{ perspective: '800px' }}
        >
          <Crystal size={150} />
        </div>

        <h2 className="text-3xl font-bold">
          {awarded ? 'Crystal Unlocked!' : 'Great Work!'}
        </h2>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-3 text-slate-300"
        >
          {awarded
            ? 'You completed Memory Garden and discovered a new crystal!'
            : 'You completed Memory Garden. You have already collected this game’s crystal.'}
        </motion.p>

        {awarded && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.5, type: 'spring' }}
            className="
              mt-6 rounded-full border border-cyan-400/50
              bg-cyan-400/10 px-8 py-3
              text-2xl font-bold text-cyan-300
            "
          >
            +1 Crystal
          </motion.div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="
            mt-8 w-full rounded-xl
            bg-gradient-to-r from-cyan-400 to-blue-500
            px-6 py-3 font-semibold text-slate-950
            transition hover:scale-105
          "
        >
          Continue Journey
        </button>
      </motion.div>
    </div>
  );
}