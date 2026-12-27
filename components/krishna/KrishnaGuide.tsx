'use client';
import { useState } from 'react';
import { secondary } from '@/components/games/styles';

// Original guidance only: no scripture quotes. Any reference needs M1 verification.
export function KrishnaGuide({ message, hint }: { message: string; hint?: string }) {
  const [open, setOpen] = useState<'hint' | 'help' | null>(null);
  const toggle = (next: 'hint' | 'help') => setOpen(open === next ? null : next);

  return (
    <aside aria-label="Krishna guide" className="space-y-3 rounded-2xl border border-[#D6A84F]/40 bg-[#1C2140] p-4">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#D6A84F]">Krishna, your guide</p>
      <p aria-live="polite" className="text-slate-200">{message}</p>
      <div className="flex flex-wrap gap-2">
        {hint && (
          <button type="button" aria-expanded={open === 'hint'} className={secondary} onClick={() => toggle('hint')}>Hint</button>
        )}
        <button type="button" aria-expanded={open === 'help'} className={secondary} onClick={() => toggle('help')}>Where can I go?</button>
      </div>
      {open === 'hint' && hint && <p className="text-sm text-slate-300">{hint}</p>}
      {open === 'help' && (
        <p className="text-sm text-slate-300">
          Use the top menu: World Map for the islands, Shanti Sthal to pause, Dashboard for progress, and Profile for settings.
        </p>
      )}
    </aside>
  );
}
