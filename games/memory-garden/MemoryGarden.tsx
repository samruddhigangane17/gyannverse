'use client';

import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import RewardPopup from '@/components/rewards/RewardPopup';

type Card = {
  id: number;
  symbol: string;
  matched: boolean;
};

const symbols = ['🌸', '🌿', '🌻', '🍀', '🌷', '🌼'];

export default function MemoryGarden() {
  const recordGameCompletion = useAppStore(
    (state) => state.recordGameCompletion
  );

  const startedAt = useRef<number | null>(null);
  const saved = useRef(false);
  const locked = useRef(false);

  const [cards, setCards] = useState<Card[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [awarded, setAwarded] = useState(false);
  const [showReward, setShowReward] = useState(false);

  useEffect(() => {
    startedAt.current = Date.now();

    const shuffled = [...symbols, ...symbols]
      .map((symbol, id) => ({
        id,
        symbol,
        matched: false,
      }))
      .sort(() => Math.random() - 0.5);

    setCards(shuffled);
  }, []);

  function selectCard(id: number) {
    if (locked.current || saved.current) return;

    const card = cards.find((item) => item.id === id);

    if (!card || card.matched || selected.includes(id)) {
      return;
    }

    const nextSelected = [...selected, id];
    setSelected(nextSelected);

    if (nextSelected.length !== 2) return;

    locked.current = true;
    setMoves((previous) => previous + 1);

    const first = cards.find(
      (item) => item.id === nextSelected[0]
    );

    const second = cards.find(
      (item) => item.id === nextSelected[1]
    );

    if (first?.symbol === second?.symbol) {
      setTimeout(() => {
        setCards((previous) =>
          previous.map((item) =>
            nextSelected.includes(item.id)
              ? { ...item, matched: true }
              : item
          )
        );

        setMatchedPairs((previous) => previous + 1);
        setSelected([]);
        locked.current = false;
      }, 500);
    } else {
      setTimeout(() => {
        setSelected([]);
        locked.current = false;
      }, 800);
    }
  }

  const completed =
    cards.length > 0 &&
    cards.every((card) => card.matched);

  useEffect(() => {
    if (!completed || saved.current) return;

    saved.current = true;

    const accuracy = Math.round(
      (symbols.length / Math.max(moves, 1)) * 100
    );

    const durationSeconds = Math.max(
      1,
      Math.round(
        (Date.now() - (startedAt.current ?? Date.now())) /
          1000
      )
    );

    const result = recordGameCompletion(
      'memory-garden',
      {
        score: accuracy,
        accuracy,
        durationSeconds,
      }
    );

    setAwarded(result.awardedCrystal);
    setShowReward(true);
  }, [completed, moves, recordGameCompletion]);

  return (
    <div className="relative mx-auto max-w-3xl overflow-hidden rounded-3xl border border-green-200 bg-gradient-to-br from-green-50 via-emerald-50 to-lime-100 p-6 text-green-900 shadow-xl md:p-10">

      {showReward && (
        <RewardPopup
          awarded={awarded}
          onClose={() => setShowReward(false)}
        />
      )}

      {/* Decorative garden background */}

      <div className="pointer-events-none absolute right-0 top-0 text-8xl opacity-10">
        🌿
      </div>

      <div className="pointer-events-none absolute bottom-0 left-0 text-8xl opacity-10">
        🌸
      </div>

      {/* Game heading */}

      <div className="relative text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-green-600">
          Prithvi Island
        </p>

        <h2 className="mt-2 text-3xl font-bold md:text-4xl">
          🌱 Memory Garden
        </h2>

        <p className="mt-3 text-green-700">
          Discover the hidden flowers and match every pair.
        </p>
      </div>

      {/* Game statistics */}

      <div className="relative mt-8 grid grid-cols-2 gap-4">

        <div className="rounded-2xl border border-green-200 bg-white/70 p-4 text-center shadow-sm">
          <p className="text-sm text-green-600">
            Moves
          </p>

          <p className="mt-1 text-3xl font-bold">
            {moves}
          </p>
        </div>

        <div className="rounded-2xl border border-green-200 bg-white/70 p-4 text-center shadow-sm">
          <p className="text-sm text-green-600">
            Matched Pairs
          </p>

          <p className="mt-1 text-3xl font-bold">
            {matchedPairs}/6
          </p>
        </div>

      </div>

      {/* Progress bar */}

      <div className="mt-6">

        <div className="mb-2 flex justify-between text-sm font-medium">
          <span>Garden Progress</span>

          <span>
            {Math.round((matchedPairs / 6) * 100)}%
          </span>
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-green-200">

          <div
            className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-400 transition-all duration-500"
            style={{
              width: `${(matchedPairs / 6) * 100}%`,
            }}
          />

        </div>

      </div>

      {/* Memory cards */}

      <div className="relative mx-auto mt-8 grid max-w-xl grid-cols-4 gap-3 md:gap-4">

        {cards.map((card) => {
          const revealed =
            selected.includes(card.id) || card.matched;

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => selectCard(card.id)}
              disabled={card.matched}
              aria-label={
                card.matched
                  ? `Matched ${card.symbol}`
                  : revealed
                  ? card.symbol
                  : 'Hidden garden card'
              }
              className="group aspect-square rounded-2xl focus:outline-none focus:ring-4 focus:ring-green-400"
              style={{
                perspective: '1000px',
              }}
            >
              <div
                className="relative h-full w-full transition-transform duration-500"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: revealed
                    ? 'rotateY(180deg)'
                    : 'rotateY(0deg)',
                }}
              >

                {/* Front side */}

                <div
                  className="absolute inset-0 flex items-center justify-center rounded-2xl border border-green-300 bg-gradient-to-br from-green-300 to-emerald-500 text-3xl shadow-md transition group-hover:from-green-400 group-hover:to-emerald-600"
                  style={{
                    backfaceVisibility: 'hidden',
                  }}
                >
                  <span className="drop-shadow-md">
                    🌿
                  </span>
                </div>

                {/* Back side */}

                <div
                  className={`absolute inset-0 flex items-center justify-center rounded-2xl border text-3xl shadow-md md:text-5xl ${
                    card.matched
                      ? 'border-emerald-400 bg-emerald-100'
                      : 'border-green-200 bg-white'
                  }`}
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                >
                  {card.symbol}
                </div>

              </div>
            </button>
          );
        })}

      </div>

      {/* Completion message */}

      {completed && (
        <div className="mt-8 rounded-2xl border border-emerald-300 bg-emerald-100 p-5 text-center">

          <p className="text-xl font-bold text-emerald-800">
            🎉 Garden Completed!
          </p>

          <p className="mt-2 text-sm text-emerald-700">
            You discovered all six pairs in {moves} moves.
          </p>

        </div>
      )}

      {/* Instructions */}

      {!completed && (
        <p className="mt-8 text-center text-sm text-green-700">
          ✨ Match two identical flowers to grow your garden.
        </p>
      )}

    </div>
  );
}