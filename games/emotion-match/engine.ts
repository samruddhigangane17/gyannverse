import type { Difficulty, GameResult } from '@/types';
import { EMOTION_SCENARIOS, type EmotionScenario } from './scenarios';

const ROUND_COUNTS: Record<Difficulty, number> = {
  easy: 4,
  medium: 5,
  hard: 6,
};

const DIFFICULTY_RANK: Record<Difficulty, number> = {
  easy: 1,
  medium: 2,
  hard: 3,
};

/**
 * Selects an ordered list of Emotion Match scenarios appropriate for `difficulty`.
 */
export function selectScenariosForDifficulty(
  difficulty: Difficulty
): EmotionScenario[] {
  const maxRank = DIFFICULTY_RANK[difficulty];
  const eligible = EMOTION_SCENARIOS.filter(
    (scenario) => DIFFICULTY_RANK[scenario.minDifficulty] <= maxRank
  );
  // Put difficulty-matched scenarios first so harder tiers feature richer items
  const prioritized = [...eligible].sort(
    (a, b) =>
      DIFFICULTY_RANK[b.minDifficulty] - DIFFICULTY_RANK[a.minDifficulty]
  );
  return prioritized.slice(0, ROUND_COUNTS[difficulty]);
}

export interface RoundEvaluation {
  isBestFit: boolean;
  pointsEarned: number;
}

export function evaluateChoice(
  scenario: EmotionScenario,
  selectedChoiceId: string
): RoundEvaluation {
  const isBestFit = scenario.bestChoiceId === selectedChoiceId;
  return {
    isBestFit,
    pointsEarned: isBestFit ? 25 : 10,
  };
}

export function buildEmotionMatchResult(params: {
  bestFitCount: number;
  totalRounds: number;
  score: number;
  startedAtMs: number;
  endedAtMs?: number;
}): GameResult {
  const safeTotal = Math.max(1, params.totalRounds);
  const accuracy = Math.round((params.bestFitCount / safeTotal) * 100);
  const elapsedMs = Math.max(1000, (params.endedAtMs ?? Date.now()) - params.startedAtMs);
  return {
    score: params.score,
    accuracy,
    durationSeconds: Math.round(elapsedMs / 1000),
  };
}
