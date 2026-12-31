'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { Difficulty, GameProps } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import { playTone } from '@/lib/audio/soundEffects';
import { getNowMs } from '@/lib/utils/timing';

type Card = {
  id: number;
  symbol: string;
  label: string;
  matched: boolean;
};

const ALL_SYMBOLS = [
  { symbol: '🌸', label: 'Lotus blossom' },
  { symbol: '🌿', label: 'Forest fern' },
  { symbol: '🌻', label: 'Sun petal' },
  { symbol: '🍀', label: 'Clover leaf' },
  { symbol: '🌷', label: 'Garden tulip' },
  { symbol: '🌼', label: 'Golden daisy' },
  { symbol: '🪷', label: 'Sacred lotus' },
  { symbol: '🪴', label: 'Sprouting herb' },
];

const PAIR_COUNT: Record<Difficulty, number> = {
  easy: 4,
  medium: 6,
  hard: 8,
};

const SEQUENCE_LENGTHS: Record<Difficulty, number[]> = {
  easy: [3, 4],
  medium: [4, 5],
  hard: [5, 6],
};

function createDeck(difficulty: Difficulty, seedOffset = 0): Card[] {
  const count = PAIR_COUNT[difficulty];
  const chosen = ALL_SYMBOLS.slice(0, count);
  const deck = [...chosen, ...chosen].map((item, id) => ({
    id,
    symbol: item.symbol,
    label: item.label,
    matched: false,
  }));

  let s = (count * 17 + seedOffset + 1) * 48271;
  for (let i = deck.length - 1; i > 0; i--) {
    s = (s * 48271) % 2147483647;
    const j = s % (i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function createSequence(length: number, seed: number): number[] {
  let s = (seed + 7) * 9301 + 49297;
  const seq: number[] = [];
  for (let i = 0; i < length; i++) {
    s = (s * 9301 + 49297) % 233280;
    seq.push(s % 6);
  }
  return seq;
}

export default function MemoryGarden({
  difficulty = 'medium',
  onComplete,
  onExit,
}: Partial<GameProps>) {
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const reducedMotion = useAppStore((s) => s.settings.reducedMotion);
  const untimedMode = useAppStore((s) => s.settings.untimedMode);
  const totalPairs = PAIR_COUNT[difficulty];
  const seqLengths = SEQUENCE_LENGTHS[difficulty];

  const startedAt = useRef<number | null>(null);
  const lastActionAt = useRef<number>(0);
  const responseTimes = useRef<number[]>([]);
  const completedRef = useRef(false);
  const locked = useRef(false);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Stage 1: Progressive Sequence Recall -> Stage 2: Pattern Pairs Reproduction
  const [stage, setStage] = useState<'sequence' | 'pairs'>('sequence');
  const [seqRound, setSeqRound] = useState(0);
  const [seqSeed] = useState(() => Math.floor(Math.random() * 10000));
  const [sequence, setSequence] = useState<number[]>(() =>
    createSequence(seqLengths[0], seqSeed)
  );
  const [showingStep, setShowingStep] = useState(0);
  const [seqInput, setSeqInput] = useState<number[]>([]);
  const [seqCorrectRounds, setSeqCorrectRounds] = useState(0);
  const [seqFeedback, setSeqFeedback] = useState('Watch the glowing botanical order…');

  const [cards, setCards] = useState<Card[]>(() =>
    createDeck(difficulty, seqSeed)
  );
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);

  const isWatchingSeq = stage === 'sequence' && showingStep < sequence.length;

  useEffect(() => {
    const now = Date.now();
    startedAt.current = now;
    lastActionAt.current = now;
  }, []);

  useEffect(() => {
    if (!isWatchingSeq) return;
    const ms = untimedMode ? 900 : 680;
    const t = window.setTimeout(() => {
      const nextStep = showingStep + 1;
      setShowingStep(nextStep);
      if (nextStep >= sequence.length) {
        lastActionAt.current = Date.now();
        setSeqFeedback(`Recall all ${sequence.length} symbols in exact order.`);
      }
    }, ms);
    return () => window.clearTimeout(t);
  }, [isWatchingSeq, showingStep, sequence.length, untimedMode]);

  function handleSequencePick(symIdx: number) {
    if (isWatchingSeq || stage !== 'sequence') return;
    const now = getNowMs();
    responseTimes.current.push(Math.max(150, now - (lastActionAt.current || now)));
    lastActionAt.current = now;

    playTone(440 + symIdx * 45, 0.14, 0.035, 'sine', soundEnabled);
    const nextInput = [...seqInput, symIdx];
    setSeqInput(nextInput);

    if (nextInput.length < sequence.length) return;

    const roundOk = nextInput.every((val, i) => val === sequence[i]);
    const nextSeqCorrect = roundOk ? seqCorrectRounds + 1 : seqCorrectRounds;
    setSeqCorrectRounds(nextSeqCorrect);

    if (roundOk) {
      playTone(659.25, 0.22, 0.05, 'triangle', soundEnabled);
      setSeqFeedback('Clean recall! Advancing…');
    } else {
      playTone(246.94, 0.18, 0.03, 'sine', soundEnabled);
      setSeqFeedback('Close — moving to next pattern…');
    }

    window.setTimeout(() => {
      if (seqRound + 1 < seqLengths.length) {
        const nextRound = seqRound + 1;
        setSeqRound(nextRound);
        setSequence(createSequence(seqLengths[nextRound], seqSeed + nextRound * 31));
        setShowingStep(0);
        setSeqInput([]);
        setSeqFeedback('Watch the longer botanical sequence…');
      } else {
        lastActionAt.current = Date.now();
        setStage('pairs');
      }
    }, 550);
  }

  function handleGridKeyDown(
    e: KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) {
    const cols = 4;
    let next = idx;
    if (e.key === 'ArrowRight') next = (idx + 1) % cards.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + cards.length) % cards.length;
    else if (e.key === 'ArrowDown') next = Math.min(cards.length - 1, idx + cols);
    else if (e.key === 'ArrowUp') next = Math.max(0, idx - cols);
    else return;
    e.preventDefault();
    cardRefs.current[next]?.focus();
  }

  function selectCard(id: number) {
    if (locked.current || completedRef.current || stage !== 'pairs') return;

    const card = cards.find((item) => item.id === id);
    if (!card || card.matched || selected.includes(id)) return;

    const now = getNowMs();
    responseTimes.current.push(Math.max(150, now - (lastActionAt.current || now)));
    lastActionAt.current = now;

    const nextSelected = [...selected, id];
    setSelected(nextSelected);
    playTone(440, 0.12, 0.03, 'sine', soundEnabled);

    if (nextSelected.length !== 2) return;

    locked.current = true;
    const nextMoves = moves + 1;
    setMoves(nextMoves);

    const first = cards.find((item) => item.id === nextSelected[0]);
    const second = cards.find((item) => item.id === nextSelected[1]);

    if (first?.symbol === second?.symbol) {
      window.setTimeout(() => {
        const nextMatched = matchedPairs + 1;
        setCards((prev) =>
          prev.map((item) =>
            nextSelected.includes(item.id) ? { ...item, matched: true } : item
          )
        );
        setMatchedPairs(nextMatched);
        setSelected([]);
        locked.current = false;
        playTone(659.25, 0.24, 0.05, 'triangle', soundEnabled);

        if (nextMatched >= totalPairs && !completedRef.current) {
          completedRef.current = true;
          const pairEfficiency = Math.min(
            100,
            Math.round((totalPairs / Math.max(nextMoves, 1)) * 100)
          );
          const seqPct = Math.round(
            (seqCorrectRounds / Math.max(1, seqLengths.length)) * 100
          );
          const accuracy = Math.round(pairEfficiency * 0.7 + seqPct * 0.3);
          const durationSeconds = Math.max(
            1,
            Math.round((Date.now() - (startedAt.current ?? Date.now())) / 1000)
          );
          const avgResponseTimeMs =
            responseTimes.current.length > 0
              ? Math.round(
                  responseTimes.current.reduce((a, b) => a + b, 0) /
                    responseTimes.current.length
                )
              : undefined;

          onComplete?.({
            score: accuracy,
            accuracy,
            durationSeconds,
            correctAnswers: totalPairs + seqCorrectRounds,
            totalQuestions: nextMoves + seqLengths.length,
            attempts: nextMoves + seqLengths.length,
            avgResponseTimeMs,
            completionStatus: 'completed',
          });
        }
      }, 360);
    } else {
      window.setTimeout(() => {
        setSelected([]);
        locked.current = false;
      }, 650);
    }
  }

  return (
    <section
      aria-labelledby="memory-garden-heading"
      className="space-y-6 rounded-2xl border border-emerald-400/25 bg-[#122626]/90 p-6 text-slate-100 shadow-xl backdrop-blur sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
            Prithvi · Memory Garden ({difficulty})
          </p>
          <h2 id="memory-garden-heading" className="mt-1 text-2xl font-semibold text-white">
            {stage === 'sequence'
              ? 'Part 1: Progressive Sequence Recall'
              : 'Part 2: Botanical Pattern Pairs'}
          </h2>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-300">
          {stage === 'sequence' ? (
            <span>
              Sequence {seqRound + 1}/{seqLengths.length}
            </span>
          ) : (
            <>
              <span>Attempts: {moves}</span>
              <span>
                Pairs: {matchedPairs}/{totalPairs}
              </span>
            </>
          )}
          {onExit ? (
            <button
              type="button"
              onClick={onExit}
              className="min-h-9 rounded-lg border border-white/20 px-3 py-1 text-xs font-medium text-slate-200 hover:bg-white/10"
            >
              Exit
            </button>
          ) : null}
        </div>
      </div>

      {stage === 'sequence' ? (
        <div className="space-y-5">
          <p aria-live="polite" className="text-sm text-emerald-200">
            {seqFeedback}
          </p>

          {isWatchingSeq ? (
            <div className="flex h-36 flex-col items-center justify-center rounded-2xl border border-emerald-300/35 bg-[#0A181F]">
              <span className="text-5xl">
                {ALL_SYMBOLS[sequence[showingStep]]?.symbol}
              </span>
              <span className="mt-2 text-xs uppercase tracking-widest text-emerald-300">
                {showingStep + 1} / {sequence.length} ·{' '}
                {ALL_SYMBOLS[sequence[showingStep]]?.label}
              </span>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex min-h-14 flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-[#0A161C] px-4 py-2">
                {seqInput.length === 0 ? (
                  <span className="text-xs text-slate-400">
                    Tap {sequence.length} botanical tokens in order…
                  </span>
                ) : (
                  seqInput.map((idx, pos) => (
                    <span
                      key={`${idx}-${pos}`}
                      className="rounded-xl border border-emerald-300/45 bg-emerald-400/15 px-3 py-1 text-2xl"
                    >
                      {ALL_SYMBOLS[idx]?.symbol}
                    </span>
                  ))
                )}
              </div>

              <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                {ALL_SYMBOLS.slice(0, 6).map((item, idx) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleSequencePick(idx)}
                    className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-emerald-300/25 bg-[#0F1B24] py-3 text-slate-100 transition hover:border-emerald-300/70 hover:bg-[#172C33]"
                  >
                    <span className="text-2xl">{item.symbol}</span>
                    <span className="text-[11px]">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-300"
              style={{ width: `${Math.round((matchedPairs / totalPairs) * 100)}%` }}
            />
          </div>

          <div className="mx-auto grid max-w-xl grid-cols-4 gap-3">
            {cards.map((card, idx) => {
              const revealed = selected.includes(card.id) || card.matched;
              return (
                <button
                  key={card.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => selectCard(card.id)}
                  onKeyDown={(e) => handleGridKeyDown(e, idx)}
                  aria-disabled={card.matched}
                  aria-pressed={revealed}
                  aria-label={
                    card.matched
                      ? `Matched ${card.label}`
                      : revealed
                      ? `Revealed ${card.label}`
                      : `Hidden garden tile ${card.id + 1}`
                  }
                  className={`flex aspect-square items-center justify-center rounded-2xl border text-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978] ${
                    reducedMotion ? '' : 'transition-all duration-200'
                  } ${
                    card.matched
                      ? 'border-emerald-400/70 bg-emerald-500/20 shadow-[0_0_20px_rgba(52,211,153,0.25)]'
                      : revealed
                      ? 'border-[#D8B978] bg-[#211C3B] scale-[1.02]'
                      : 'border-emerald-300/25 bg-[#0F1B24] hover:border-emerald-300/60 hover:bg-[#172C33]'
                  }`}
                >
                  <span aria-hidden="true">{revealed ? card.symbol : '✦'}</span>
                </button>
              );
            })}
          </div>
          <p className="text-center text-[11px] text-slate-400">
            Keyboard: Arrow keys move · Enter flips tile
          </p>
        </>
      )}
    </section>
  );
}
