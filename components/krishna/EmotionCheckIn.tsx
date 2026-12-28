'use client';

import { useState } from 'react';
import Link from 'next/link';
import { secondary } from '@/components/games/styles';

const REPLIES = {
  Calm: {
    text: 'Lovely. Carry that ease with you into today’s exploration.',
    suggestionHref: '/world',
    suggestionLabel: 'Explore Panch Tatva',
  },
  Okay: {
    text: 'Okay is a fine place to begin. Follow whichever element calls you.',
    suggestionHref: '/play/emotion-match',
    suggestionLabel: 'Try Emotion Match',
  },
  Tired: {
    text: 'Go gently. Stopping early is always fine, or resting in Shanti Sthal first.',
    suggestionHref: '/shanti',
    suggestionLabel: 'Rest in Shanti Sthal',
  },
  Tense: {
    text: 'Take a slow breath in Shanti Sthal whenever you wish, or continue untimed.',
    suggestionHref: '/shanti',
    suggestionLabel: 'Visit Shanti Sthal',
  },
};

/** Optional. The answer lives only in component state and is never saved. */
export function EmotionCheckIn() {
  const [choice, setChoice] = useState<keyof typeof REPLIES | 'skip' | null>(null);
  if (choice === 'skip') return null;

  const activeReply = choice ? REPLIES[choice] : null;

  return (
    <section
      aria-label="Optional check-in"
      className="space-y-3 rounded-2xl border border-[#9386B8]/30 bg-[#1B1838]/85 p-5 backdrop-blur-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-medium text-white">
          How are you feeling right now?{' '}
          <span className="text-xs font-normal text-slate-400">
            (optional, not saved)
          </span>
        </h2>
        <button
          type="button"
          className="inline-flex min-h-9 items-center rounded-full border border-white/15 px-3.5 py-1 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white"
          onClick={() => setChoice('skip')}
        >
          Skip
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(Object.keys(REPLIES) as (keyof typeof REPLIES)[]).map((feeling) => (
          <button
            key={feeling}
            type="button"
            aria-pressed={choice === feeling}
            className={`${secondary} aria-pressed:border-[#D8B978] aria-pressed:bg-[#D8B978]/15`}
            onClick={() => setChoice(feeling)}
          >
            {feeling}
          </button>
        ))}
      </div>

      {activeReply ? (
        <div
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#111126]/65 px-4 py-2.5 text-sm text-slate-200"
        >
          <span>{activeReply.text}</span>
          <Link
            href={activeReply.suggestionHref}
            className="text-xs font-semibold text-[#D8B978] hover:underline"
          >
            {activeReply.suggestionLabel} →
          </Link>
        </div>
      ) : null}
    </section>
  );
}
