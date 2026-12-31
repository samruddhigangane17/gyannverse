'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Compass,
  Flame,
  HelpCircle,
  RotateCcw,
  Scale,
  Sparkles,
} from 'lucide-react';
import { PreGameQuickGuide } from '@/components/games/PreGameQuickGuide';
import { playCrystalChime, playTone } from '@/lib/audio/soundEffects';
import { useAppStore } from '@/store/useAppStore';

interface DecisionOption {
  id: string;
  label: string;
  shortTermImpact: string;
  longTermConsequence: string;
  tradeoffNote: string;
  clarityScore: number;
}

interface DilemmaScenario {
  id: string;
  title: string;
  situation: string;
  options: DecisionOption[];
}

const SCENARIOS: DilemmaScenario[] = [
  {
    id: 'group-bottleneck',
    title: 'Case 1 · Unbalanced Team Contribution',
    situation:
      'Your presentation is in 48 hours. One teammate still has not uploaded their section while two others are starting to panic.',
    options: [
      {
        id: 'clear-scope',
        label: 'Hold a 10-minute sync, trim non-essential slides, and agree on one concrete handoff tonight.',
        shortTermImpact: 'Requires an honest conversation right now.',
        longTermConsequence: 'Protects team trust and ensures a complete deck on time.',
        tradeoffNote: 'Balances accountability with realistic scope.',
        clarityScore: 100,
      },
      {
        id: 'silent-takeover',
        label: 'Say nothing, quietly stay up all night doing everyone’s slides yourself.',
        shortTermImpact: 'Avoids awkward conversation today.',
        longTermConsequence: 'Leads to fatigue and silent resentment tomorrow.',
        tradeoffNote: 'Solves the deck briefly at high personal cost.',
        clarityScore: 65,
      },
      {
        id: 'blame-thread',
        label: 'Send an angry message to the group chat blaming the missing teammate.',
        shortTermImpact: 'Vents immediate frustration.',
        longTermConsequence: 'Stalls cooperation and wastes precious hours on conflict.',
        tradeoffNote: 'High heat, low forward progress.',
        clarityScore: 35,
      },
    ],
  },
  {
    id: 'exam-vs-rest',
    title: 'Case 2 · Late-Night Study Crunch',
    situation:
      'It is 11:45 PM before an analytical test at 8:30 AM. You already reviewed main concepts twice, yet worry makes you want to re-read notes until 3 AM.',
    options: [
      {
        id: 'two-check-sleep',
        label: 'Write a 5-minute summary of 3 core formulas for tomorrow morning, shut screens, and sleep.',
        shortTermImpact: 'Feels vulnerable stopping early while nerves want more.',
        longTermConsequence: 'Arriving rested keeps attention sharper on tricky multi-step problems.',
        tradeoffNote: 'Protects morning recall and calmness.',
        clarityScore: 100,
      },
      {
        id: 'cram-late',
        label: 'Drink extra coffee and skim passive slides until 2:30 AM.',
        shortTermImpact: 'Creates temporary feeling of doing something.',
        longTermConsequence: 'Sleep debt blurs careful reading and increases careless slips.',
        tradeoffNote: 'Low return per hour after fatigue sets in.',
        clarityScore: 55,
      },
    ],
  },
  {
    id: 'shortcut-temptation',
    title: 'Case 3 · Tight Deadline & Unverified Citation',
    situation:
      'You are finishing a report 30 minutes before submission and cannot locate the original dataset source for one impressive-looking statistic.',
    options: [
      {
        id: 'drop-verify',
        label: 'Remove the unverified stat or replace it cleanly with verified project data.',
        shortTermImpact: 'Takes 5 extra minutes and makes the claim slightly more modest.',
        longTermConsequence: 'Preserves full credibility and zero audit regret during review.',
        tradeoffNote: 'Integrity and robustness over flash.',
        clarityScore: 100,
      },
      {
        id: 'guess-source',
        label: 'Keep the number in with a vague reference hoping nobody checks.',
        shortTermImpact: 'Saves a few minutes right now.',
        longTermConsequence: 'Weakens trust across the entire report if questioned.',
        tradeoffNote: 'Small speed gain, big credibility downside.',
        clarityScore: 30,
      },
    ],
  },
];

export default function DecisionLab() {
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const recordPracticeCompletion = useAppStore((s) => s.recordPracticeCompletion);
  const difficulty = useAppStore((s) => s.settings.difficulty);

  const [step, setStep] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reasoningNote, setReasoningNote] = useState('');
  const [history, setHistory] = useState<
    { title: string; chosen: string; consequence: string; score: number; note: string }[]
  >([]);
  const [startedAt] = useState(() => Date.now());
  const [done, setDone] = useState(false);
  const [showGuide, setShowGuide] = useState(true);

  const scenario = SCENARIOS[step];
  const chosenOpt = scenario?.options.find((o) => o.id === selectedId) ?? null;

  function confirmDecision() {
    if (!chosenOpt) return;
    playTone(chosenOpt.clarityScore >= 85 ? 659.25 : 440, 0.22, 0.045, 'triangle', soundEnabled);
    const nextHistory = [
      ...history,
      {
        title: scenario.title,
        chosen: chosenOpt.label,
        consequence: chosenOpt.longTermConsequence,
        score: chosenOpt.clarityScore,
        note: reasoningNote.trim(),
      },
    ];
    setHistory(nextHistory);

    if (step + 1 < SCENARIOS.length) {
      setStep((s) => s + 1);
      setSelectedId(null);
      setReasoningNote('');
    } else {
      const avg = Math.round(
        nextHistory.reduce((acc, item) => acc + item.score, 0) / nextHistory.length
      );
      recordPracticeCompletion(
        'decision-lab',
        'agni',
        'Decision Lab',
        {
          score: avg,
          accuracy: avg,
          durationSeconds: Math.max(10, Math.round((Date.now() - startedAt) / 1000)),
          correctAnswers: nextHistory.filter((h) => h.score >= 70).length,
          totalQuestions: nextHistory.length,
          attempts: nextHistory.length,
        },
        difficulty
      );
      playCrystalChime(soundEnabled);
      setDone(true);
    }
  }

  function resetLab() {
    setStep(0);
    setSelectedId(null);
    setReasoningNote('');
    setHistory([]);
    setDone(false);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <section className="rounded-3xl border border-orange-400/30 bg-[#140B1A]/90 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-orange-300">
              <Flame className="h-4 w-4" aria-hidden="true" />
              Agni Realm · Decision Lab
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-white sm:text-3xl">
              Compare Choices &amp; Consequences
            </h1>
          </div>
          {!done ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowGuide((v) => !v)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#D8B978]/40 bg-[#D8B978]/10 px-3 py-1 text-xs font-medium text-[#EFE4C8] hover:bg-[#D8B978]/20"
              >
                <HelpCircle className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
                {showGuide ? 'Hide Guide' : '30s Guide'}
              </button>
              <span className="rounded-full border border-orange-300/30 bg-orange-400/10 px-3 py-1 text-xs font-semibold text-orange-200">
                Case {step + 1} / {SCENARIOS.length}
              </span>
            </div>
          ) : null}
        </div>

        {showGuide && !done ? (
          <div className="mt-6">
            <PreGameQuickGuide
              gameId="decision-lab"
              title="Decision Lab"
              startLabel="Open Case 1"
              onStart={() => setShowGuide(false)}
            />
          </div>
        ) : done ? (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl border border-orange-300/35 bg-orange-500/10 p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-[#EFE4C8]">
                <Sparkles className="h-4 w-4 text-orange-300" aria-hidden="true" />
                Decision Lab Complete · +20 XP Logged
              </p>
              <p className="mt-1 text-xs text-slate-300">
                Review how your choices balanced immediate comfort against long-term outcomes.
              </p>
            </div>

            <div className="space-y-3">
              {history.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-[#0A0816]/80 p-4 text-xs"
                >
                  <p className="font-semibold text-orange-200">{item.title}</p>
                  <p className="mt-1 text-white">{item.chosen}</p>
                  <p className="mt-1 text-slate-300">
                    Outcome: {item.consequence}
                  </p>
                  {item.note ? (
                    <p className="mt-1 italic text-[#D8B978]">
                      Your reasoning: {item.note}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={resetLab}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D8B978] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Explore Again
              </button>
              <Link
                href="/island/agni"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-5 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                <Compass className="h-4 w-4 text-orange-300" aria-hidden="true" />
                Back to Agni
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            <p className="rounded-2xl border border-white/10 bg-[#090714]/80 p-4 text-sm leading-relaxed text-slate-100 sm:text-base">
              {scenario.situation}
            </p>

            <div className="grid gap-3">
              {scenario.options.map((opt) => {
                const selected = selectedId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setSelectedId(opt.id);
                      playTone(480, 0.12, 0.03, 'sine', soundEnabled);
                    }}
                    className={`rounded-2xl border p-4 text-left transition ${
                      selected
                        ? 'border-orange-300 bg-orange-400/15 shadow-[0_0_20px_rgba(251,146,60,0.18)]'
                        : 'border-white/10 bg-[#0B091A]/75 hover:border-white/25'
                    }`}
                  >
                    <p className="text-sm font-semibold text-white">{opt.label}</p>
                    <div className="mt-2 grid gap-2 text-xs text-slate-300 sm:grid-cols-2">
                      <span className="rounded-lg bg-black/30 px-2.5 py-1.5">
                        <strong className="text-amber-200">Short-term:</strong>{' '}
                        {opt.shortTermImpact}
                      </span>
                      <span className="rounded-lg bg-black/30 px-2.5 py-1.5">
                        <strong className="text-emerald-200">Consequence:</strong>{' '}
                        {opt.longTermConsequence}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {chosenOpt ? (
              <div className="space-y-3 rounded-2xl border border-orange-300/30 bg-[#1B1020]/80 p-4">
                <p className="flex items-center gap-2 text-xs font-semibold text-orange-200">
                  <Scale className="h-4 w-4" aria-hidden="true" />
                  Trade-off Check: {chosenOpt.tradeoffNote}
                </p>
                <label className="block text-xs text-slate-300">
                  Why did you choose this path? (Optional brief reflection)
                  <input
                    type="text"
                    value={reasoningNote}
                    onChange={(e) => setReasoningNote(e.target.value)}
                    placeholder="e.g. Keeps energy for tomorrow while staying honest"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#080714] px-3 py-2 text-xs text-white"
                  />
                </label>
                <button
                  type="button"
                  onClick={confirmDecision}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A]"
                >
                  {step + 1 < SCENARIOS.length ? 'Next Dilemma' : 'Finish Decision Lab'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}
