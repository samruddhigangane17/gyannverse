'use client';
import { useState } from 'react';
import { card, secondary } from '@/components/games/styles';
import { useHydrated } from '@/components/games/useHydrated';
import { useAppStore } from '@/store/useAppStore';
import type { Difficulty } from '@/types';

const TOGGLES = [
  ['soundEnabled', 'Sound'],
  ['reducedMotion', 'Reduce motion'],
  ['untimedMode', 'Untimed mode'],
] as const;

export default function ProfilePage() {
  const hydrated = useHydrated();
  const settings = useAppStore((s) => s.settings);
  const update = useAppStore((s) => s.updateSettings);
  const reset = useAppStore((s) => s.resetDemoData);
  const [confirming, setConfirming] = useState(false);
  const [status, setStatus] = useState('');

  if (!hydrated) return <p className="text-slate-300">Loading settings…</p>;

  return (
    <section className={card}>
      <h1 className="text-3xl font-semibold text-white">Settings &amp; Accessibility</h1>
      {TOGGLES.map(([key, label]) => (
        <label key={key} className="flex min-h-11 items-center gap-3">
          <input type="checkbox" className="h-5 w-5 accent-[#D6A84F]" checked={settings[key]} onChange={(e) => update({ [key]: e.target.checked })} />
          {label}
        </label>
      ))}
      <label className="flex flex-wrap items-center gap-3">
        Default difficulty
        <select value={settings.difficulty} onChange={(e) => update({ difficulty: e.target.value as Difficulty })} className="min-h-11 rounded-lg bg-[#10172A] px-3">
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </label>
      <div className="flex flex-wrap gap-2">
        {confirming ? (
          <>
            <button type="button" className={secondary} onClick={() => { reset(); setConfirming(false); setStatus('Demo data cleared.'); }}>Yes, erase progress and settings</button>
            <button type="button" className={secondary} onClick={() => setConfirming(false)}>Cancel</button>
          </>
        ) : (
          <button type="button" className={secondary} onClick={() => { setConfirming(true); setStatus(''); }}>Reset demo data</button>
        )}
      </div>
      <p aria-live="polite" className="text-sm text-slate-300">{status}</p>
    </section>
  );
}
