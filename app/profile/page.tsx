'use client';

import { useState } from 'react';
import { ArrowLeft, RotateCcw, SlidersHorizontal, Volume2 } from 'lucide-react';
import { useHydrated } from '@/components/games/useHydrated';
import { FlowLink } from '@/components/layout/FlowLink';
import { useAppStore } from '@/store/useAppStore';
import type { Difficulty } from '@/types';

const TOGGLES = [
  {
    key: 'soundEnabled',
    label: 'Sound & Chimes',
    description: 'Gentle harmonic cues on island focus, crystals, and transitions.',
  },
  {
    key: 'reducedMotion',
    label: 'Reduce Motion',
    description: 'Simplifies camera glides, parallax, and particle drift.',
  },
  {
    key: 'untimedMode',
    label: 'Untimed Mode',
    description: 'Play challenges at a calm pace without countdown pressure.',
  },
] as const;

const DIFFICULTIES: { value: Difficulty; label: string; hint: string }[] = [
  { value: 'easy', label: 'Easy', hint: 'Relaxed pace' },
  { value: 'medium', label: 'Medium', hint: 'Balanced flow' },
  { value: 'hard', label: 'Hard', hint: 'Deep focus' },
];

export default function ProfilePage() {
  const hydrated = useHydrated();
  const settings = useAppStore((s) => s.settings);
  const update = useAppStore((s) => s.updateSettings);
  const reset = useAppStore((s) => s.resetDemoData);
  const [confirming, setConfirming] = useState(false);
  const [status, setStatus] = useState('');

  if (!hydrated) {
    return (
      <div className="yukti-glass rounded-3xl p-8 text-sm text-slate-300">
        Loading sanctuary settings…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#D8B978]">
            Sanctuary Preferences · Yukti
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-white sm:text-4xl">
            Settings &amp; Accessibility
          </h1>
        </div>
        <FlowLink
          href="/world"
          flowLabel="Entering Panchabhoomi"
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#D8B978]/50 hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Return to World Map
        </FlowLink>
      </div>

      <section className="yukti-hud-frame yukti-glass space-y-6 rounded-3xl p-6 sm:p-8">
        <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
        <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
        <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
        <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#D8B978]">
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            Comfort &amp; Sensory Options
          </div>
          <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#090B1A]/55">
            {TOGGLES.map((item) => {
              const active = settings[item.key];
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">{item.label}</p>
                    <p className="text-xs text-slate-400">{item.description}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={active}
                    aria-label={item.label}
                    onClick={() => update({ [item.key]: !active })}
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                      active
                        ? 'border-[#D8B978] bg-[#D8B978]/35'
                        : 'border-white/20 bg-white/10'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 rounded-full transition-transform ${
                        active
                          ? 'translate-x-6 bg-[#D8B978] shadow-[0_0_12px_rgba(216,185,120,0.8)]'
                          : 'translate-x-1 bg-slate-300'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 border-t border-white/10 pt-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#D8B978]">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Default Challenge Pace
          </div>
          <div
            className="grid gap-2.5 sm:grid-cols-3"
            role="radiogroup"
            aria-label="Default difficulty"
          >
            {DIFFICULTIES.map((tier) => {
              const selected = settings.difficulty === tier.value;
              return (
                <button
                  key={tier.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => update({ difficulty: tier.value })}
                  className={`flex flex-col items-start rounded-2xl border px-4 py-3 text-left transition ${
                    selected
                      ? 'border-[#D8B978] bg-[#D8B978]/15 text-white shadow-[0_0_20px_rgba(216,185,120,0.18)]'
                      : 'border-white/15 bg-[#090B1A]/50 text-slate-300 hover:border-white/30 hover:bg-white/5'
                  }`}
                >
                  <span className="text-sm font-semibold">{tier.label}</span>
                  <span className="text-xs text-slate-400">{tier.hint}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 border-t border-white/10 pt-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            Session Storage
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            {confirming ? (
              <>
                <button
                  type="button"
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-rose-400/60 bg-rose-950/50 px-5 py-2 text-xs font-semibold text-rose-100 transition hover:bg-rose-900/60"
                  onClick={() => {
                    reset();
                    setConfirming(false);
                    setStatus('Demo data cleared.');
                  }}
                >
                  Yes, erase progress and settings
                </button>
                <button
                  type="button"
                  className="inline-flex min-h-10 items-center rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                  onClick={() => setConfirming(false)}
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-rose-300/45 hover:bg-rose-950/30 hover:text-rose-100"
                onClick={() => {
                  setConfirming(true);
                  setStatus('');
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset demo data
              </button>
            )}
          </div>
          {status ? (
            <p aria-live="polite" className="text-xs font-medium text-teal-200">
              {status}
            </p>
          ) : (
            <p aria-live="polite" className="sr-only" />
          )}
        </div>
      </section>
    </div>
  );
}
