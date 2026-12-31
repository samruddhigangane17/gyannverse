'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { Flame, RotateCcw, Shuffle, Sparkles } from 'lucide-react';
import { PreGameQuickGuide } from '@/components/games/PreGameQuickGuide';
import { playCrystalChime, playTone } from '@/lib/audio/soundEffects';
import { getNowMs } from '@/lib/utils/timing';
import { useAppStore } from '@/store/useAppStore';

type CardColor = 'Amber' | 'Cyan' | 'Emerald';
type CardShape = 'Circle' | 'Triangle' | 'Square';

interface StimulusCard {
  color: CardColor;
  shape: CardShape;
}

const COLORS: { id: CardColor; hex: string }[] = [
  { id: 'Amber', hex: '#FBBF24' },
  { id: 'Cyan', hex: '#38BDF8' },
  { id: 'Emerald', hex: '#34D399' },
];

const SHAPES: CardShape[] = ['Circle', 'Triangle', 'Square'];

function buildDeck(): StimulusCard[] {
  const combos: StimulusCard[] = [];
  for (const c of COLORS) {
    for (const s of SHAPES) {
      combos.push({ color: c.id, shape: s });
    }
  }
  const deck: StimulusCard[] = [];
  for (let i = 0; i < 12; i++) {
    const pick = combos[(i * 5 + 2) % combos.length];
    deck.push(pick);
  }
  return deck;
}

function ShapeSvg({ color, shape }: StimulusCard) {
  const hex = COLORS.find((c) => c.id === color)?.hex ?? '#FBBF24';
  return (
    <svg viewBox="0 0 100 100" className="h-28 w-28" aria-hidden="true">
      {shape === 'Circle' && (
        <circle cx="50" cy="50" r="34" fill={hex} fillOpacity="0.28" stroke={hex} strokeWidth="4" />
      )}
      {shape === 'Square' && (
        <rect
          x="18"
          y="18"
          width="64"
          height="64"
          rx="10"
          fill={hex}
          fillOpacity="0.28"
          stroke={hex}
          strokeWidth="4"
        />
      )}
      {shape === 'Triangle' && (
        <polygon
          points="50,14 86,82 14,82"
          fill={hex}
          fillOpacity="0.28"
          stroke={hex}
          strokeWidth="4"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

export default function RuleSwitchChallenge() {
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const difficulty = useAppStore((s) => s.settings.difficulty);
  const recordPracticeCompletion = useAppStore((s) => s.recordPracticeCompletion);

  const [deck] = useState<StimulusCard[]>(() => buildDeck());
  const [phase, setPhase] = useState<'ready' | 'playing' | 'switch-banner' | 'complete'>('ready');
  const [index, setIndex] = useState(0);

  const [preCorrect, setPreCorrect] = useState(0);
  const [postCorrect, setPostCorrect] = useState(0);
  const [preTimes, setPreTimes] = useState<number[]>([]);
  const [postTimes, setPostTimes] = useState<number[]>([]);
  const shownAtRef = useRef<number>(0);
  const sessionStartRef = useRef<number>(0);

  const splitAt = 6;
  const activeRule: 'color' | 'shape' = index < splitAt ? 'color' : 'shape';
  const currentCard = deck[index];

  function beginRun() {
    const now = getNowMs();
    sessionStartRef.current = now;
    shownAtRef.current = now;
    setIndex(0);
    setPreCorrect(0);
    setPostCorrect(0);
    setPreTimes([]);
    setPostTimes([]);
    setPhase('playing');
  }

  function handleAnswer(choice: string) {
    if (phase !== 'playing' || !currentCard) return;
    const now = getNowMs();
    const rt = Math.max(120, now - (shownAtRef.current || now));
    const isCorrect =
      activeRule === 'color' ? choice === currentCard.color : choice === currentCard.shape;

    if (isCorrect) {
      playTone(activeRule === 'color' ? 587.33 : 698.46, 0.16, 0.04, 'triangle', soundEnabled);
    } else {
      playTone(220, 0.16, 0.03, 'sine', soundEnabled);
    }

    const nextPreCorrect = activeRule === 'color' && isCorrect ? preCorrect + 1 : preCorrect;
    const nextPostCorrect = activeRule === 'shape' && isCorrect ? postCorrect + 1 : postCorrect;
    const nextPreTimes = activeRule === 'color' ? [...preTimes, rt] : preTimes;
    const nextPostTimes = activeRule === 'shape' ? [...postTimes, rt] : postTimes;

    setPreCorrect(nextPreCorrect);
    setPostCorrect(nextPostCorrect);
    setPreTimes(nextPreTimes);
    setPostTimes(nextPostTimes);

    const nextIdx = index + 1;
    if (nextIdx === splitAt) {
      setIndex(nextIdx);
      setPhase('switch-banner');
      return;
    }

    if (nextIdx < deck.length) {
      setIndex(nextIdx);
      shownAtRef.current = getNowMs();
    } else {
      const totalCorrect = nextPreCorrect + nextPostCorrect;
      const accuracy = Math.round((totalCorrect / deck.length) * 100);
      const allTimes = [...nextPreTimes, ...nextPostTimes];
      const avgResponseTimeMs = Math.round(
        allTimes.reduce((a, b) => a + b, 0) / Math.max(1, allTimes.length)
      );
      recordPracticeCompletion(
        'rule-switch',
        'agni',
        'Rule Switch Challenge',
        {
          score: accuracy,
          accuracy,
          durationSeconds: Math.max(5, Math.round((now - (sessionStartRef.current || now)) / 1000)),
          correctAnswers: totalCorrect,
          totalQuestions: deck.length,
          attempts: deck.length,
          avgResponseTimeMs,
        },
        difficulty
      );
      playCrystalChime(soundEnabled);
      setPhase('complete');
    }
  }

  const preAvgMs = preTimes.length
    ? Math.round(preTimes.reduce((a, b) => a + b, 0) / preTimes.length)
    : 0;
  const postAvgMs = postTimes.length
    ? Math.round(postTimes.reduce((a, b) => a + b, 0) / postTimes.length)
    : 0;
  const switchCostMs = postAvgMs - preAvgMs;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
      <section className="rounded-3xl border border-orange-400/30 bg-[#140B1A]/90 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-orange-300">
              <Flame className="h-4 w-4" aria-hidden="true" />
              Agni Realm · Cognitive Flexibility
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-white sm:text-3xl">
              Rule Switch Challenge
            </h1>
          </div>
          {phase === 'playing' ? (
            <span className="rounded-full border border-orange-300/35 bg-orange-400/15 px-3 py-1 text-xs font-semibold text-orange-100">
              Trial {index + 1} / {deck.length}
            </span>
          ) : null}
        </div>

        {phase === 'ready' && (
          <div className="mt-6 space-y-5">
            <PreGameQuickGuide
              gameId="rule-switch"
              title="Rule Switch Challenge"
              compact
            />
            <p className="text-sm leading-relaxed text-slate-200">
              Cognitive flexibility measures how smoothly you let go of an old habit
              when rules shift:
            </p>
            <ul className="space-y-2 rounded-2xl border border-white/10 bg-[#090714]/80 p-4 text-xs text-slate-300">
              <li>• <strong>Trials 1–6:</strong> Identify each card strictly by its <strong>COLOUR</strong> (Amber, Cyan, Emerald).</li>
              <li>• <strong>Trials 7–12:</strong> The rule switches—ignore colour and match by <strong>SHAPE</strong> (Circle, Triangle, Square).</li>
            </ul>
            <button
              type="button"
              onClick={beginRun}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#090B1A]"
            >
              <Shuffle className="h-4 w-4" aria-hidden="true" />
              Start Rule Switch
            </button>
          </div>
        )}

        {phase === 'switch-banner' && (
          <div className="mt-6 space-y-5 rounded-2xl border border-amber-300/45 bg-amber-500/15 p-6 text-center">
            <Shuffle className="mx-auto h-8 w-8 text-amber-300" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-white">RULE SWITCH NOW!</h2>
            <p className="text-sm text-amber-100">
              Stop sorting by Colour. From the next card onward, sort strictly by{' '}
              <strong>SHAPE</strong> (Circle, Triangle, or Square).
            </p>
            <button
              type="button"
              onClick={() => {
                shownAtRef.current = Date.now();
                setPhase('playing');
              }}
              className="inline-flex min-h-11 items-center rounded-full bg-[#D8B978] px-6 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A]"
            >
              Continue Under Shape Rule →
            </button>
          </div>
        )}

        {phase === 'playing' && currentCard && (
          <div className="mt-6 space-y-6 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D8B978]/50 bg-[#D8B978]/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#EFE4C8]">
              Current Rule:{' '}
              {activeRule === 'color' ? 'IDENTIFY BY COLOUR' : 'IDENTIFY BY SHAPE'}
            </div>

            <div className="mx-auto flex h-44 w-56 flex-col items-center justify-center rounded-3xl border border-white/15 bg-[#090714] shadow-inner">
              <ShapeSvg color={currentCard.color} shape={currentCard.shape} />
              <span className="mt-2 text-[11px] text-slate-400">
                {activeRule === 'color' ? 'Match Colour' : 'Match Shape'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {activeRule === 'color'
                ? COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleAnswer(c.id)}
                      className="min-h-12 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:border-orange-300/60 hover:bg-white/10"
                    >
                      {c.id}
                    </button>
                  ))
                : SHAPES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => handleAnswer(s)}
                      className="min-h-12 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:border-orange-300/60 hover:bg-white/10"
                    >
                      {s}
                    </button>
                  ))}
            </div>
          </div>
        )}

        {phase === 'complete' && (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-950/20 p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-emerald-200">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Flexibility Profile Saved (+20 XP)
              </p>
              <p className="mt-1 text-xs text-slate-300">
                Pre-switch vs post-switch accuracy and response timing comparison:
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-[#090714]/80 p-4">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">
                  Pre-Switch (Colour)
                </p>
                <p className="mt-1 text-xl font-bold text-white">
                  {Math.round((preCorrect / splitAt) * 100)}%
                </p>
                <p className="text-xs text-slate-300">Avg RT: {preAvgMs} ms</p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#090714]/80 p-4">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">
                  Post-Switch (Shape)
                </p>
                <p className="mt-1 text-xl font-bold text-white">
                  {Math.round((postCorrect / splitAt) * 100)}%
                </p>
                <p className="text-xs text-slate-300">Avg RT: {postAvgMs} ms</p>
              </div>

              <div className="rounded-2xl border border-orange-300/30 bg-[#1B1020]/80 p-4">
                <p className="text-[11px] uppercase tracking-wider text-orange-200">
                  Rule Switch Delta
                </p>
                <p className="mt-1 text-xl font-bold text-white">
                  {switchCostMs >= 0 ? `+${switchCostMs} ms` : `${switchCostMs} ms`}
                </p>
                <p className="text-xs text-slate-300">Post vs pre pace shift</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={beginRun}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D8B978] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Play Again
              </button>
              <Link
                href="/island/agni"
                className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-5 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                Back to Agni
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
