'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Droplets, RotateCcw, Sparkles } from 'lucide-react';
import { playTone } from '@/lib/audio/soundEffects';
import type { GameProps } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import {
  buildEmotionMatchResult,
  evaluateChoice,
  selectScenariosForDifficulty,
} from './engine';

export function EmotionMatchGame({
  difficulty,
  onComplete,
  onExit,
}: GameProps) {
  const reducedMotionSetting = useAppStore(
    (state) => state.settings.reducedMotion
  );
  const soundEnabled = useAppStore((state) => state.settings.soundEnabled);
  const scenarios = useMemo(
    () => selectScenariosForDifficulty(difficulty),
    [difficulty]
  );

  const [roundIndex, setRoundIndex] = useState(0);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [bestFitCount, setBestFitCount] = useState(0);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const startedAtRef = useRef<number>(0);
  const promptHeadingId = useId();

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, [difficulty]);

  const currentScenario = scenarios[roundIndex];
  const hasSubmittedRound = selectedChoiceId !== null;
  const currentEvaluation =
    hasSubmittedRound && currentScenario
      ? evaluateChoice(currentScenario, selectedChoiceId)
      : null;

  function handleSelectChoice(choiceId: string) {
    if (!currentScenario || selectedChoiceId !== null) {
      return;
    }
    const evaluation = evaluateChoice(currentScenario, choiceId);
    setSelectedChoiceId(choiceId);
    setScore((prev) => prev + evaluation.pointsEarned);
    if (evaluation.isBestFit) {
      setBestFitCount((prev) => prev + 1);
      playTone(659.25, 0.24, 0.045, 'triangle', soundEnabled);
    } else {
      playTone(392, 0.18, 0.03, 'sine', soundEnabled);
    }
  }

  function handleNextRound() {
    if (roundIndex + 1 < scenarios.length) {
      setRoundIndex((prev) => prev + 1);
      setSelectedChoiceId(null);
      return;
    }

    setIsFinished(true);
    const result = buildEmotionMatchResult({
      bestFitCount,
      totalRounds: scenarios.length,
      score,
      startedAtMs: startedAtRef.current || Date.now(),
    });
    onComplete(result);
  }

  function handleReplay() {
    startedAtRef.current = Date.now();
    setRoundIndex(0);
    setSelectedChoiceId(null);
    setBestFitCount(0);
    setScore(0);
    setIsFinished(false);
  }

  if (!currentScenario) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#211C3B] p-6 text-slate-200">
        <p>No scenarios available right now.</p>
        <button
          type="button"
          onClick={onExit}
          className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-white/20 px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
        >
          Exit activity
        </button>
      </div>
    );
  }

  if (isFinished) {
    const accuracy = Math.round((bestFitCount / scenarios.length) * 100);
    return (
      <section
        aria-labelledby="emotion-match-summary-heading"
        className="space-y-6 rounded-2xl border border-sky-400/30 bg-[#211C3B] p-6 sm:p-8"
      >
        <div className="flex items-center gap-3 text-sky-300">
          <Sparkles className="h-6 w-6" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-widest">
            Jal Reflection Complete
          </span>
        </div>
        <h2
          id="emotion-match-summary-heading"
          className="text-2xl font-semibold text-white"
        >
          Emotion Match Summary
        </h2>
        <p className="text-sm text-slate-300">
          You reflected through {scenarios.length} moments at your own pace.
        </p>

        <dl className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#111126]/70 p-4">
            <dt className="text-xs uppercase tracking-wider text-slate-400">
              Reflection Points
            </dt>
            <dd className="mt-1 text-2xl font-semibold text-[#D8B978]">
              {score}
            </dd>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111126]/70 p-4">
            <dt className="text-xs uppercase tracking-wider text-slate-400">
              Closest Matches
            </dt>
            <dd className="mt-1 text-2xl font-semibold text-white">
              {bestFitCount} / {scenarios.length}
            </dd>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111126]/70 p-4">
            <dt className="text-xs uppercase tracking-wider text-slate-400">
              Match Accuracy
            </dt>
            <dd className="mt-1 text-2xl font-semibold text-sky-300">
              {accuracy}%
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#D8B978] px-5 py-2.5 text-sm font-semibold text-[#111126] hover:bg-[#EFE4C8]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Play Again
          </button>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex min-h-11 items-center rounded-lg border border-white/20 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
          >
            Return to Jal Island
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby={promptHeadingId}
      className="space-y-6 rounded-2xl border border-sky-400/25 bg-[#211C3B] p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sky-300">
          <Droplets className="h-5 w-5" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-widest">
            Jal · Emotion Match ({difficulty})
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-300">
          <span>
            Moment {roundIndex + 1} of {scenarios.length}
          </span>
          <span className="font-semibold text-[#D8B978]">Score: {score}</span>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex min-h-9 items-center rounded-md border border-white/20 px-3 py-1 text-xs font-medium text-slate-200 hover:bg-white/10"
          >
            Exit
          </button>
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-white/10 bg-[#111126]/60 p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-sky-300">
          {currentScenario.title}
        </p>
        <h2
          id={promptHeadingId}
          className="text-lg font-medium leading-relaxed text-white sm:text-xl"
        >
          {currentScenario.prompt}
        </h2>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium text-slate-200">
          Which emotional awareness response fits this moment best?
        </legend>

        <div className="grid gap-3 sm:grid-cols-2">
          {currentScenario.choices.map((choice) => {
            const isSelected = selectedChoiceId === choice.id;
            const isBestChoice = currentScenario.bestChoiceId === choice.id;

            let cardStyle =
              'border-white/15 bg-[#111126]/70 text-slate-100 hover:border-sky-300/60 hover:bg-[#111126]';
            if (hasSubmittedRound) {
              if (isBestChoice) {
                cardStyle =
                  'border-emerald-400/70 bg-emerald-950/50 text-emerald-100';
              } else if (isSelected) {
                cardStyle =
                  'border-amber-400/70 bg-amber-950/40 text-amber-100';
              } else {
                cardStyle =
                  'border-white/10 bg-[#111126]/40 text-slate-400';
              }
            }

            return (
              <button
                key={choice.id}
                type="button"
                aria-pressed={isSelected}
                aria-disabled={hasSubmittedRound}
                onClick={() => handleSelectChoice(choice.id)}
                className={`flex min-h-14 flex-col items-start justify-center rounded-xl border px-4 py-3 text-left ${
                  reducedMotionSetting ? '' : 'transition-colors'
                } ${cardStyle}`}
              >
                <span className="text-sm font-semibold">{choice.label}</span>
                <span className="mt-0.5 text-xs opacity-80">
                  {choice.toneTag}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div aria-live="polite" className="min-h-14">
        {hasSubmittedRound && currentEvaluation ? (
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-sky-400/30 bg-[#111126]/80 p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <CheckCircle2
                className={`mt-0.5 h-5 w-5 shrink-0 ${
                  currentEvaluation.isBestFit
                    ? 'text-emerald-400'
                    : 'text-amber-300'
                }`}
                aria-hidden="true"
              />
              <div className="space-y-1 text-sm">
                <p className="font-semibold text-white">
                  {currentEvaluation.isBestFit
                    ? 'Thoughtful match!'
                    : 'Good reflection — here is another perspective:'}
                </p>
                <p className="text-slate-300">
                  {currentScenario.reflectionNote}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNextRound}
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-[#D8B978] px-5 py-2.5 text-sm font-semibold text-[#111126] hover:bg-[#EFE4C8]"
            >
              {roundIndex + 1 < scenarios.length
                ? 'Next Moment →'
                : 'Finish Reflection'}
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
