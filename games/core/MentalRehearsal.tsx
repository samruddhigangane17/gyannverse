'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Compass, Eye, HelpCircle, RotateCcw, Sparkles } from 'lucide-react';
import { PreGameQuickGuide } from '@/components/games/PreGameQuickGuide';
import { playCrystalChime, playTone } from '@/lib/audio/soundEffects';
import { useAppStore } from '@/store/useAppStore';

const REHEARSAL_STEPS = [
  {
    title: 'Step 1 · Settle Physical Posture',
    prompt:
      'Drop your shoulders slightly, unclench your jaw, and picture standing steadily where your challenge takes place.',
  },
  {
    title: 'Step 2 · Hear Your Calm Opening Line',
    prompt:
      'Mentally hear yourself deliver the very first sentence or take the first deliberate action calmly without rushing.',
  },
  {
    title: 'Step 3 · Expect One Small Hiccup Gracefully',
    prompt:
      'Visualize a minor interruption—forgetting a word or feeling nervous—and watch yourself pause one breath instead of panicking.',
  },
  {
    title: 'Step 4 · Complete & Step Out Steadily',
    prompt:
      'Imagine finishing honestly, saying thank you, and letting the tension leave your hands.',
  },
];

export default function MentalRehearsal() {
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const difficulty = useAppStore((s) => s.settings.difficulty);
  const recordPracticeCompletion = useAppStore((s) => s.recordPracticeCompletion);

  const [momentName, setMomentName] = useState('Upcoming presentation or tough conversation');
  const [step, setStep] = useState(0);
  const [steadinessBefore, setSteadinessBefore] = useState(3);
  const [steadinessAfter, setSteadinessAfter] = useState(4);
  const [startedAt] = useState(() => Date.now());
  const [done, setDone] = useState(false);
  const [showGuide, setShowGuide] = useState(true);

  function handleComplete() {
    recordPracticeCompletion(
      'mental-rehearsal',
      'akash',
      'Mental Rehearsal',
      {
        score: Math.min(100, 60 + steadinessAfter * 8),
        accuracy: 100,
        durationSeconds: Math.max(15, Math.round((Date.now() - startedAt) / 1000)),
        attempts: REHEARSAL_STEPS.length,
        completionStatus: 'completed',
      },
      difficulty
    );
    playCrystalChime(soundEnabled);
    setDone(true);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
      <section className="rounded-3xl border border-purple-400/30 bg-[#130D28]/90 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-purple-300">
              <Eye className="h-4 w-4" aria-hidden="true" />
              Akash Realm · Mental Rehearsal
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-white sm:text-3xl">
              Calm Visualization Studio
            </h1>
          </div>
          {!done ? (
            <button
              type="button"
              onClick={() => setShowGuide((v) => !v)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#D8B978]/40 bg-[#D8B978]/10 px-3 py-1 text-xs font-medium text-[#EFE4C8] hover:bg-[#D8B978]/20"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
              {showGuide ? 'Hide Guide' : '30s Guide'}
            </button>
          ) : null}
        </div>

        {showGuide && !done ? (
          <div className="mt-6">
            <PreGameQuickGuide
              gameId="mental-rehearsal"
              title="Mental Rehearsal"
              startLabel="Begin Visualization"
              onStart={() => setShowGuide(false)}
            />
          </div>
        ) : done ? (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-950/20 p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-emerald-200">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Mental Rehearsal Saved (+20 XP)
              </p>
              <p className="mt-1.5 text-xs text-slate-200">
                Focus scenario: <strong>{momentName}</strong> · Steadiness shift:{' '}
                <strong>{steadinessBefore}/5 → {steadinessAfter}/5</strong>.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setStep(0);
                  setDone(false);
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D8B978] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Rehearse Again
              </button>
              <Link
                href="/island/akash"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-5 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                <Compass className="h-4 w-4 text-purple-300" aria-hidden="true" />
                Back to Akash
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            <label className="block text-xs font-semibold text-slate-300">
              What upcoming moment are you rehearsing?
              <input
                type="text"
                value={momentName}
                onChange={(e) => setMomentName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#090718] px-4 py-2.5 text-sm text-white"
              />
            </label>

            {step === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#090718]/75 p-4 text-xs">
                <p className="font-semibold text-slate-200">
                  Steadiness Right Now (1 = tense, 5 = steady):
                </p>
                <div className="mt-2 flex gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={steadinessBefore === n}
                      onClick={() => setSteadinessBefore(n)}
                      className={`h-9 flex-1 rounded-xl border font-bold ${
                        steadinessBefore === n
                          ? 'border-purple-300 bg-purple-400/20 text-white'
                          : 'border-white/15 bg-white/5 text-slate-300'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="rounded-2xl border border-purple-300/30 bg-[#0B081F]/90 p-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-purple-300">
                {REHEARSAL_STEPS[step].title}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-100">
                {REHEARSAL_STEPS[step].prompt}
              </p>
            </div>

            {step === REHEARSAL_STEPS.length - 1 ? (
              <div className="space-y-3 rounded-2xl border border-white/10 bg-[#090718]/75 p-4 text-xs">
                <p className="font-semibold text-slate-200">
                  How steady do you feel after walking through it? (1–5)
                </p>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={steadinessAfter === n}
                      onClick={() => setSteadinessAfter(n)}
                      className={`h-9 flex-1 rounded-xl border font-bold ${
                        steadinessAfter === n
                          ? 'border-emerald-300 bg-emerald-400/20 text-white'
                          : 'border-white/15 bg-white/5 text-slate-300'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleComplete}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#D8B978] to-[#B6893B] px-6 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A]"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Save Rehearsal (+20 XP)
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playTone(523.25, 0.16, 0.035, 'sine', soundEnabled);
                  setStep((s) => s + 1);
                }}
                className="inline-flex min-h-11 items-center rounded-full bg-purple-400 px-6 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A]"
              >
                Next Visualization Step →
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
