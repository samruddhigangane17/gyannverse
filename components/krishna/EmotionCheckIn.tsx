'use client';
import { useState } from 'react';
import { card, secondary } from '@/components/games/styles';

const REPLIES = {
  Calm: 'Lovely. Carry that ease with you.',
  Okay: 'Okay is a fine place to begin.',
  Tired: 'Go gently. Stopping early is always fine.',
  Tense: 'You could pause in Shanti Sthal first, or continue at your own pace.',
};

/** Optional. The answer lives only in component state and is never saved. */
export function EmotionCheckIn() {
  const [choice, setChoice] = useState<keyof typeof REPLIES | 'skip' | null>(null);
  if (choice === 'skip') return null;

  return (
    <section aria-label="Optional check-in" className={card}>
      <h2 className="font-medium text-white">How are you feeling? (optional, not saved)</h2>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(REPLIES) as (keyof typeof REPLIES)[]).map((feeling) => (
          <button key={feeling} type="button" aria-pressed={choice === feeling} className={`${secondary} aria-pressed:border-[#D8B978]`} onClick={() => setChoice(feeling)}>
            {feeling}
          </button>
        ))}
        <button type="button" className={secondary} onClick={() => setChoice('skip')}>Skip</button>
      </div>
      <p aria-live="polite" className="text-sm text-slate-300">{choice && REPLIES[choice]}</p>
    </section>
  );
}
