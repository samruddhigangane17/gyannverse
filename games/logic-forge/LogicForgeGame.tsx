'use client';

import { useEffect, useRef, useState } from 'react';
import { playTone } from '@/lib/audio/soundEffects';
import { getNowMs } from '@/lib/utils/timing';
import { useAppStore } from '@/store/useAppStore';
import type { GameProps } from '@/types';
import { card, primary, secondary } from '@/components/games/styles';
import { PUZZLES } from './puzzles';

export default function LogicForgeGame({
  difficulty,
  onComplete,
  onExit,
}: GameProps) {
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const [puzzles] = useState(() => {
    const list = [...PUZZLES[difficulty]];
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  });

  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [startedAt] = useState(() => getNowMs());
  const puzzleShownAtRef = useRef<number>(0);
  const responseTimesRef = useRef<number[]>([]);

  useEffect(() => {
    puzzleShownAtRef.current = getNowMs();
  }, []);

  const puzzle = puzzles[index];
  const last = index === puzzles.length - 1;

  const choose = (option: string) => {
    if (picked !== null) return;
    const now = getNowMs();
    responseTimesRef.current.push(
      Math.max(150, now - (puzzleShownAtRef.current || now))
    );
    setAttempts((a) => a + 1);
    setPicked(option);
    if (option === puzzle.answer) {
      setCorrect((n) => n + 1);
      playTone(587.33, 0.24, 0.045, 'triangle', soundEnabled);
    } else {
      playTone(261.63, 0.18, 0.03, 'sine', soundEnabled);
    }
  };

  const next = () => {
    if (!last) {
      setIndex(index + 1);
      setPicked(null);
      puzzleShownAtRef.current = getNowMs();
      return;
    }
    const avgResponseTimeMs =
      responseTimesRef.current.length > 0
        ? Math.round(
            responseTimesRef.current.reduce((sum, ms) => sum + ms, 0) /
              responseTimesRef.current.length
          )
        : undefined;
    onComplete({
      score: correct * 20,
      accuracy: Math.round((correct / puzzles.length) * 100),
      durationSeconds: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
      correctAnswers: correct,
      totalQuestions: puzzles.length,
      attempts,
      avgResponseTimeMs,
      completionStatus: 'completed',
    });
  };

  return (
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-400">
        <span>
          Puzzle {index + 1} of {puzzles.length} ({difficulty})
        </span>
        <span>
          Solved cleanly: {correct}/{attempts}
        </span>
      </div>
      <h2 className="text-xl text-white">{puzzle.question}</h2>
      <div className="flex flex-col gap-2">
        {puzzle.options.map((option) => {
          const isCorrectOption = picked !== null && option === puzzle.answer;
          const isWrongPick = picked === option && option !== puzzle.answer;
          return (
            <button
              key={option}
              type="button"
              aria-disabled={picked !== null}
              className={`${secondary} flex items-center justify-between text-left transition-all duration-200 ${
                isCorrectOption
                  ? 'border-emerald-400/75 bg-emerald-950/50 text-emerald-100 shadow-[0_0_18px_rgba(52,211,153,0.2)] scale-[1.01]'
                  : isWrongPick
                  ? 'border-rose-400/60 bg-rose-950/40 text-rose-100'
                  : ''
              }`}
              onClick={() => choose(option)}
            >
              <span>{option}</span>
              {isCorrectOption ? (
                <span className="font-bold text-emerald-300">✓</span>
              ) : null}
              {isWrongPick ? (
                <span className="text-xs text-rose-300">(your pick)</span>
              ) : null}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="text-slate-300">
        {picked !== null &&
          `${picked === puzzle.answer ? 'Correct.' : 'Not quite.'} ${puzzle.explain}`}
      </p>
      <div className="flex flex-wrap gap-2">
        {picked !== null && (
          <button type="button" className={primary} onClick={next}>
            {last ? 'See results' : 'Next puzzle'}
          </button>
        )}
        <button type="button" className={secondary} onClick={onExit}>
          Exit
        </button>
      </div>
    </section>
  );
}
