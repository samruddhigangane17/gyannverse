
'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from '@/types';
import './FocusFinder.css';

// -------------------------------------
// TYPES
// -------------------------------------

type SymbolId =
  | 'wind'
  | 'star'
  | 'moon'
  | 'diamond'
  | 'sun'
  | 'leaf';

type SymbolItem = {
  id: number;
  symbol: SymbolId;
  target: boolean;
};

type Feedback = 'correct' | 'incorrect' | 'timeout' | null;

// -------------------------------------
// SYMBOL CONFIGURATION
// -------------------------------------

const SYMBOL_NAMES: Record<SymbolId, string> = {
  wind: 'Wind',
  star: 'Star',
  moon: 'Moon',
  diamond: 'Diamond',
  sun: 'Sun',
  leaf: 'Leaf',
};

const SYMBOL_GLYPHS: Record<SymbolId, string> = {
  wind: '〰',
  star: '✦',
  moon: '☾',
  diamond: '◇',
  sun: '☀',
  leaf: '❧',
};

const SYMBOLS: SymbolId[] = [
  'wind',
  'star',
  'moon',
  'diamond',
  'sun',
  'leaf',
];

const CONFIG = {
  easy: {
    rounds: 5,
    symbols: 6,
    targets: 1,
    seconds: 25,
  },
  medium: {
    rounds: 7,
    symbols: 9,
    targets: 2,
    seconds: 20,
  },
  hard: {
    rounds: 10,
    symbols: 12,
    targets: 3,
    seconds: 15,
  },
} satisfies Record<
  GameProps['difficulty'],
  {
    rounds: number;
    symbols: number;
    targets: number;
    seconds: number;
  }
>;

// -------------------------------------
// GAME HELPERS
// -------------------------------------

function shuffle<T,>(items: T[]): T[] {
  const copy = [...items];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}

function createRound(
  difficulty: GameProps['difficulty'],
  round: number,
): {
  target: SymbolId;
  items: SymbolItem[];
} {
  const config = CONFIG[difficulty];

  const target = SYMBOLS[(round - 1) % SYMBOLS.length];

  const distractors = SYMBOLS.filter(
    (symbol: SymbolId) => symbol !== target,
  );

  const items: SymbolItem[] = [];

  // Add matching targets
  for (let i = 0; i < config.targets; i++) {
    items.push({
      id: i,
      symbol: target,
      target: true,
    });
  }

  // Add other symbols
  for (let i = config.targets; i < config.symbols; i++) {
    const randomIndex = Math.floor(
      Math.random() * distractors.length,
    );

    items.push({
      id: i,
      symbol: distractors[randomIndex],
      target: false,
    });
  }

  return {
    target,
    items: shuffle(items),
  };
}

// -------------------------------------
// MAIN GAME COMPONENT
// -------------------------------------

export default function FocusFinder({
  difficulty,
  onComplete,
  onExit,
}: GameProps) {
  const config = CONFIG[difficulty];

  const [round, setRound] = useState(1);
  const [timeLeft, setTimeLeft] = useState(config.seconds);
  const [selected, setSelected] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [finished, setFinished] = useState(false);
  const [score, setScore] = useState(0);

  const startTime = useRef(Date.now());
  const correctRoundsRef = useRef(0);
  const lockedRef = useRef(false);

  // Generate symbols for the current round
  const roundData = useMemo(
    () => createRound(difficulty, round),
    [difficulty, round],
  );

  // Check selected answers
  const selectedCorrectly = roundData.items
    .filter((item: SymbolItem) => item.target)
    .every((item: SymbolItem) => selected.includes(item.id));

  const selectedWrong = roundData.items.some(
    (item: SymbolItem) =>
      selected.includes(item.id) && !item.target,
  );

  const canSubmit =
    selected.length === config.targets &&
    !lockedRef.current &&
    !feedback;

  // -------------------------------------
  // SELECT / DESELECT SYMBOL
  // -------------------------------------

  const toggleSymbol = (id: number) => {
    if (lockedRef.current || feedback || finished) {
      return;
    }

    setSelected((previous: number[]) => {
      if (previous.includes(id)) {
        return previous.filter(
          (item: number) => item !== id,
        );
      }

      if (previous.length >= config.targets) {
        return previous;
      }

      return [...previous, id];
    });
  };

  // -------------------------------------
  // FINISH GAME
  // -------------------------------------

  const finishGame = () => {
    if (finished) return;

    setFinished(true);

    const durationSeconds = Math.max(
      1,
      Math.round((Date.now() - startTime.current) / 1000),
    );

    onComplete({
      score,
      accuracy: Math.round(
        (correctRoundsRef.current / config.rounds) * 100,
      ),
      durationSeconds,
    });
  };

  // -------------------------------------
  // CHECK ANSWER
  // -------------------------------------

  const checkAnswer = () => {
    if (
      lockedRef.current ||
      selected.length !== config.targets ||
      feedback
    ) {
      return;
    }

    lockedRef.current = true;

    const isCorrect =
      selectedCorrectly && !selectedWrong;

    if (isCorrect) {
      setScore((previous: number) => previous + 100);
      correctRoundsRef.current += 1;

      setFeedback('correct');
    } else {
      setFeedback('incorrect');
    }
  };

  // -------------------------------------
  // NEXT ROUND
  // -------------------------------------

  const advanceRound = () => {
    if (!lockedRef.current) return;

    if (round >= config.rounds) {
      finishGame();
      return;
    }

    lockedRef.current = false;

    setSelected([]);
    setFeedback(null);
    setTimeLeft(config.seconds);

    setRound((previous: number) => previous + 1);
  };

  // -------------------------------------
  // COUNTDOWN TIMER
  // -------------------------------------

  useEffect(() => {
    if (feedback || finished) return;

    const timer = window.setInterval(() => {
      setTimeLeft((previous: number) =>
        Math.max(0, previous - 1),
      );
    }, 1000);

    return () => window.clearInterval(timer);
  }, [feedback, finished, round]);

  // -------------------------------------
  // TIMEOUT
  // -------------------------------------

  useEffect(() => {
    if (
      timeLeft === 0 &&
      !lockedRef.current &&
      !finished
    ) {
      lockedRef.current = true;
      setFeedback('timeout');
    }
  }, [timeLeft, finished]);

  // -------------------------------------
  // PROGRESS
  // -------------------------------------

  const progress = (round / config.rounds) * 100;

  const feedbackMessage: Record<
    Exclude<Feedback, null>,
    string
  > = {
    correct: 'Excellent focus! You found every target.',
    incorrect: 'Good attempt! Keep observing carefully.',
    timeout: 'Time is up for this round. Take a breath and continue.',
  };

  // -------------------------------------
  // GAME UI
  // -------------------------------------

  return (
    <main className="ff-game">

      <div className="ff-orb ff-orb-one" />
      <div className="ff-orb ff-orb-two" />
      <div className="ff-stars" />

      {/* HEADER */}

      <header className="ff-header">
        <div>
          <div className="ff-eyebrow">
            VAYU ISLAND · AIR ELEMENT
          </div>

          <h1>Focus Finder</h1>

          <p>
            Calm your mind. Follow the wind. Find your focus.
          </p>
        </div>

        <button
          type="button"
          className="ff-exit"
          onClick={onExit}
        >
          ← Exit
        </button>
      </header>

      {/* STATISTICS */}

      <section className="ff-stats">

        <div className="ff-stat">
          <span>ROUND</span>
          <strong>
            {round} / {config.rounds}
          </strong>
        </div>

        <div className="ff-stat">
          <span>TIME LEFT</span>
          <strong className={timeLeft <= 5 ? 'ff-danger' : ''}>
            00:{String(timeLeft).padStart(2, '0')}
          </strong>
        </div>

        <div className="ff-stat">
          <span>SCORE</span>
          <strong>{score}</strong>
        </div>

        <div className="ff-stat">
          <span>LEVEL</span>
          <strong className="ff-capitalize">
            {difficulty}
          </strong>
        </div>

      </section>

      {/* PROGRESS BAR */}

      <section className="ff-progress-section">

        <div className="ff-progress-label">
          <span>Your journey</span>
          <span>{Math.round(progress)}%</span>
        </div>

        <div
          className="ff-progress-track"
          role="progressbar"
          aria-valuenow={round}
          aria-valuemin={0}
          aria-valuemax={config.rounds}
        >
          <div
            className="ff-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

      </section>

      {/* TARGET */}

      <section className="ff-target-panel">

        <div className="ff-target-icon">
          {SYMBOL_GLYPHS[roundData.target]}
        </div>

        <div className="ff-target-copy">
          <span>YOUR TARGET</span>

          <h2>
            {SYMBOL_NAMES[roundData.target]}
          </h2>

          <p>
            Find and select exactly {config.targets}{' '}
            {config.targets === 1
              ? 'matching symbol'
              : 'matching symbols'}.
          </p>
        </div>

        <div className="ff-target-count">
          {selected.length}/{config.targets}
          <span>selected</span>
        </div>

      </section>

      {/* SYMBOL BOARD */}

      <section className="ff-board">

        <div className="ff-board-heading">
          <div>
            <h2>Explore the symbols</h2>
            <p>
              Choose only the symbols matching your target.
            </p>
          </div>

          <span className="ff-board-hint">
            ✦ OBSERVE CAREFULLY
          </span>
        </div>

        <div className="ff-grid">

          {roundData.items.map(
            (item: SymbolItem, index: number) => {
              const isSelected = selected.includes(item.id);

              return (
                <button
                  key={`${round}-${item.id}`}
                  type="button"
                  className={`ff-symbol-card ${
                    isSelected ? 'ff-selected' : ''
                  }`}
                  onClick={() => toggleSymbol(item.id)}
                  disabled={Boolean(feedback) || finished}
                  aria-pressed={isSelected}
                  aria-label={`Symbol ${index + 1}: ${
                    SYMBOL_NAMES[item.symbol]
                  }`}
                >

                  <span className="ff-symbol-number">
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  <span className="ff-symbol">
                    {SYMBOL_GLYPHS[item.symbol]}
                  </span>

                  {isSelected && (
                    <span className="ff-check">
                      ✓
                    </span>
                  )}

                  <span className="ff-symbol-name">
                    {SYMBOL_NAMES[item.symbol]}
                  </span>

                </button>
              );
            },
          )}

        </div>

      </section>

      {/* FEEDBACK */}

      {feedback && (
        <section
          className={`ff-feedback ff-feedback-${feedback}`}
          aria-live="polite"
        >

          <div className="ff-feedback-icon">
            {feedback === 'correct'
              ? '✦'
              : feedback === 'incorrect'
                ? '◇'
                : '☾'}
          </div>

          <div>
            <h3>
              {feedback === 'correct'
                ? 'Perfectly spotted!'
                : feedback === 'incorrect'
                  ? 'Round completed'
                  : 'Time is up'}
            </h3>

            <p>{feedbackMessage[feedback]}</p>

            <small>
              {feedback === 'correct'
                ? '+100 points earned'
                : 'You can try another round.'}
            </small>
          </div>

        </section>
      )}

      {/* CONTROLS */}

      <footer className="ff-controls">

        {!feedback ? (
          <>
            <div className="ff-selection-note">
              Select {config.targets} matching{' '}
              {config.targets === 1 ? 'symbol' : 'symbols'} to continue.
            </div>

            <button
              type="button"
              className="ff-primary-button"
              onClick={checkAnswer}
              disabled={!canSubmit}
            >
              Check Answer <span>→</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            className="ff-primary-button"
            onClick={advanceRound}
          >
            {round === config.rounds
              ? 'Complete Game'
              : 'Next Round'}{' '}
            <span>→</span>
          </button>
        )}

      </footer>

      {/* FOOTER MESSAGE */}

      <div className="ff-footer-message">
        ✧ Every moment of attention is a small victory. ✧
      </div>

    </main>
  );
}
