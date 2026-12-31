'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Wind } from 'lucide-react';
import type { Difficulty, GameProps } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import { playTone } from '@/lib/audio/soundEffects';
import { getNowMs } from '@/lib/utils/timing';

interface GlyphDef {
  symbol: string;
  name: string;
}

const GLYPHS: GlyphDef[] = [
  { symbol: '✦', name: 'Four-point star' },
  { symbol: '✧', name: 'Hollow star' },
  { symbol: '◈', name: 'Diamond prism' },
  { symbol: '❋', name: 'Sky blossom' },
  { symbol: '❂', name: 'Sun crest' },
  { symbol: '❖', name: 'Wind compass' },
  { symbol: '✺', name: 'Radiant burst' },
  { symbol: '❈', name: 'Feather spark' },
];

const CONFIG: Record<
  Difficulty,
  { gridSize: number; targetsPerRound: number; rounds: number }
> = {
  easy: { gridSize: 12, targetsPerRound: 3, rounds: 3 },
  medium: { gridSize: 16, targetsPerRound: 4, rounds: 4 },
  hard: { gridSize: 20, targetsPerRound: 5, rounds: 4 },
};

interface RoundBoard {
  target: GlyphDef;
  cells: { id: number; glyph: GlyphDef; isTarget: boolean }[];
}

function buildRoundBoard(
  roundSeed: number,
  gridSize: number,
  targetsPerRound: number
): RoundBoard {
  const target = GLYPHS[roundSeed % GLYPHS.length];
  const distractors = GLYPHS.filter((g) => g.symbol !== target.symbol);

  const items: { glyph: GlyphDef; isTarget: boolean }[] = [];
  for (let i = 0; i < targetsPerRound; i++) {
    items.push({ glyph: target, isTarget: true });
  }
  for (let i = targetsPerRound; i < gridSize; i++) {
    const pick = distractors[(i * 3 + roundSeed) % distractors.length];
    items.push({ glyph: pick, isTarget: false });
  }

  // Deterministic Fisher-Yates shuffle seeded by roundSeed so SSR/React purity stays clean
  let s = (roundSeed + 1) * 9301 + 49297;
  for (let i = items.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }

  return {
    target,
    cells: items.map((item, id) => ({ id, ...item })),
  };
}

export default function FocusFinderGame({
  difficulty,
  onComplete,
  onExit,
}: GameProps) {
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const { gridSize, targetsPerRound, rounds } = CONFIG[difficulty];

  const [sessionSeed] = useState(() => Math.floor(Math.random() * 997));
  const [roundIndex, setRoundIndex] = useState(0);
  const [foundIds, setFoundIds] = useState<number[]>([]);
  const [missCount, setMissCount] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(1);
  const [feedback, setFeedback] = useState(
    'Locate every matching sky sigil at a steady pace.'
  );
  const elapsedRef = useRef(1);
  const lastClickAtRef = useRef<number>(0);
  const responseTimesRef = useRef<number[]>([]);
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function handleGridKeyDown(
    e: KeyboardEvent<HTMLButtonElement>,
    idx: number,
    total: number
  ) {
    const cols =
      typeof window !== 'undefined' && window.innerWidth >= 640 && total === 20
        ? 5
        : 4;
    let next = idx;
    if (e.key === 'ArrowRight') next = (idx + 1) % total;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + total) % total;
    else if (e.key === 'ArrowDown') next = Math.min(total - 1, idx + cols);
    else if (e.key === 'ArrowUp') next = Math.max(0, idx - cols);
    else return;
    e.preventDefault();
    cellRefs.current[next]?.focus();
  }

  useEffect(() => {
    const id = window.setInterval(() => {
      elapsedRef.current += 1;
      setElapsedSeconds(elapsedRef.current);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const board = useMemo(
    () =>
      buildRoundBoard(
        roundIndex + difficulty.length * 7 + sessionSeed,
        gridSize,
        targetsPerRound
      ),
    [roundIndex, difficulty, gridSize, targetsPerRound, sessionSeed]
  );

  function handleCellClick(cell: { id: number; glyph: GlyphDef; isTarget: boolean }) {
    if (foundIds.includes(cell.id)) return;
    const now = getNowMs();
    responseTimesRef.current.push(Math.max(120, now - (lastClickAtRef.current || now)));
    lastClickAtRef.current = now;

    if (!cell.isTarget) {
      setMissCount((m) => m + 1);
      setFeedback(`That was ${cell.glyph.name}. Keep eyes on ${board.target.name}.`);
      playTone(220, 0.14, 0.03, 'sine', soundEnabled);
      return;
    }

    const nextFound = [...foundIds, cell.id];
    setFoundIds(nextFound);
    playTone(587.33 + nextFound.length * 55, 0.2, 0.05, 'triangle', soundEnabled);

    if (nextFound.length >= targetsPerRound) {
      if (roundIndex + 1 < rounds) {
        setFeedback('Clear focus! Shifting to the next sky current…');
        setRoundIndex((r) => r + 1);
        setFoundIds([]);
      } else {
        const totalTargets = rounds * targetsPerRound;
        const totalAttempts = totalTargets + missCount;
        const accuracy = Math.round((totalTargets / Math.max(1, totalAttempts)) * 100);
        const avgResponseTimeMs =
          responseTimesRef.current.length > 0
            ? Math.round(
                responseTimesRef.current.reduce((a, b) => a + b, 0) /
                  responseTimesRef.current.length
              )
            : undefined;
        onComplete({
          score: Math.max(0, totalTargets * 25 - missCount * 5),
          accuracy,
          durationSeconds: Math.max(1, elapsedSeconds),
          correctAnswers: totalTargets,
          totalQuestions: totalAttempts,
          attempts: totalAttempts,
          avgResponseTimeMs,
          completionStatus: 'completed',
        });
      }
    } else {
      setFeedback(
        `Found ${nextFound.length} of ${targetsPerRound} ${board.target.name} sigils.`
      );
    }
  }

  return (
    <section
      aria-labelledby="focus-finder-heading"
      className="space-y-6 rounded-2xl border border-sky-300/25 bg-[#1B1938]/90 p-6 shadow-xl backdrop-blur sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sky-300">
          <Wind className="h-5 w-5" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-widest">
            Vayu · Focus Finder ({difficulty})
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-300">
          <span>
            Current {roundIndex + 1} / {rounds}
          </span>
          <span>
            Found {foundIds.length} / {targetsPerRound}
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

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-sky-300/20 bg-[#111126]/70 p-4">
        <div>
          <h2 id="focus-finder-heading" className="text-lg font-semibold text-white">
            Find all <span className="text-sky-300">{board.target.name}</span> sigils
          </h2>
          <p aria-live="polite" className="mt-1 text-sm text-slate-300">
            {feedback}
          </p>
        </div>
        <div
          aria-hidden="true"
          className="flex h-14 w-14 items-center justify-center rounded-xl border border-sky-300/40 bg-sky-400/10 text-3xl text-sky-200 shadow-[0_0_24px_rgba(125,211,252,0.25)]"
        >
          {board.target.symbol}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
        {board.cells.map((cell, idx) => {
          const isFound = foundIds.includes(cell.id);
          return (
            <button
              key={cell.id}
              ref={(el) => {
                cellRefs.current[idx] = el;
              }}
              type="button"
              aria-pressed={isFound}
              aria-label={`${cell.glyph.name}${isFound ? ' (found)' : ''}`}
              onClick={() => handleCellClick(cell)}
              onKeyDown={(e) => handleGridKeyDown(e, idx, board.cells.length)}
              className={`flex min-h-14 items-center justify-center rounded-xl border text-2xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978] ${
                isFound
                  ? 'border-sky-300 bg-sky-400/20 text-sky-200 shadow-[0_0_16px_rgba(125,211,252,0.3)]'
                  : 'border-white/10 bg-[#111126]/80 text-slate-200 hover:border-sky-300/50 hover:bg-white/5'
              }`}
            >
              {cell.glyph.symbol}
            </button>
          );
        })}
      </div>
      <p className="text-center text-[11px] text-slate-400">
        Keyboard: Arrow keys move · Enter selects sigil
      </p>
    </section>
  );
}
