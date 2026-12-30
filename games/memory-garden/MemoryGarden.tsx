'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { Difficulty, GameProps } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import { playTone } from '@/lib/audio/soundEffects';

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

export default function MemoryGarden({
  difficulty = 'medium',
  onComplete,
  onExit,
}: Partial<GameProps>) {
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const reducedMotion = useAppStore((s) => s.settings.reducedMotion);
  const totalPairs = PAIR_COUNT[difficulty];

  const startedAt = useRef<number | null>(null);
  const completedRef = useRef(false);
  const locked = useRef(false);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [cards, setCards] = useState<Card[]>(() =>
    createDeck(difficulty, Math.floor(Math.random() * 10000))
  );
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);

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

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  function selectCard(id: number) {
    if (locked.current || completedRef.current) return;

    const card = cards.find((item) => item.id === id);
    if (!card || card.matched || selected.includes(id)) return;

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
          const accuracy = Math.min(
            100,
            Math.round((totalPairs / Math.max(nextMoves, 1)) * 100)
          );
          const durationSeconds = Math.max(
            1,
            Math.round((Date.now() - (startedAt.current ?? Date.now())) / 1000)
          );
          onComplete?.({
            score: accuracy,
            accuracy,
            durationSeconds,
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
            Match the sacred botanical pairs
          </h2>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-300">
          <span>Moves: {moves}</span>
          <span>
            Pairs: {matchedPairs}/{totalPairs}
          </span>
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

      <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-300"
          style={{ width: `${Math.round((matchedPairs / totalPairs) * 100)}%` }}
        />
      </div>

      <div
        className={`mx-auto grid max-w-xl gap-3 ${
          totalPairs === 8 ? 'grid-cols-4' : 'grid-cols-4'
        }`}
      >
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
    </section>
  );
}
