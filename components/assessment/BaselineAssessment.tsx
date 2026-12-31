'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Compass,
  Eye,
  HeartHandshake,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  Wind,
} from 'lucide-react';
import { FlowLink } from '@/components/layout/FlowLink';
import { saveCheckIn } from '@/components/baseline/storage';
import { ISLANDS } from '@/lib/data/islands';
import { XP_REWARDS } from '@/lib/gamification/xp';
import { getNowMs } from '@/lib/utils/timing';
import { useAppStore } from '@/store/useAppStore';
import type { BaselineAssessmentResult, IslandSlug } from '@/types';

type StageId = 'intro' | 'memory' | 'focus' | 'logic' | 'emotion' | 'mindfulness' | 'report';

const MEMORY_TOKENS = [
  { id: 'lotus', symbol: '🌸', label: 'Lotus' },
  { id: 'star', symbol: '✦', label: 'Star' },
  { id: 'wave', symbol: '🌊', label: 'Wave' },
  { id: 'leaf', symbol: '🌿', label: 'Fern' },
  { id: 'flame', symbol: '🔥', label: 'Flame' },
  { id: 'feather', symbol: '🪶', label: 'Feather' },
] as const;

const MEMORY_SEQUENCES = [
  ['lotus', 'star', 'wave', 'leaf'],
  ['flame', 'feather', 'lotus', 'star', 'wave'],
];

const FOCUS_TRIALS = [
  {
    target: { symbol: '✦', label: 'Four-point Star' },
    cells: [
      { glyph: '✧', target: false },
      { glyph: '✦', target: true },
      { glyph: '◈', target: false },
      { glyph: '❋', target: false },
      { glyph: '✦', target: true },
      { glyph: '❂', target: false },
      { glyph: '❖', target: false },
      { glyph: '✧', target: false },
      { glyph: '◈', target: false },
      { glyph: '✦', target: true },
      { glyph: '❋', target: false },
      { glyph: '❂', target: false },
    ],
  },
  {
    target: { symbol: '◈', label: 'Diamond Prism' },
    cells: [
      { glyph: '❋', target: false },
      { glyph: '◈', target: true },
      { glyph: '✦', target: false },
      { glyph: '❖', target: false },
      { glyph: '✧', target: false },
      { glyph: '❂', target: false },
      { glyph: '◈', target: true },
      { glyph: '❋', target: false },
      { glyph: '✦', target: false },
      { glyph: '❖', target: false },
      { glyph: '◈', target: true },
      { glyph: '✧', target: false },
    ],
  },
];

const LOGIC_QUESTIONS = [
  {
    prompt: 'What comes next in the sequence: 3, 6, 12, 24, ?',
    options: ['36', '42', '48', '30'],
    answer: '48',
  },
  {
    prompt: 'Every Prithvi tile is green. Tile K is a Prithvi tile. Therefore:',
    options: [
      'Tile K is green',
      'All green tiles are on Prithvi',
      'Tile K belongs to Agni',
      'Cannot be determined',
    ],
    answer: 'Tile K is green',
  },
  {
    prompt: 'Pattern balance: If 2 lanterns need 6 drops of oil, how many drops do 5 lanterns need?',
    options: ['12 drops', '15 drops', '18 drops', '10 drops'],
    answer: '15 drops',
  },
];

const EMOTION_OPTIONS = [
  'Calm',
  'Curious',
  'Motivated',
  'Overwhelmed',
  'Anxious',
  'Tired',
  'Hopeful',
] as const;

export function BaselineAssessment() {
  const assessments = useAppStore((s) => s.assessments);
  const recordAssessment = useAppStore((s) => s.recordAssessment);

  const [stage, setStage] = useState<StageId>('intro');

  // Stage A: Memory
  const [memRound, setMemRound] = useState(0);
  const [memPreviewIdx, setMemPreviewIdx] = useState(0);
  const [memInput, setMemInput] = useState<string[]>([]);
  const [memResults, setMemResults] = useState<{ ok: boolean; span: number }[]>([]);

  // Stage B: Focus
  const [focusTrialIdx, setFocusTrialIdx] = useState(0);
  const [focusFound, setFocusFound] = useState<number[]>([]);
  const [focusHits, setFocusHits] = useState(0);
  const [focusMisses, setFocusMisses] = useState(0);
  const [focusResponseTimes, setFocusResponseTimes] = useState<number[]>([]);
  const focusLastMarkRef = useRef<number>(0);

  // Stage C: Logic
  const [logicIdx, setLogicIdx] = useState(0);
  const [logicCorrect, setLogicCorrect] = useState(0);
  const logicStartedRef = useRef<number>(0);
  const [logicDurationSec, setLogicDurationSec] = useState(0);

  // Stage D: Emotion Check-in (skippable)
  const [emotionSelected, setEmotionSelected] = useState<string | null>(null);
  const [emotionalAwarenessRating, setEmotionalAwarenessRating] = useState<number | null>(3);

  // Stage E: Mindfulness Check-in (skippable)
  const [calmnessRating, setCalmnessRating] = useState<number | null>(3);
  const [focusSelfRating, setFocusSelfRating] = useState<number | null>(3);

  // Final saved report
  const [report, setReport] = useState<BaselineAssessmentResult | null>(null);
  const [xpAwarded, setXpAwarded] = useState(0);

  const isFollowUp = assessments.length > 0;
  const activeMemSeq = MEMORY_SEQUENCES[memRound] ?? MEMORY_SEQUENCES[0];
  const memShowing = stage === 'memory' && memPreviewIdx < activeMemSeq.length;

  useEffect(() => {
    if (!memShowing) return;
    const timer = window.setTimeout(() => {
      setMemPreviewIdx((i) => i + 1);
    }, 750);
    return () => window.clearTimeout(timer);
  }, [memShowing, memPreviewIdx]);

  useEffect(() => {
    if (stage === 'focus') {
      focusLastMarkRef.current = Date.now();
    } else if (stage === 'logic') {
      logicStartedRef.current = Date.now();
    }
  }, [stage]);

  function startAssessment() {
    setStage('memory');
    setMemRound(0);
    setMemPreviewIdx(0);
    setMemInput([]);
    setMemResults([]);
    setFocusTrialIdx(0);
    setFocusFound([]);
    setFocusHits(0);
    setFocusMisses(0);
    setFocusResponseTimes([]);
    setLogicIdx(0);
    setLogicCorrect(0);
    setLogicDurationSec(0);
    setEmotionSelected(null);
    setEmotionalAwarenessRating(3);
    setCalmnessRating(3);
    setFocusSelfRating(3);
    setReport(null);
  }

  function handleMemTokenPick(tokenId: string) {
    if (memShowing) return;
    const next = [...memInput, tokenId];
    setMemInput(next);
    if (next.length >= activeMemSeq.length) {
      const ok = next.every((val, idx) => val === activeMemSeq[idx]);
      const updated = [...memResults, { ok, span: activeMemSeq.length }];
      setMemResults(updated);
      if (memRound + 1 < MEMORY_SEQUENCES.length) {
        setMemRound((r) => r + 1);
        setMemPreviewIdx(0);
        setMemInput([]);
      } else {
        setStage('focus');
      }
    }
  }

  function handleFocusCell(idx: number, isTarget: boolean) {
    if (focusFound.includes(idx)) return;
    const now = getNowMs();
    const rt = Math.max(120, now - (focusLastMarkRef.current || now));
    focusLastMarkRef.current = now;

    if (!isTarget) {
      setFocusMisses((m) => m + 1);
      return;
    }

    const nextFound = [...focusFound, idx];
    const nextHits = focusHits + 1;
    setFocusFound(nextFound);
    setFocusHits(nextHits);
    setFocusResponseTimes((prev) => [...prev, rt]);

    const currentTrial = FOCUS_TRIALS[focusTrialIdx];
    const targetCount = currentTrial.cells.filter((c) => c.target).length;
    if (nextFound.length >= targetCount) {
      if (focusTrialIdx + 1 < FOCUS_TRIALS.length) {
        setFocusTrialIdx((t) => t + 1);
        setFocusFound([]);
      } else {
        setStage('logic');
      }
    }
  }

  function handleLogicPick(option: string) {
    const q = LOGIC_QUESTIONS[logicIdx];
    const nextCorrect = option === q.answer ? logicCorrect + 1 : logicCorrect;
    setLogicCorrect(nextCorrect);
    if (logicIdx + 1 < LOGIC_QUESTIONS.length) {
      setLogicIdx((i) => i + 1);
    } else {
      const now = getNowMs();
      const dur = Math.max(
        1,
        Math.round((now - (logicStartedRef.current || now)) / 1000)
      );
      setLogicDurationSec(dur);
      setStage('emotion');
    }
  }

  function finalizeReport(opts: { skipMindfulness?: boolean }) {
    const memHits = memResults.filter((r) => r.ok).length;
    const memoryAccuracy = Math.round(
      (memHits / Math.max(1, MEMORY_SEQUENCES.length)) * 100
    );
    const memoryMaxSpan = Math.max(
      0,
      ...memResults.filter((r) => r.ok).map((r) => r.span)
    );
    const totalFocusTargets = FOCUS_TRIALS.reduce(
      (acc, t) => acc + t.cells.filter((c) => c.target).length,
      0
    );
    const focusAccuracy = Math.round(
      (focusHits / Math.max(1, focusHits + focusMisses)) * 100
    );
    const focusAvgResponseMs =
      focusResponseTimes.length > 0
        ? Math.round(
            focusResponseTimes.reduce((a, b) => a + b, 0) /
              focusResponseTimes.length
          )
        : 0;
    const logicAccuracy = Math.round(
      (logicCorrect / Math.max(1, LOGIC_QUESTIONS.length)) * 100
    );

    const calm = opts.skipMindfulness ? null : calmnessRating;
    const focusSelf = opts.skipMindfulness ? null : focusSelfRating;
    const emoRating = emotionSelected ? emotionalAwarenessRating : null;
    const emoSkipped = !emotionSelected;

    // Choose a gentle starting realm without any clinical label
    const domainScores: { slug: IslandSlug; pct: number }[] = [
      { slug: 'prithvi', pct: memoryAccuracy },
      { slug: 'vayu', pct: focusAccuracy },
      { slug: 'agni', pct: logicAccuracy },
    ];
    domainScores.sort((a, b) => a.pct - b.pct);
    const recommendedRealm: IslandSlug =
      calm !== null && calm <= 2
        ? 'akash'
        : emotionSelected === 'Overwhelmed' || emotionSelected === 'Anxious'
        ? 'jal'
        : domainScores[0]?.slug ?? 'prithvi';

    const recommendedIsland =
      ISLANDS.find((i) => i.slug === recommendedRealm) ?? ISLANDS[0];

    const summaryNote = `A great first realm to visit is ${recommendedIsland.name} (${recommendedIsland.skillDomain}) at an unhurried Easy pace. This starting snapshot reflects today's practice session—not a clinical check or IQ score.`;

    const nextReport: BaselineAssessmentResult = {
      id: `assess-${Date.now()}`,
      userId: 'local-seeker',
      completedAt: new Date().toISOString(),
      memoryScore: memoryAccuracy,
      memoryAccuracy,
      memoryMaxSpan,
      focusScore: focusAccuracy,
      focusAccuracy,
      focusHits: totalFocusTargets,
      focusMisses,
      focusAvgResponseMs,
      logicScore: logicAccuracy,
      logicAccuracy,
      logicDurationSec: Math.max(1, logicDurationSec),
      emotionSelected,
      emotionalAwarenessRating: emoRating,
      emotionSkipped: emoSkipped,
      calmnessRating: calm,
      focusSelfRating: focusSelf,
      mindfulnessSkipped: Boolean(opts.skipMindfulness),
      recommendedRealm,
      summaryNote,
    };

    const { xpEarned } = recordAssessment(nextReport);
    saveCheckIn({
      date: nextReport.completedAt,
      accuracy: Math.round((memoryAccuracy + focusAccuracy + logicAccuracy) / 3),
      recall: memoryMaxSpan,
      seconds: Math.round((focusAvgResponseMs / 1000) * 10) / 10,
      calm,
    });

    setXpAwarded(xpEarned);
    setReport(nextReport);
    setStage('report');
  }

  const steps: { id: StageId; label: string }[] = [
    { id: 'memory', label: 'A · Memory' },
    { id: 'focus', label: 'B · Focus' },
    { id: 'logic', label: 'C · Logic' },
    { id: 'emotion', label: 'D · Emotion' },
    { id: 'mindfulness', label: 'E · Calmness' },
    { id: 'report', label: 'Summary' },
  ];

  const currentFocusTrial = FOCUS_TRIALS[focusTrialIdx] ?? FOCUS_TRIALS[0];
  const recommendedIslandMeta = useMemo(
    () => ISLANDS.find((i) => i.slug === report?.recommendedRealm) ?? ISLANDS[0],
    [report]
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      <header className="space-y-2 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#D8B978]">
          YUKTI · {isFollowUp ? 'Follow-Up Snapshot' : 'Starting Baseline Assessment'}
        </p>
        <h1 className="text-3xl font-semibold text-white sm:text-4xl">
          Five-Part MindPlay Check-In
        </h1>
        <p className="mx-auto max-w-2xl text-sm text-slate-300">
          Short interactive snapshots across memory, focus, logic, and optional
          self-reflection so your dashboard can compare practice over time.
        </p>
      </header>

      {stage !== 'intro' ? (
        <nav
          aria-label="Assessment progress"
          className="flex flex-wrap items-center justify-center gap-2"
        >
          {steps.map((s) => {
            const active = stage === s.id;
            return (
              <span
                key={s.id}
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                  active
                    ? 'border-[#D8B978] bg-[#D8B978]/20 text-[#EFE4C8]'
                    : 'border-white/10 bg-[#090B1A]/70 text-slate-400'
                }`}
              >
                {s.label}
              </span>
            );
          })}
        </nav>
      ) : null}

      <section className="yukti-hud-frame yukti-glass rounded-3xl p-6 sm:p-8">
        <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
        <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
        <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
        <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />

        {stage === 'intro' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#080B20]/70 p-4">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D8B978]">
                  <Brain className="h-4 w-4" aria-hidden="true" />
                  3 Short Cognitive Snapshots
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  Sequence recall (Memory), visual target scanning (Focus +
                  reaction speed), and pattern puzzles (Logic). Takes ~2 minutes.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#080B20]/70 p-4">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-300">
                  <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                  2 Skippable Well-Being Check-Ins
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  Optional emotional awareness and calmness self-reports. You can
                  skip sensitive check-ins at any time.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-emerald-400/25 bg-emerald-950/25 px-4 py-3 text-xs text-slate-200">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
                aria-hidden="true"
              />
              <span>
                <strong>Clear boundary:</strong> This baseline establishes a
                personal starting profile (+{XP_REWARDS.BASELINE_ASSESSMENT} XP).
                It is a self-paced practice snapshot—not a clinical check, medical
                evaluation, or IQ score.
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={startAssessment}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#F3D792] via-[#D8B978] to-[#C29547] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#090B1A] shadow-[0_0_24px_rgba(216,185,120,0.35)] transition hover:brightness-105"
              >
                Begin 5-Part Assessment
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <FlowLink
                href="/world"
                flowLabel="Entering Panchabhoomi"
                className="inline-flex min-h-10 items-center rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white"
              >
                Explore World Map Directly →
              </FlowLink>
            </div>
          </div>
        )}

        {stage === 'memory' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="font-semibold uppercase tracking-widest text-emerald-300">
                A · Memory Assessment
              </span>
              <span>
                Sequence {memRound + 1} of {MEMORY_SEQUENCES.length}
              </span>
            </div>
            <h2 className="text-xl font-semibold text-white">
              {memShowing
                ? 'Watch the glowing symbol sequence carefully…'
                : `Repeat all ${activeMemSeq.length} symbols in exact order`}
            </h2>

            {memShowing ? (
              <div
                aria-live="assertive"
                className="flex h-36 flex-col items-center justify-center rounded-2xl border border-emerald-400/30 bg-[#081520]/80"
              >
                <span className="text-5xl">
                  {
                    MEMORY_TOKENS.find((t) => t.id === activeMemSeq[memPreviewIdx])
                      ?.symbol
                  }
                </span>
                <span className="mt-2 text-xs uppercase tracking-widest text-emerald-200">
                  Step {memPreviewIdx + 1} / {activeMemSeq.length} ·{' '}
                  {
                    MEMORY_TOKENS.find((t) => t.id === activeMemSeq[memPreviewIdx])
                      ?.label
                  }
                </span>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex min-h-14 flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-[#080B20]/70 px-4 py-2">
                  {memInput.length === 0 ? (
                    <span className="text-xs text-slate-400">
                      Your recalled order appears here…
                    </span>
                  ) : (
                    memInput.map((id, i) => (
                      <span
                        key={`${id}-${i}`}
                        className="rounded-xl border border-emerald-400/40 bg-emerald-400/15 px-3 py-1 text-xl"
                      >
                        {MEMORY_TOKENS.find((t) => t.id === id)?.symbol}
                      </span>
                    ))
                  )}
                </div>

                <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {MEMORY_TOKENS.map((tok) => (
                    <button
                      key={tok.id}
                      type="button"
                      onClick={() => handleMemTokenPick(tok.id)}
                      className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-white/15 bg-white/5 py-3 text-slate-100 transition hover:border-emerald-300/60 hover:bg-emerald-400/10"
                    >
                      <span className="text-2xl">{tok.symbol}</span>
                      <span className="text-[11px]">{tok.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {stage === 'focus' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="font-semibold uppercase tracking-widest text-sky-300">
                B · Focus Assessment
              </span>
              <span>
                Scan {focusTrialIdx + 1} of {FOCUS_TRIALS.length}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-300/25 bg-[#081228]/75 p-4">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Select all{' '}
                  <span className="text-sky-300">
                    {currentFocusTrial.target.label}
                  </span>{' '}
                  targets
                </h2>
                <p className="text-xs text-slate-300">
                  Measuring accuracy and response pace (Misses: {focusMisses}).
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-sky-300/40 bg-sky-400/15 text-2xl text-sky-200">
                {currentFocusTrial.target.symbol}
              </div>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {currentFocusTrial.cells.map((cell, idx) => {
                const hit = focusFound.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-pressed={hit}
                    onClick={() => handleFocusCell(idx, cell.target)}
                    className={`flex min-h-14 items-center justify-center rounded-xl border text-2xl transition ${
                      hit
                        ? 'border-sky-300 bg-sky-400/25 text-sky-100'
                        : 'border-white/10 bg-[#0A0E22] text-slate-200 hover:border-sky-300/50'
                    }`}
                  >
                    {cell.glyph}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {stage === 'logic' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="font-semibold uppercase tracking-widest text-orange-300">
                C · Logic Assessment
              </span>
              <span>
                Puzzle {logicIdx + 1} of {LOGIC_QUESTIONS.length}
              </span>
            </div>
            <h2 className="text-xl font-semibold text-white">
              {LOGIC_QUESTIONS[logicIdx].prompt}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {LOGIC_QUESTIONS[logicIdx].options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleLogicPick(opt)}
                  className="min-h-12 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-left text-sm font-medium text-slate-100 transition hover:border-orange-300/60 hover:bg-orange-400/10"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {stage === 'emotion' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="font-semibold uppercase tracking-widest text-cyan-300">
                D · Emotional Awareness Check-In (Optional)
              </span>
              <button
                type="button"
                onClick={() => {
                  setEmotionSelected(null);
                  setStage('mindfulness');
                }}
                className="rounded-full border border-white/20 px-3 py-1 text-xs text-slate-300 hover:bg-white/10"
              >
                Skip check-in →
              </button>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">
                How are you feeling right now?
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                Select what fits closest today, or skip if you prefer privacy.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {EMOTION_OPTIONS.map((emo) => {
                const selected = emotionSelected === emo;
                return (
                  <button
                    key={emo}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setEmotionSelected(emo)}
                    className={`min-h-10 rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                      selected
                        ? 'border-cyan-300 bg-cyan-400/20 text-cyan-100'
                        : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    {emo}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 rounded-2xl border border-white/10 bg-[#080B20]/70 p-4">
              <p className="text-xs font-semibold text-slate-200">
                How clearly can you name what you are feeling right now? (1 = blurry, 5 = crystal clear)
              </p>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={emotionalAwarenessRating === n}
                    onClick={() => setEmotionalAwarenessRating(n)}
                    className={`h-10 w-12 rounded-xl border text-sm font-bold transition ${
                      emotionalAwarenessRating === n
                        ? 'border-[#D8B978] bg-[#D8B978]/25 text-[#EFE4C8]'
                        : 'border-white/15 bg-white/5 text-slate-300'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setStage('mindfulness')}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D8B978] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A]"
              >
                Continue to Mindfulness Check-In →
              </button>
            </div>
          </div>
        )}

        {stage === 'mindfulness' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="font-semibold uppercase tracking-widest text-purple-300">
                E · Mindfulness Check-In (Optional)
              </span>
              <button
                type="button"
                onClick={() => finalizeReport({ skipMindfulness: true })}
                className="rounded-full border border-white/20 px-3 py-1 text-xs text-slate-300 hover:bg-white/10"
              >
                Skip & Generate Report →
              </button>
            </div>
            <h2 className="text-xl font-semibold text-white">
              Self-Reported Calmness &amp; Focus
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 rounded-2xl border border-white/10 bg-[#080B20]/70 p-4">
                <p className="text-xs font-semibold text-slate-200">
                  Perceived Calmness (1 = unsettled, 5 = deeply calm)
                </p>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={calmnessRating === n}
                      onClick={() => setCalmnessRating(n)}
                      className={`h-10 flex-1 rounded-xl border text-sm font-bold transition ${
                        calmnessRating === n
                          ? 'border-teal-300 bg-teal-400/20 text-teal-100'
                          : 'border-white/15 bg-white/5 text-slate-300'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 rounded-2xl border border-white/10 bg-[#080B20]/70 p-4">
                <p className="text-xs font-semibold text-slate-200">
                  Perceived Focus Readiness (1 = scattered, 5 = steady)
                </p>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={focusSelfRating === n}
                      onClick={() => setFocusSelfRating(n)}
                      className={`h-10 flex-1 rounded-xl border text-sm font-bold transition ${
                        focusSelfRating === n
                          ? 'border-purple-300 bg-purple-400/20 text-purple-100'
                          : 'border-white/15 bg-white/5 text-slate-300'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => finalizeReport({ skipMindfulness: false })}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#F3D792] via-[#D8B978] to-[#C29547] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#090B1A]"
            >
              Complete Baseline & View Report
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {stage === 'report' && report && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#D8B978]">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Baseline Report Saved · +{xpAwarded} XP
                </p>
                <h2 className="mt-1 text-2xl font-semibold text-white">
                  Your Initial YUKTI Snapshot
                </h2>
                <p className="text-xs text-slate-400">
                  Recorded on {new Date(report.completedAt).toLocaleString()}
                </p>
              </div>
              <span
                className="rounded-full px-3.5 py-1 text-xs font-bold text-[#090B1A]"
                style={{ backgroundColor: recommendedIslandMeta.accentHex }}
              >
                Suggested Start: {recommendedIslandMeta.name}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-2xl border border-emerald-400/30 bg-[#081520]/80 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <Brain className="h-3.5 w-3.5" aria-hidden="true" />
                  Memory Performance
                </p>
                <p className="mt-1 text-2xl font-bold text-white">
                  {report.memoryAccuracy}%
                </p>
                <p className="text-xs text-slate-300">
                  Max span recalled: {report.memoryMaxSpan || '—'} symbols
                </p>
              </div>

              <div className="rounded-2xl border border-sky-400/30 bg-[#081528]/80 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Focus Performance
                </p>
                <p className="mt-1 text-2xl font-bold text-white">
                  {report.focusAccuracy}%
                </p>
                <p className="text-xs text-slate-300">
                  Avg pace: {report.focusAvgResponseMs} ms · Misses:{' '}
                  {report.focusMisses}
                </p>
              </div>

              <div className="rounded-2xl border border-orange-400/30 bg-[#181020]/80 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-orange-300">
                  <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                  Logic Performance
                </p>
                <p className="mt-1 text-2xl font-bold text-white">
                  {report.logicAccuracy}%
                </p>
                <p className="text-xs text-slate-300">
                  Completed in {report.logicDurationSec}s
                </p>
              </div>

              <div className="rounded-2xl border border-cyan-400/30 bg-[#081726]/80 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                  <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
                  Emotional Awareness (Self-Report)
                </p>
                <p className="mt-1 text-lg font-bold text-white">
                  {report.emotionSkipped
                    ? 'Skipped'
                    : `${report.emotionSelected} · ${report.emotionalAwarenessRating}/5`}
                </p>
                <p className="text-xs text-slate-300">Personal feeling check-in</p>
              </div>

              <div className="rounded-2xl border border-purple-400/30 bg-[#140E2A]/80 p-4 sm:col-span-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-purple-300">
                  <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                  Calmness &amp; Focus Readiness (Self-Report)
                </p>
                <p className="mt-1 text-lg font-bold text-white">
                  {report.mindfulnessSkipped
                    ? 'Skipped'
                    : `Calmness ${report.calmnessRating}/5 · Focus ${report.focusSelfRating}/5`}
                </p>
                <p className="text-xs text-slate-300">
                  Recorded separately from measured game scores.
                </p>
              </div>
            </div>

            <p className="rounded-2xl border border-white/10 bg-[#080B20]/80 p-4 text-sm text-slate-200">
              {report.summaryNote}
            </p>

            <div className="flex flex-wrap gap-3">
              <FlowLink
                href="/world"
                flowLabel="Entering YUKTI World"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#F3D792] via-[#D8B978] to-[#C29547] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#090B1A] shadow-[0_0_24px_rgba(216,185,120,0.35)]"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                Enter YUKTI World
              </FlowLink>
              <FlowLink
                href={`/island/${recommendedIslandMeta.slug}`}
                flowLabel={`Entering ${recommendedIslandMeta.name}`}
                accentHex={recommendedIslandMeta.accentHex}
                className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-5 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                Visit {recommendedIslandMeta.name} First
              </FlowLink>
              <FlowLink
                href="/dashboard"
                flowLabel="Opening Your Journey"
                className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
              >
                View Dashboard
              </FlowLink>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
