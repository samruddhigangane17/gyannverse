'use client';

import { useEffect, useRef, useState } from 'react';
import { RotateCcw, RotateCw, Sparkles } from 'lucide-react';
import type { Difficulty, GameProps } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import { playTone } from '@/lib/audio/soundEffects';
import { getNowMs } from '@/lib/utils/timing';

interface ConstellationPuzzle {
  id: string;
  name: string;
  targetAngle: number;
  startAngle: number;
  stepDegrees: number;
  points: string;
  accentPoint: [number, number];
}

const PUZZLES_BY_DIFFICULTY: Record<Difficulty, ConstellationPuzzle[]> = {
  easy: [
    {
      id: 'lotus-arrow',
      name: 'Ascending Spear',
      targetAngle: 0,
      startAngle: 90,
      stepDegrees: 45,
      points: '50,12 78,74 50,60 22,74',
      accentPoint: [50, 12],
    },
    {
      id: 'star-crest',
      name: 'Celestial Kite',
      targetAngle: 45,
      startAngle: 180,
      stepDegrees: 45,
      points: '50,10 82,42 50,90 18,42',
      accentPoint: [50, 10],
    },
    {
      id: 'crescent-wing',
      name: 'Nebula Wing',
      targetAngle: 135,
      startAngle: 270,
      stepDegrees: 45,
      points: '50,14 86,62 50,48 14,62',
      accentPoint: [50, 14],
    },
  ],
  medium: [
    {
      id: 'tri-prism',
      name: 'Akash Prism',
      targetAngle: 90,
      startAngle: 225,
      stepDegrees: 45,
      points: '50,12 84,78 50,64 16,78',
      accentPoint: [50, 12],
    },
    {
      id: 'star-compass',
      name: 'Ether Compass',
      targetAngle: 315,
      startAngle: 90,
      stepDegrees: 45,
      points: '50,10 72,48 50,88 28,48',
      accentPoint: [50, 10],
    },
    {
      id: 'cosmic-spire',
      name: 'Astral Spire',
      targetAngle: 180,
      startAngle: 45,
      stepDegrees: 45,
      points: '50,10 80,68 62,84 38,84 20,68',
      accentPoint: [50, 10],
    },
    {
      id: 'vega-crown',
      name: 'Vega Crown',
      targetAngle: 225,
      startAngle: 0,
      stepDegrees: 45,
      points: '50,12 76,34 68,82 32,82 24,34',
      accentPoint: [50, 12],
    },
  ],
  hard: [
    {
      id: 'astral-trident',
      name: 'Astral Trident',
      targetAngle: 120,
      startAngle: 300,
      stepDegrees: 30,
      points: '50,10 78,42 64,84 36,84 22,42',
      accentPoint: [50, 10],
    },
    {
      id: 'surya-lance',
      name: 'Surya Lance',
      targetAngle: 240,
      startAngle: 30,
      stepDegrees: 30,
      points: '50,10 74,76 50,58 26,76',
      accentPoint: [50, 10],
    },
    {
      id: 'mandala-arc',
      name: 'Orbital Arc',
      targetAngle: 300,
      startAngle: 90,
      stepDegrees: 30,
      points: '50,12 84,54 56,88 44,88 16,54',
      accentPoint: [50, 12],
    },
    {
      id: 'zenith-star',
      name: 'Zenith Beacon',
      targetAngle: 150,
      startAngle: 0,
      stepDegrees: 30,
      points: '50,8 78,46 60,86 40,86 22,46',
      accentPoint: [50, 8],
    },
  ],
};

function normalizeAngle(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function ConstellationSvg({
  puzzle,
  angle,
  aligned,
}: {
  puzzle: ConstellationPuzzle;
  angle: number;
  aligned?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      className="h-36 w-36 transition-transform duration-300"
      style={{ transform: `rotate(${angle}deg)` }}
      aria-hidden="true"
    >
      <circle
        cx="50"
        cy="50"
        r="44"
        fill="none"
        stroke={aligned ? '#D8B978' : 'rgba(192,132,252,0.35)'}
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      <polygon
        points={puzzle.points}
        fill={aligned ? 'rgba(216,185,120,0.25)' : 'rgba(192,132,252,0.22)'}
        stroke={aligned ? '#D8B978' : '#C084FC'}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle
        cx={puzzle.accentPoint[0]}
        cy={puzzle.accentPoint[1]}
        r="5.5"
        fill="#D8B978"
      />
    </svg>
  );
}

export default function CosmicShapesGame({
  difficulty,
  onComplete,
  onExit,
}: GameProps) {
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const [puzzles] = useState(() => {
    const list = [...PUZZLES_BY_DIFFICULTY[difficulty]];
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  });

  const [index, setIndex] = useState(0);
  const [angle, setAngle] = useState(puzzles[0].startAngle);
  const [exactHits, setExactHits] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(1);
  const roundShownAtRef = useRef<number>(0);
  const responseTimesRef = useRef<number[]>([]);
  const [message, setMessage] = useState(
    'Rotate your celestial prism until its golden apex matches the target.'
  );

  useEffect(() => {
    roundShownAtRef.current = getNowMs();
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const puzzle = puzzles[index];
  const isAligned = normalizeAngle(angle) === normalizeAngle(puzzle.targetAngle);

  function rotateBy(delta: number) {
    const next = normalizeAngle(angle + delta);
    setAngle(next);
    playTone(
      next === puzzle.targetAngle ? 783.99 : 440,
      0.16,
      0.04,
      'triangle',
      soundEnabled
    );
  }

  function handleConfirmAlignment() {
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (!isAligned) {
      setMessage(
        `Currently at ${angle}° — align the golden apex with the target (${puzzle.targetAngle}°).`
      );
      playTone(230, 0.16, 0.03, 'sine', soundEnabled);
      return;
    }

    const now = getNowMs();
    responseTimesRef.current.push(Math.max(200, now - (roundShownAtRef.current || now)));
    roundShownAtRef.current = now;

    const nextHits = exactHits + 1;
    setExactHits(nextHits);
    playTone(880, 0.25, 0.06, 'triangle', soundEnabled);

    if (index + 1 < puzzles.length) {
      const nextPuzzle = puzzles[index + 1];
      setIndex(index + 1);
      setAngle(nextPuzzle.startAngle);
      setMessage(`${puzzle.name} aligned! Next constellation ready.`);
    } else {
      const accuracy = Math.round((nextHits / Math.max(1, nextAttempts)) * 100);
      const avgResponseTimeMs =
        responseTimesRef.current.length > 0
          ? Math.round(
              responseTimesRef.current.reduce((a, b) => a + b, 0) /
                responseTimesRef.current.length
            )
          : undefined;
      onComplete({
        score: nextHits * 30,
        accuracy,
        durationSeconds: Math.max(1, elapsedSeconds),
        correctAnswers: nextHits,
        totalQuestions: puzzles.length,
        attempts: nextAttempts,
        avgResponseTimeMs,
        completionStatus: 'completed',
      });
    }
  }

  return (
    <section
      aria-labelledby="cosmic-shapes-heading"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          rotateBy(-puzzle.stepDegrees);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          rotateBy(puzzle.stepDegrees);
        } else if (e.key === 'Enter' && e.target === e.currentTarget) {
          e.preventDefault();
          handleConfirmAlignment();
        }
      }}
      className="space-y-6 rounded-2xl border border-purple-400/30 bg-[#1B173A]/90 p-6 shadow-xl backdrop-blur focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978]/65 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-purple-300">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-widest">
            Akash · Cosmic Shapes ({difficulty})
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-300">
          <span>
            Constellation {index + 1} / {puzzles.length}
          </span>
          <button
            type="button"
            onClick={onExit}
            className="min-h-9 rounded-lg border border-white/20 px-3 py-1 text-xs font-medium text-slate-200 hover:bg-white/10"
          >
            Exit
          </button>
        </div>
      </div>

      <div>
        <h2 id="cosmic-shapes-heading" className="text-xl font-semibold text-white">
          {puzzle.name}
        </h2>
        <p aria-live="polite" className="mt-1 text-sm text-slate-300">
          {message}
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-[#111126]/70 p-6">
          <span className="text-xs uppercase tracking-widest text-slate-400">
            Target Orientation
          </span>
          <ConstellationSvg puzzle={puzzle} angle={puzzle.targetAngle} aligned />
          <span className="text-xs text-[#D8B978]">
            Target: {puzzle.targetAngle}°
          </span>
        </div>

        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-purple-400/30 bg-[#111126]/70 p-6">
          <span className="text-xs uppercase tracking-widest text-purple-300">
            Your Constellation
          </span>
          <ConstellationSvg puzzle={puzzle} angle={angle} aligned={isAligned} />
          <span className="text-xs text-slate-300">
            Current: {angle}° {isAligned ? '· Aligned!' : ''}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => rotateBy(-puzzle.stepDegrees)}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Rotate -{puzzle.stepDegrees}°
        </button>
        <button
          type="button"
          onClick={() => rotateBy(puzzle.stepDegrees)}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
        >
          <RotateCw className="h-4 w-4" aria-hidden="true" />
          Rotate +{puzzle.stepDegrees}°
        </button>
        <button
          type="button"
          onClick={handleConfirmAlignment}
          className="inline-flex min-h-11 items-center rounded-xl bg-[#D8B978] px-6 py-2 text-sm font-semibold text-[#111126] transition hover:bg-[#EFE4C8]"
        >
          Align Star
        </button>
      </div>
      <p className="text-center text-[11px] text-slate-400">
        Keyboard: ← / → Rotate · Enter Align
      </p>
    </section>
  );
}
