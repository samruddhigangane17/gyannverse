'use client';

import { useState } from 'react';
import {
  Compass,
  Play,
  RotateCcw,
  Sliders,
  Sparkles,
  Waves,
} from 'lucide-react';
import { FlowLink } from '@/components/layout/FlowLink';
import { useYuktiTour } from '@/components/tour/YuktiGuidedTour';

const JOURNEY_STEPS = [
  {
    step: 1,
    realm: 'Baseline',
    title: '5-Part Baseline Assessment',
    detail: 'Quick snapshot of Memory, Focus, Logic & optional Mood/Calmness (+25 XP).',
    href: '/assessment',
    accent: '#38BDF8',
  },
  {
    step: 2,
    realm: 'Prithvi & Vayu',
    title: 'Memory & Attention Play',
    detail: '30-sec quick guides teach sequence recall, lanterns, and visual search cleanly.',
    href: '/island/prithvi',
    accent: '#34D399',
  },
  {
    step: 3,
    realm: 'Agni',
    title: 'Logic, Decisions & Rule Switch',
    detail: 'Compare consequences and measure cognitive flexibility across rule shifts.',
    href: '/island/agni/rule-switch',
    accent: '#FB923C',
  },
  {
    step: 4,
    realm: 'Jal',
    title: 'Emotion Ocean & Ferryman',
    detail: 'Name layered feelings, weigh real duties vs noise, and save private reflections.',
    href: '/emotion-ocean',
    accent: '#22D3EE',
  },
  {
    step: 5,
    realm: 'Akash',
    title: 'Shanti Sthal & Creativity Studio',
    detail: 'Breathe without breath-holding, explore divergent ideas, and track calm shift.',
    href: '/shanti',
    accent: '#C084FC',
  },
  {
    step: 6,
    realm: 'Dashboard',
    title: 'Baseline vs Current Progress',
    detail: 'Compare measured task trends separately from self-reported well-being per user.',
    href: '/dashboard',
    accent: '#D8B978',
  },
] as const;

export default function VisualTourPage() {
  const { startGuidedTour, enterDemoAndStay, isDemoMode, exitDemoMode } =
    useYuktiTour();

  // Safe Interactive Practice Sandbox (never mutates user stats)
  const [run1Acc, setRun1Acc] = useState(88);
  const [run2Acc, setRun2Acc] = useState(90);
  const [ferryLoad, setFerryLoad] = useState(8);

  const avg = Math.round((run1Acc + run2Acc) / 2);
  const adaptiveOutcome =
    run1Acc > 85 && run2Acc > 85
      ? {
          label: 'Step Up Recommended (Easy → Medium)',
          color: 'text-emerald-300 border-emerald-400/40 bg-emerald-950/30',
          reason: `Both recent runs are above 85% (${avg}% avg). YUKTI offers a harder challenge.`,
        }
      : run1Acc < 60 && run2Acc < 60
      ? {
          label: 'Ease Down / Calm Hints Offered',
          color: 'text-amber-200 border-amber-400/40 bg-amber-950/30',
          reason: `Both runs averaged ${avg}% (< 60%). YUKTI suggests an easier pace or Untimed Mode.`,
        }
      : {
          label: 'Maintain Current Pace',
          color: 'text-cyan-200 border-cyan-400/40 bg-cyan-950/30',
          reason: `Average ${avg}% falls in the steady 60%–85% zone—maintains difficulty transparently.`,
        };

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-12">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-[#D8B978]">
            <Compass className="h-4 w-4" aria-hidden="true" />
            Visual Guide · Interactive Sandbox
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-white sm:text-4xl">
            How YUKTI Works
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-300">
            Preview the complete 6-stage MindPlay flow or experiment in the safe
            practice sandbox below—no progress or personal account affected.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => startGuidedTour(true)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#F3D792] via-[#D8B978] to-[#C29547] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A] shadow-[0_0_24px_rgba(216,185,120,0.35)]"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Start 8-Step Guided Tour
          </button>
          {isDemoMode ? (
            <button
              type="button"
              onClick={exitDemoMode}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-rose-300/45 bg-rose-950/35 px-4 py-2 text-xs font-semibold text-rose-100"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Exit Demo Explorer
            </button>
          ) : (
            <button
              type="button"
              onClick={enterDemoAndStay}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-cyan-300/45 bg-cyan-400/15 px-4 py-2 text-xs font-semibold text-cyan-100 hover:bg-cyan-400/25"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Load Demo Sample Dashboard
            </button>
          )}
        </div>
      </header>

      {/* 6-Step Visual Journey */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white">
          Complete MindPlay Journey Flow
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {JOURNEY_STEPS.map((item) => (
            <FlowLink
              key={item.step}
              href={item.href}
              flowLabel={`Opening ${item.title}`}
              accentHex={item.accent}
              className="yukti-glass flex flex-col justify-between rounded-2xl border border-white/12 p-4 transition hover:-translate-y-0.5 hover:border-[#D8B978]/50"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider">
                  <span style={{ color: item.accent }}>
                    Step {item.step} · {item.realm}
                  </span>
                  <span className="text-slate-400">Open →</span>
                </div>
                <h3 className="mt-1.5 text-sm font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {item.detail}
                </p>
              </div>
            </FlowLink>
          ))}
        </div>
      </section>

      {/* Safe Try-It-Yourself Interactive Sandbox */}
      <section className="yukti-hud-frame yukti-glass space-y-5 rounded-3xl p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D8B978]">
            Try It Yourself · Zero-Risk Practice Mode
          </p>
          <h2 className="mt-1 text-xl font-semibold text-white">
            Interactive Logic &amp; Mechanics Preview
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {/* Sandbox 1: Adaptive Difficulty */}
          <div className="space-y-3 rounded-2xl border border-white/10 bg-[#080B20]/80 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-white">
              <Sliders className="h-4 w-4 text-[#D8B978]" aria-hidden="true" />
              1. Simulate Adaptive Difficulty (Last 2 Runs)
            </p>
            <div className="space-y-2 text-xs">
              <label className="flex items-center justify-between text-slate-300">
                <span>Run 1 Accuracy: {run1Acc}%</span>
                <input
                  type="range"
                  min={30}
                  max={100}
                  step={5}
                  value={run1Acc}
                  onChange={(e) => setRun1Acc(Number(e.target.value))}
                  className="w-40 accent-[#D8B978]"
                />
              </label>
              <label className="flex items-center justify-between text-slate-300">
                <span>Run 2 Accuracy: {run2Acc}%</span>
                <input
                  type="range"
                  min={30}
                  max={100}
                  step={5}
                  value={run2Acc}
                  onChange={(e) => setRun2Acc(Number(e.target.value))}
                  className="w-40 accent-[#D8B978]"
                />
              </label>
            </div>
            <div className={`rounded-xl border p-3 text-xs ${adaptiveOutcome.color}`}>
              <p className="font-bold">{adaptiveOutcome.label}</p>
              <p className="mt-1 text-slate-200">{adaptiveOutcome.reason}</p>
            </div>
          </div>

          {/* Sandbox 2: Monsoon Ferryman Trim Line */}
          <div className="space-y-3 rounded-2xl border border-white/10 bg-[#080B20]/80 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-white">
              <Waves className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              2. Monsoon Ferryman Load Balance Preview (Limit 10 wt)
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFerryLoad(9)}
                className="rounded-full border border-emerald-300/40 bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-100"
              >
                Real Duties Only (9/10 wt)
              </button>
              <button
                type="button"
                onClick={() => setFerryLoad(13)}
                className="rounded-full border border-rose-300/40 bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-100"
              >
                + Add Pointless Argument (13/10 wt)
              </button>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-900">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  ferryLoad > 10 ? 'bg-rose-500' : 'bg-cyan-400'
                }`}
                style={{ width: `${Math.min(100, ferryLoad * 10)}%` }}
              />
            </div>
            <p className="text-xs text-slate-300">
              {ferryLoad > 10
                ? 'Overloaded! Carrying extra noise submerges the trim line and swaps focus.'
                : 'Trim steady! Leaving unnecessary baggage on the bank lets real duties cross safely.'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
