import type { Difficulty, GameResult } from './index';

/**
 * Represents a single card in the Memory Garden.
 */
export interface MemoryCard {
  id: number;
  pairId: number;
  symbol: string;
  isFlipped: boolean;
  isMatched: boolean;
}

/**
 * Difficulty-based game configuration.
 */
export interface MemoryGameConfig {
  difficulty: Difficulty;
  pairs: number;
  symbols: string[];
}

/**
 * Tracks the current state of a Memory Garden session.
 */
export interface MemoryGameState {
  cards: MemoryCard[];
  moves: number;
  matchedPairs: number;
  totalPairs: number;
  startedAt: number | null;
  isComplete: boolean;
  isLocked: boolean;
}

/**
 * Memory Garden results using the team's
 * existing shared GameResult contract.
 */
export interface MemoryGameResult extends GameResult {
  moves: number;
  matchedPairs: number;
  totalPairs: number;
}

/**
 * Dashboard statistics derived from completed games.
 */
export interface MemoryGardenStats {
  gamesPlayed: number;
  bestScore: number;
  bestAccuracy: number;
  averageScore: number;
  totalPairsMatched: number;
}

/**
 * Configuration for the three difficulty levels.
 */
export const MEMORY_GAME_CONFIG: Record<
  Difficulty,
  MemoryGameConfig
> = {
  easy: {
    difficulty: 'easy',
    pairs: 3,
    symbols: ['🌱', '🌻', '🌳'],
  },
  medium: {
    difficulty: 'medium',
    pairs: 6,
    symbols: ['🌱', '🌻', '🌳', '🍀', '🌷', '🍄'],
  },
  hard: {
    difficulty: 'hard',
    pairs: 8,
    symbols: [
      '🌱', '🌻', '🌳', '🍀',
      '🌷', '🍄', '🌵', '🍁',
    ],
  },
};