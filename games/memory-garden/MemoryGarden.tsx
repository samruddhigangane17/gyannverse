'use client';

import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import RewardPopup from '@/components/rewards/RewardPopup';
import styles from './MemoryGarden.module.css';

type Card = {
  id: number;
  symbol: string;
  matched: boolean;
};

const symbols = ['🌸', '🌿', '🌻', '🍀', '🌷', '🌼'];

// [left %, top %, size in px] around the edge of the island
const TREES = [
  [2, 4, 46], [22, -3, 34], [72, -3, 38], [90, 6, 50],
  [-2, 45, 40], [93, 48, 36], [3, 84, 34], [89, 86, 42],
];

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
    <div className={styles.scene}>
      {showReward && (
        <RewardPopup awarded={awarded} onClose={() => setShowReward(false)} />
      )}

      <div className={styles.sun} aria-hidden />
      {[0, 1, 2].map((n) => (
        <div key={n} className={styles.cloud} style={{ top: 70 + n * 38, animationDelay: `${n * -13}s` }} aria-hidden />
      ))}

      <div className={styles.hud}>
        <h2>Memory Garden</h2>
        <p aria-live="polite">
          {completed
            ? `Your garden is in full bloom! Finished in ${moves} moves.`
            : `Moves: ${moves}. Flowers grown: ${matchedPairs} of 6.`}
        </p>
      </div>

      <div className={styles.viewport}>
        <div className={styles.island}>
          {TREES.map(([left, top, size], n) => (
            <span key={n} className={styles.stand} style={{ left: `${left}%`, top: `${top}%`, fontSize: size }} aria-hidden>
              <span className={styles.sway} style={{ animationDelay: `${n * -0.7}s` }}>{n % 3 ? '🌳' : '🌲'}</span>
            </span>
          ))}

          <div className={styles.board}>
            {cards.map((card) => {
              const revealed = selected.includes(card.id) || card.matched;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => selectCard(card.id)}
                  disabled={card.matched}
                  aria-label={card.matched ? `Matched ${card.symbol}` : revealed ? card.symbol : 'Hidden garden stone'}
                  className={`${styles.tile} ${revealed ? styles.revealed : ''} ${card.matched ? styles.matched : ''}`}
                >
                  <span className={styles.flip}>
                    <span className={styles.front}>🌱</span>
                    <span className={styles.back}>{card.matched ? '' : card.symbol}</span>
                  </span>
                  {card.matched && (
                    <span className={styles.bloom} aria-hidden>{card.symbol}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {[0, 1, 2].map((n) => (
        <span key={n} className={styles.butterfly} style={{ top: `${30 + n * 22}%`, animationDelay: `${n * -5}s` }} aria-hidden>
          🦋
        </span>
      ))}
    </div>
  );
}
