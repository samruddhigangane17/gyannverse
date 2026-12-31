'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Anchor,
  ArrowRight,
  CheckCircle2,
  PackageMinus,
  PackagePlus,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Volume2,
  VolumeX,
  Waves,
  HelpCircle,
} from 'lucide-react';
import { PreGameQuickGuide } from '@/components/games/PreGameQuickGuide';
import { useHydrated } from '@/components/games/useHydrated';
import {
  playCrystalChime,
  playRippleSound,
  playTone,
} from '@/lib/audio/soundEffects';
import { useAppStore } from '@/store/useAppStore';

type UrgencyTier = 'Essential' | 'High' | 'Low' | 'Noise';

interface BoardingCard {
  id: string;
  label: string;
  detail: string;
  category: string;
  weight: number;
  urgency: UrgencyTier;
  priorityValue: number;
}

interface RiverCrossing {
  id: string;
  name: string;
  swellNote: string;
  trimLimit: number;
  cards: BoardingCard[];
  lesson: string;
}

const CROSSINGS: RiverCrossing[] = [
  {
    id: 'morning-bend',
    name: 'Crossing 1 · Morning Bend',
    swellNote: 'Steady rain is rising. Keep the wooden hull above the trim line.',
    trimLimit: 9,
    lesson:
      'Real responsibilities fit comfortably once you leave petty arguments on the bank.',
    cards: [
      {
        id: 'c1-deadline',
        label: 'Real Deadline: Group Presentation Deck',
        detail: 'Due tomorrow morning and your teammates are counting on your slides.',
        category: 'Real Deadline',
        weight: 4,
        urgency: 'Essential',
        priorityValue: 45,
      },
      {
        id: 'c1-crisis',
        label: "Friend's Crisis: Flat Tyre in the Rain",
        detail: 'A close friend is stranded outside town and needs pickup coordination.',
        category: "Friend's Crisis",
        weight: 4,
        urgency: 'High',
        priorityValue: 40,
      },
      {
        id: 'c1-water',
        label: 'Dry Towel & Flask for the Walk',
        detail: 'Simple practical care that keeps you steady for the day.',
        category: 'Steady Care',
        weight: 1,
        urgency: 'Low',
        priorityValue: 15,
      },
      {
        id: 'c1-argument',
        label: 'Pointless Argument: Reply to a Petty Comment',
        detail: 'Someone misread your joke online and wants a three-hour debate.',
        category: 'Excess Baggage',
        weight: 4,
        urgency: 'Noise',
        priorityValue: 0,
      },
      {
        id: 'c1-rumor',
        label: 'Checking Rumor Thread Every 5 Minutes',
        detail: 'Heavy mental static that changes nothing you actually control.',
        category: 'Excess Baggage',
        weight: 3,
        urgency: 'Noise',
        priorityValue: 0,
      },
    ],
  },
  {
    id: 'reed-channel',
    name: 'Crossing 2 · Swollen Reed Channel',
    swellNote:
      'Two true duties plus tight trim space—not even every small errand can ride this trip.',
    trimLimit: 10,
    lesson:
      'Doing your duty means choosing what matters most right now, not dragging every guilt onto the boat.',
    cards: [
      {
        id: 'c2-exam',
        label: 'Real Deadline: Lab Report Submission',
        detail: 'Portal closes at 6 PM today; needs your final check.',
        category: 'Real Deadline',
        weight: 5,
        urgency: 'Essential',
        priorityValue: 50,
      },
      {
        id: 'c2-family',
        label: 'Pick Up Prescription for Grandmother',
        detail: 'Chemist closes early before the evening downpour.',
        category: 'Family Duty',
        weight: 4,
        urgency: 'Essential',
        priorityValue: 45,
      },
      {
        id: 'c2-lunch',
        label: 'Pack Plain Lunch & Umbrella',
        detail: 'Light weight that keeps your afternoon on track.',
        category: 'Steady Care',
        weight: 1,
        urgency: 'Low',
        priorityValue: 10,
      },
      {
        id: 'c2-favor',
        label: 'Overpromising an Extra Unpaid Redesign',
        detail: 'Saying yes just to avoid feeling awkward, even with zero spare hours.',
        category: 'Excess Baggage',
        weight: 4,
        urgency: 'Noise',
        priorityValue: 0,
      },
      {
        id: 'c2-doomscroll',
        label: 'Comparing Yourself to Highlight Reels',
        detail: 'Drains energy while offering zero direction for today.',
        category: 'Excess Baggage',
        weight: 3,
        urgency: 'Noise',
        priorityValue: 0,
      },
    ],
  },
  {
    id: 'timber-bridge',
    name: 'Crossing 3 · Old Timber Ghat',
    swellNote:
      'Strong cross-current ahead. Balance a friend in need against busywork masquerading as urgent.',
    trimLimit: 11,
    lesson:
      'Noise often disguises itself as urgency. Protect hull capacity for genuine care and commitments.',
    cards: [
      {
        id: 'c3-crisis',
        label: "Friend's Crisis: Missed Last Bus Home",
        detail: 'They called calmly asking for help booking a safe ride.',
        category: "Friend's Crisis",
        weight: 4,
        urgency: 'High',
        priorityValue: 45,
      },
      {
        id: 'c3-invoice',
        label: 'Real Deadline: Rent & Utility Transfer',
        detail: 'Last day before late fees kick in.',
        category: 'Real Deadline',
        weight: 4,
        urgency: 'Essential',
        priorityValue: 45,
      },
      {
        id: 'c3-rest',
        label: 'Twenty-Minute Quiet Rest',
        detail: 'Small weight that keeps decision-making crisp.',
        category: 'Steady Care',
        weight: 2,
        urgency: 'Low',
        priorityValue: 15,
      },
      {
        id: 'c3-debate',
        label: 'Pointless Argument: Family Group Politics',
        detail: 'Nobody on that thread is looking to understand; it only pulls you under.',
        category: 'Excess Baggage',
        weight: 5,
        urgency: 'Noise',
        priorityValue: 0,
      },
      {
        id: 'c3-perfection',
        label: 'Re-Color-Coding Completed Folders',
        detail: 'Looks productive on the surface, adds weight without progress.',
        category: 'Busywork',
        weight: 3,
        urgency: 'Noise',
        priorityValue: 5,
      },
    ],
  },
  {
    id: 'night-ferry',
    name: 'Crossing 4 · Monsoon Flood Crest',
    swellNote:
      'Heaviest waves of the evening. Leave old grudges and false emergencies behind to dock cleanly.',
    trimLimit: 10,
    lesson:
      'Lightening the ferry is not neglecting duty—it is how you actually deliver what you owe.',
    cards: [
      {
        id: 'c4-shift',
        label: 'Real Deadline: Morning Client Handoff Notes',
        detail: 'Clean summary so tomorrow’s team starts without confusion.',
        category: 'Real Deadline',
        weight: 4,
        urgency: 'Essential',
        priorityValue: 45,
      },
      {
        id: 'c4-crisis',
        label: "Friend's Crisis: Nervous Before First Interview",
        detail: 'Ten steady minutes of encouragement before they sleep.',
        category: "Friend's Crisis",
        weight: 3,
        urgency: 'High',
        priorityValue: 35,
      },
      {
        id: 'c4-prep',
        label: 'Set Bag & Keys by the Door',
        detail: 'Smooths tomorrow morning with almost no effort.',
        category: 'Steady Care',
        weight: 2,
        urgency: 'Low',
        priorityValue: 15,
      },
      {
        id: 'c4-grudge',
        label: 'Replaying Last Week’s Awkward Remark',
        detail: 'Old anchor weight that serves nothing waiting across the river.',
        category: 'Excess Baggage',
        weight: 4,
        urgency: 'Noise',
        priorityValue: 0,
      },
      {
        id: 'c4-reply',
        label: 'Pointless Argument: Proving Someone Wrong at Midnight',
        detail: 'Will steal sleep and still settle nothing.',
        category: 'Excess Baggage',
        weight: 4,
        urgency: 'Noise',
        priorityValue: 0,
      },
    ],
  },
];

function computeBestPriority(cards: BoardingCard[], capacity: number): number {
  const dp = Array.from({ length: capacity + 1 }, () => 0);
  for (const card of cards) {
    for (let w = capacity; w >= card.weight; w--) {
      dp[w] = Math.max(dp[w], dp[w - card.weight] + card.priorityValue);
    }
  }
  return dp[capacity];
}

function shuffleWithSeed<T>(items: T[], seed: number): T[] {
  const copy = [...items];
  let s = seed + 1;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const URGENCY_BADGE: Record<UrgencyTier, string> = {
  Essential: 'border-amber-300/40 bg-amber-400/15 text-amber-100',
  High: 'border-cyan-300/40 bg-cyan-400/15 text-cyan-100',
  Low: 'border-emerald-300/35 bg-emerald-400/15 text-emerald-100',
  Noise: 'border-rose-300/35 bg-rose-500/15 text-rose-100',
};

interface CrossingOutcome {
  crossingName: string;
  loadedWeight: number;
  trimLimit: number;
  safe: boolean;
  carriedLabels: string[];
  leftLabels: string[];
  scoreRatio: number;
  verdict: string;
  lesson: string;
}

export default function MonsoonFerryman() {
  const hydrated = useHydrated();
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const reducedMotion = useAppStore((s) => s.settings.reducedMotion);
  const untimedMode = useAppStore((s) => s.settings.untimedMode);
  const difficulty = useAppStore((s) => s.settings.difficulty);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const recordPracticeCompletion = useAppStore(
    (s) => s.recordPracticeCompletion
  );

  const [replaySeed, setReplaySeed] = useState(1);
  const [crossingIndex, setCrossingIndex] = useState(0);
  const [boardedIds, setBoardedIds] = useState<string[]>([]);
  const [crossingPhase, setCrossingPhase] = useState<
    'loading' | 'sailing' | 'debrief' | 'complete'
  >('loading');
  const [outcomes, setOutcomes] = useState<CrossingOutcome[]>([]);
  const [lastOutcome, setLastOutcome] = useState<CrossingOutcome | null>(null);
  const [showGuide, setShowGuide] = useState(true);
  const [startedAt] = useState(() => Date.now());
  const savedRunRef = useRef(false);

  const crossing = CROSSINGS[crossingIndex] ?? CROSSINGS[0];

  const visibleCards = useMemo(
    () => shuffleWithSeed(crossing.cards, replaySeed * 17 + crossingIndex),
    [crossing.cards, replaySeed, crossingIndex]
  );

  const boardedCards = useMemo(
    () => visibleCards.filter((card) => boardedIds.includes(card.id)),
    [visibleCards, boardedIds]
  );

  const loadedWeight = useMemo(
    () => boardedCards.reduce((sum, card) => sum + card.weight, 0),
    [boardedCards]
  );

  const isOverloaded = loadedWeight > crossing.trimLimit;
  const loadRatio = Math.min(1.4, loadedWeight / crossing.trimLimit);

  // Clean sailing transition when launching the ferry
  useEffect(() => {
    if (crossingPhase !== 'sailing' || !lastOutcome) return;
    const delay = reducedMotion ? 120 : 820;
    const timer = window.setTimeout(() => {
      if (lastOutcome.safe && lastOutcome.scoreRatio >= 0.75) {
        playCrystalChime(soundEnabled);
      } else {
        playTone(lastOutcome.safe ? 440 : 196, 0.22, 0.05, 'triangle', soundEnabled);
      }
      setCrossingPhase('debrief');
    }, delay);
    return () => window.clearTimeout(timer);
  }, [crossingPhase, lastOutcome, reducedMotion, soundEnabled]);

  // Persist practice completion once when all crossings conclude
  useEffect(() => {
    if (crossingPhase !== 'complete' || savedRunRef.current) return;
    savedRunRef.current = true;
    const safeCount = outcomes.filter((o) => o.safe && o.scoreRatio >= 0.75).length;
    const avgRatio =
      outcomes.reduce((acc, o) => acc + o.scoreRatio, 0) /
      Math.max(1, outcomes.length);
    const finalScore = Math.round(avgRatio * 100);
    const accuracy = Math.round((safeCount / Math.max(1, outcomes.length)) * 100);
    const durationSeconds = Math.max(
      15,
      Math.round((Date.now() - startedAt) / 1000)
    );
    recordPracticeCompletion(
      'monsoon-ferryman',
      'jal',
      'Monsoon Ferryman',
      {
        score: finalScore,
        accuracy,
        durationSeconds,
      },
      difficulty
    );
  }, [
    crossingPhase,
    outcomes,
    recordPracticeCompletion,
    difficulty,
    startedAt,
  ]);

  function toggleCard(cardId: string) {
    if (crossingPhase !== 'loading') return;
    setBoardedIds((prev) => {
      const next = prev.includes(cardId)
        ? prev.filter((id) => id !== cardId)
        : [...prev, cardId];
      const nextWeight = visibleCards
        .filter((c) => next.includes(c.id))
        .reduce((sum, c) => sum + c.weight, 0);
      if (nextWeight > crossing.trimLimit) {
        playTone(210, 0.14, 0.04, 'sawtooth', soundEnabled);
      } else {
        playRippleSound(soundEnabled);
      }
      return next;
    });
  }

  function handleLaunchFerry() {
    if (crossingPhase !== 'loading') return;

    const bestPriority = computeBestPriority(crossing.cards, crossing.trimLimit);
    const carriedPriority = boardedCards.reduce(
      (sum, c) => sum + c.priorityValue,
      0
    );
    const leftCards = visibleCards.filter((c) => !boardedIds.includes(c.id));
    const safe = loadedWeight <= crossing.trimLimit;
    const carriedNoiseCount = boardedCards.filter(
      (c) => c.urgency === 'Noise'
    ).length;

    let scoreRatio = 0;
    let verdict = '';

    if (!safe) {
      scoreRatio = 0;
      verdict = `Overloaded (${loadedWeight}/${crossing.trimLimit} weight) — water poured over the trim line and forced the boat back to shore.`;
    } else if (boardedCards.length === 0) {
      scoreRatio = 0.2;
      verdict =
        'You crossed light, but left real responsibilities behind on the bank.';
    } else {
      const rawRatio = bestPriority > 0 ? carriedPriority / bestPriority : 0;
      const noisePenalty = carriedNoiseCount * 0.15;
      scoreRatio = Math.max(0, Math.min(1, rawRatio - noisePenalty));

      if (scoreRatio >= 0.85 && carriedNoiseCount === 0) {
        verdict =
          'Balanced crossing! You carried real duties cleanly within the trim line and left empty noise behind.';
      } else if (scoreRatio >= 0.7) {
        verdict =
          'Safe arrival! Leaving even more low-value noise on shore leaves room for higher-urgency duties.';
      } else {
        verdict =
          'You made it across safely, though extra filler weight displaced heavier real priorities on the bank.';
      }
    }

    const outcome: CrossingOutcome = {
      crossingName: crossing.name,
      loadedWeight,
      trimLimit: crossing.trimLimit,
      safe,
      carriedLabels: boardedCards.map((c) => c.label),
      leftLabels: leftCards.map((c) => c.label),
      scoreRatio,
      verdict,
      lesson: crossing.lesson,
    };

    playRippleSound(soundEnabled);
    setLastOutcome(outcome);
    setOutcomes((prev) => [...prev, outcome]);
    setCrossingPhase('sailing');
  }

  function handleNextCrossing() {
    if (crossingIndex + 1 >= CROSSINGS.length) {
      setCrossingPhase('complete');
      playCrystalChime(soundEnabled);
      return;
    }
    setCrossingIndex((i) => i + 1);
    setBoardedIds([]);
    setLastOutcome(null);
    setCrossingPhase('loading');
  }

  function handlePlayAgain() {
    savedRunRef.current = false;
    setReplaySeed((s) => s + 1);
    setCrossingIndex(0);
    setBoardedIds([]);
    setOutcomes([]);
    setLastOutcome(null);
    setCrossingPhase('loading');
  }

  const finalSafeCrossings = outcomes.filter(
    (o) => o.safe && o.scoreRatio >= 0.75
  ).length;
  const finalPercent = Math.round(
    (outcomes.reduce((acc, o) => acc + o.scoreRatio, 0) /
      Math.max(1, outcomes.length)) *
      100
  );

  // Boat sink offset inside SVG (0 = light/high, positive = deeper in water)
  const hullSinkPx = Math.min(18, Math.round(loadRatio * 10));
  const boatX =
    crossingPhase === 'sailing'
      ? lastOutcome?.safe
        ? 250
        : 135
      : crossingPhase === 'debrief' && lastOutcome?.safe
      ? 265
      : 52;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6">
      <div className="rounded-3xl border border-cyan-300/25 bg-[#071124]/85 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-7">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-200">
              <Waves className="h-3.5 w-3.5" aria-hidden="true" />
              Jal Bonus Challenge · Load Balancing
            </div>
            <h1 className="mt-2 font-[family-name:var(--font-cinzel)] text-2xl font-bold text-[#F5EFE0] sm:text-3xl">
              Monsoon Ferryman
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Steer your wooden ferry across the swelling river. Do your real
              duties without sinking the boat under excess baggage.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {untimedMode && (
              <span className="rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-1 text-[11px] font-medium text-emerald-100">
                Untimed Pace
              </span>
            )}
            {crossingPhase !== 'complete' && (
              <button
                type="button"
                onClick={() => setShowGuide((v) => !v)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#D8B978]/40 bg-[#D8B978]/10 px-3 py-1.5 text-xs font-medium text-[#EFE4C8] transition hover:bg-[#D8B978]/20"
              >
                <HelpCircle className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
                {showGuide ? 'Hide Guide' : '30s Guide'}
              </button>
            )}
            <button
              type="button"
              onClick={() => updateSettings({ soundEnabled: !soundEnabled })}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
              aria-label={
                hydrated && soundEnabled ? 'Mute sound effects' : 'Enable sound'
              }
            >
              {hydrated && soundEnabled ? (
                <Volume2 className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
              )}
              <span>{hydrated && soundEnabled ? 'Sound On' : 'Muted'}</span>
            </button>
          </div>
        </div>

        {showGuide && crossingPhase !== 'complete' ? (
          <div className="mt-6">
            <PreGameQuickGuide
              gameId="monsoon-ferryman"
              title="Monsoon Ferryman"
              startLabel="Load My Ferry"
              onStart={() => setShowGuide(false)}
            />
          </div>
        ) : crossingPhase === 'complete' ? (
          <div className="mt-6 space-y-6">
            <div className="rounded-2xl border border-cyan-300/30 bg-gradient-to-br from-cyan-500/15 via-[#091830]/80 to-[#0C1226]/90 p-6 text-center">
              <Sparkles
                className="mx-auto h-9 w-9 text-[#D8B978]"
                aria-hidden="true"
              />
              <h2 className="mt-2 font-[family-name:var(--font-cinzel)] text-2xl font-bold text-[#F5EFE0]">
                Voyage Complete · {finalPercent}% Load Balance
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-slate-200">
                {finalSafeCrossings} of {outcomes.length} crossings stayed above
                the trim line while prioritizing real duties over excess noise.
                Logged to your Jal practice log (crystals belong to the 5 main
                realm challenges).
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {outcomes.map((item) => (
                <div
                  key={item.crossingName}
                  className="rounded-2xl border border-white/10 bg-[#0A1328]/80 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#EFE4C8]">
                      {item.crossingName}
                    </p>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        item.safe && item.scoreRatio >= 0.75
                          ? 'bg-emerald-400/15 text-emerald-200'
                          : item.safe
                          ? 'bg-amber-400/15 text-amber-200'
                          : 'bg-rose-500/20 text-rose-200'
                      }`}
                    >
                      {item.loadedWeight}/{item.trimLimit} wt ·{' '}
                      {Math.round(item.scoreRatio * 100)}%
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-300">{item.verdict}</p>
                  <p className="mt-2 text-xs italic text-cyan-200/90">
                    Takeaway: {item.lesson}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handlePlayAgain}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#22D3EE] to-[#0284C7] px-5 py-2.5 text-sm font-bold text-[#04101D] shadow-lg transition hover:brightness-110"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Sail Another Shift
              </button>
              <Link
                href="/island/jal"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
              >
                Return to Jal Island
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            {/* Progress & Trim Status Row */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-[#08152C]/80 px-4 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-200/80">
                  {crossing.name}
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  {crossing.swellNote}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#08152C]/80 px-4 py-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">
                    Ferry Trim Gauge
                  </span>
                  <span
                    className={`font-mono font-bold ${
                      isOverloaded
                        ? 'text-rose-300'
                        : loadedWeight === crossing.trimLimit
                        ? 'text-emerald-300'
                        : 'text-cyan-200'
                    }`}
                  >
                    {loadedWeight} / {crossing.trimLimit} wt
                  </span>
                </div>
                <div
                  className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-900/90"
                  role="progressbar"
                  aria-valuenow={loadedWeight}
                  aria-valuemin={0}
                  aria-valuemax={crossing.trimLimit}
                  aria-label="Ferry weight relative to safe trim line"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isOverloaded
                        ? 'bg-rose-500'
                        : loadedWeight >= crossing.trimLimit - 1
                        ? 'bg-emerald-400'
                        : 'bg-cyan-400'
                    }`}
                    style={{
                      width: `${Math.min(100, Math.round(loadRatio * 100))}%`,
                    }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-300">
                  {isOverloaded
                    ? `Overloaded by ${loadedWeight - crossing.trimLimit} wt — leave excess baggage on the bank!`
                    : `${crossing.trimLimit - loadedWeight} wt of safe trim remaining.`}
                </p>
              </div>

              <div className="flex flex-col justify-center rounded-2xl border border-white/10 bg-[#08152C]/80 px-4 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Boarding Rule
                </p>
                <p className="mt-1 text-xs text-slate-200">
                  Load real deadlines &amp; urgent help. Leave pointless
                  arguments on the shore.
                </p>
              </div>
            </div>

            {/* Interactive Wooden Ferry & River Scene */}
            <div className="relative overflow-hidden rounded-2xl border border-cyan-300/20 bg-gradient-to-b from-[#081938] via-[#0B254D] to-[#061832] p-3">
              <svg
                viewBox="0 0 420 155"
                className="h-36 w-full sm:h-40"
                role="img"
                aria-label={`Wooden monsoon ferry holding ${loadedWeight} of ${crossing.trimLimit} trim weight`}
              >
                {/* Distant misty sky */}
                <defs>
                  <linearGradient id="riverGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0E3868" />
                    <stop offset="100%" stopColor="#071B36" />
                  </linearGradient>
                </defs>
                {/* Left & right riverbanks */}
                <path
                  d="M0 112 Q55 104 78 124 L78 155 L0 155 Z"
                  fill="#172A3A"
                />
                <path
                  d="M342 124 Q368 104 420 112 L420 155 L342 155 Z"
                  fill="#172A3A"
                />
                {/* Swelling monsoon river */}
                <rect x="0" y="108" width="420" height="47" fill="url(#riverGrad)" opacity="0.92" />
                <path
                  d="M0 114 Q35 108 70 114 T140 114 T210 114 T280 114 T350 114 T420 114"
                  fill="none"
                  stroke="#38BDF8"
                  strokeOpacity="0.45"
                  strokeWidth="2"
                />
                <path
                  d="M0 130 Q45 124 90 130 T180 130 T270 130 T360 130 T420 130"
                  fill="none"
                  stroke="#67E8F9"
                  strokeOpacity="0.25"
                  strokeWidth="1.5"
                />

                {/* Moving wooden ferry group */}
                <g
                  style={{
                    transform: `translate(${boatX}px, ${72 + hullSinkPx}px)`,
                    transition: reducedMotion
                      ? 'none'
                      : 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {/* Lantern mast */}
                  <line
                    x1="54"
                    y1="2"
                    x2="54"
                    y2="34"
                    stroke="#A16207"
                    strokeWidth="3"
                  />
                  <circle
                    cx="54"
                    cy="2"
                    r="4"
                    fill="#FDE047"
                    opacity="0.9"
                  />
                  {/* Cargo crates visually added for each boarded item */}
                  {boardedCards.map((card, idx) => (
                    <g key={card.id} transform={`translate(${12 + idx * 17}, 20)`}>
                      <rect
                        width="14"
                        height="13"
                        rx="2"
                        fill={card.urgency === 'Noise' ? '#E11D48' : '#D97706'}
                        stroke="#FDE68A"
                        strokeWidth="1"
                      />
                    </g>
                  ))}
                  {/* Wooden hull */}
                  <path
                    d="M0 34 L108 34 L94 50 L14 50 Z"
                    fill="#78350F"
                    stroke="#D97706"
                    strokeWidth="1.5"
                  />
                  {/* Glowing Trim Line across hull */}
                  <line
                    x1="7"
                    y1="42"
                    x2="101"
                    y2="42"
                    stroke={isOverloaded ? '#FB7185' : '#34D399'}
                    strokeWidth="2.5"
                    strokeDasharray="5 3"
                  />
                </g>

                {/* Shore labels */}
                <text x="14" y="142" fill="#94A3B8" fontSize="9" fontWeight="600">
                  BANK (EXCESS BAGGAGE)
                </text>
                <text x="348" y="142" fill="#67E8F9" fontSize="9" fontWeight="600">
                  SAFE SHORE
                </text>
              </svg>

              <div className="mt-1 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-300">
                <span>
                  On deck:{' '}
                  <strong className="text-white">{boardedCards.length}</strong>{' '}
                  item{boardedCards.length === 1 ? '' : 's'}
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    isOverloaded ? 'text-rose-300' : 'text-emerald-300'
                  }`}
                >
                  {isOverloaded ? (
                    <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Anchor className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {isOverloaded
                    ? 'Trim line submerged!'
                    : 'Trim line steady above water'}
                </span>
              </div>
            </div>

            {crossingPhase === 'debrief' && lastOutcome ? (
              <div
                role="status"
                className={`rounded-2xl border p-5 ${
                  lastOutcome.safe && lastOutcome.scoreRatio >= 0.75
                    ? 'border-emerald-300/35 bg-emerald-500/10'
                    : lastOutcome.safe
                    ? 'border-amber-300/35 bg-amber-500/10'
                    : 'border-rose-300/35 bg-rose-500/10'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="inline-flex items-center gap-2 text-sm font-bold text-[#F5EFE0]">
                      {lastOutcome.safe ? (
                        <CheckCircle2
                          className="h-4 w-4 text-emerald-300"
                          aria-hidden="true"
                        />
                      ) : (
                        <ShieldAlert
                          className="h-4 w-4 text-rose-300"
                          aria-hidden="true"
                        />
                      )}
                      {lastOutcome.safe ? 'Reached Far Shore' : 'Boat Swamped'}
                    </p>
                    <p className="mt-1.5 text-sm text-slate-200">
                      {lastOutcome.verdict}
                    </p>
                    <p className="mt-2 text-xs italic text-cyan-200">
                      {lastOutcome.lesson}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleNextCrossing}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#D8B978] to-[#B6893B] px-5 py-2.5 text-sm font-bold text-[#090B1A] shadow-lg transition hover:brightness-110"
                  >
                    {crossingIndex + 1 >= CROSSINGS.length
                      ? 'See Voyage Summary'
                      : 'Next Crossing'}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Boarding Cards Grid */}
                <div className="grid gap-3 sm:grid-cols-2">
                  {visibleCards.map((card) => {
                    const boarded = boardedIds.includes(card.id);
                    return (
                      <button
                        key={card.id}
                        type="button"
                        aria-pressed={boarded}
                        disabled={crossingPhase !== 'loading'}
                        onClick={() => toggleCard(card.id)}
                        className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
                          boarded
                            ? 'border-cyan-300/60 bg-cyan-400/15 shadow-[0_0_24px_rgba(34,211,238,0.18)]'
                            : 'border-white/10 bg-[#0A1328]/80 hover:border-white/25 hover:bg-[#0D1A36]'
                        }`}
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${URGENCY_BADGE[card.urgency]}`}
                            >
                              {card.category} · {card.urgency}
                            </span>
                            <span className="rounded-full border border-white/15 bg-black/30 px-2.5 py-0.5 font-mono text-xs font-bold text-[#EFE4C8]">
                              {card.weight} wt
                            </span>
                          </div>
                          <p className="mt-2.5 text-sm font-semibold text-[#F5EFE0]">
                            {card.label}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-300">
                            {card.detail}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs font-semibold">
                          <span
                            className={
                              boarded ? 'text-cyan-200' : 'text-slate-400'
                            }
                          >
                            {boarded
                              ? 'Loaded on Ferry'
                              : 'Waiting on Riverbank'}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 ${
                              boarded
                                ? 'text-cyan-200'
                                : 'text-slate-300 group-hover:text-white'
                            }`}
                          >
                            {boarded ? (
                              <>
                                <PackageMinus
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                Unload
                              </>
                            ) : (
                              <>
                                <PackagePlus
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                Board
                              </>
                            )}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Action Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    disabled={boardedIds.length === 0 || crossingPhase !== 'loading'}
                    onClick={() => setBoardedIds([])}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10 disabled:opacity-45"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Unload Ferry
                  </button>

                  <button
                    type="button"
                    disabled={crossingPhase !== 'loading'}
                    onClick={handleLaunchFerry}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold shadow-lg transition ${
                      isOverloaded
                        ? 'bg-rose-500 text-white hover:bg-rose-400'
                        : 'bg-gradient-to-r from-[#22D3EE] to-[#0284C7] text-[#04101D] hover:brightness-110'
                    }`}
                  >
                    {crossingPhase === 'sailing'
                      ? 'Steering Across River…'
                      : isOverloaded
                      ? 'Steer Anyway (Overloaded!)'
                      : 'Steer Ferry Across'}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
