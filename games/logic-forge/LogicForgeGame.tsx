'use client';
import { useState } from 'react';
import type { GameProps } from '@/types';
import { card, primary, secondary } from '@/components/games/styles';
import { PUZZLES } from './puzzles';

export default function LogicForgeGame({ difficulty, onComplete, onExit }: GameProps) {
  const puzzles = PUZZLES[difficulty];
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [startedAt] = useState(() => Date.now());
  const puzzle = puzzles[index];
  const last = index === puzzles.length - 1;

  const choose = (option: string) => {
    if (picked !== null) return;
    setPicked(option);
    if (option === puzzle.answer) setCorrect((n) => n + 1);
  };

  const next = () => {
    if (!last) {
      setIndex(index + 1);
      setPicked(null);
      return;
    }
    onComplete({
      score: correct,
      accuracy: Math.round((correct / puzzles.length) * 100),
      durationSeconds: Math.round((Date.now() - startedAt) / 1000),
    });
  };

  return (
    <section className={card}>
      <p className="text-sm text-slate-400">Puzzle {index + 1} of {puzzles.length}</p>
      <h2 className="text-xl text-white">{puzzle.question}</h2>
      <div className="flex flex-col gap-2">
        {puzzle.options.map((option) => (
          <button key={option} type="button" aria-disabled={picked !== null} className={secondary} onClick={() => choose(option)}>
            {option}
            {picked !== null && option === puzzle.answer && ' ✓'}
            {picked === option && option !== puzzle.answer && ' (your pick)'}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="text-slate-300">
        {picked !== null && `${picked === puzzle.answer ? 'Correct.' : 'Not quite.'} ${puzzle.explain}`}
      </p>
      <div className="flex flex-wrap gap-2">
        {picked !== null && (
          <button type="button" className={primary} onClick={next}>{last ? 'See results' : 'Next puzzle'}</button>
        )}
        <button type="button" className={secondary} onClick={onExit}>Exit</button>
      </div>
    </section>
  );
}
