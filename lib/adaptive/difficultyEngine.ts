import type { Difficulty, ExtraGameId, GameId, SessionRecord } from '@/types';

export interface AdaptiveRecommendation {
  recommendedDifficulty: Difficulty;
  action: 'step-up' | 'maintain' | 'ease-down' | 'insufficient-data';
  recentAccuracyAvg: number | null;
  evaluatedRuns: number;
  reason: string;
}

const STEP_UP: Record<Difficulty, Difficulty> = {
  easy: 'medium',
  medium: 'hard',
  hard: 'hard',
};

const EASE_DOWN: Record<Difficulty, Difficulty> = {
  easy: 'easy',
  medium: 'easy',
  hard: 'medium',
};

/**
 * Transparent adaptive difficulty engine:
 * - Never changes difficulty on a single attempt (requires >= 2 sessions).
 * - Repeated accuracy > 85%: offers a harder challenge.
 * - 60%–85%: maintains current level.
 * - Repeated accuracy < 60%: offers easier challenges, calm hints, or untimed practice.
 */
export function getAdaptiveRecommendation(
  sessions: SessionRecord[],
  targetGameIds: (GameId | ExtraGameId)[],
  currentDifficulty: Difficulty
): AdaptiveRecommendation {
  const comparable = sessions.filter(
    (s) =>
      targetGameIds.includes(s.gameId) &&
      typeof s.accuracy === 'number' &&
      Number.isFinite(s.accuracy)
  );

  if (comparable.length < 2) {
    return {
      recommendedDifficulty: currentDifficulty,
      action: 'insufficient-data',
      recentAccuracyAvg:
        comparable.length === 1 ? Math.round(comparable[0].accuracy ?? 0) : null,
      evaluatedRuns: comparable.length,
      reason:
        comparable.length === 0
          ? 'Complete at least 2 runs here so YUKTI can calibrate pace transparently without reacting to one single attempt.'
          : `1 run recorded (${comparable[0].accuracy}% accuracy). Complete 1 more run before any difficulty adjustment is suggested.`,
    };
  }

  const recentTwo = comparable.slice(0, 2);
  const accuracies = recentTwo.map((s) => s.accuracy ?? 0);
  const avg = Math.round(
    accuracies.reduce((sum, a) => sum + a, 0) / accuracies.length
  );

  const bothHigh = accuracies.every((a) => a > 85);
  const bothLow = accuracies.every((a) => a < 60);

  if (bothHigh && currentDifficulty !== 'hard') {
    const next = STEP_UP[currentDifficulty];
    return {
      recommendedDifficulty: next,
      action: 'step-up',
      recentAccuracyAvg: avg,
      evaluatedRuns: recentTwo.length,
      reason: `Your last ${recentTwo.length} runs were both above 85% accuracy (${avg}% average). Stepping up to ${next.toUpperCase()} keeps the challenge engaging.`,
    };
  }

  if (bothLow) {
    const next = EASE_DOWN[currentDifficulty];
    return {
      recommendedDifficulty: next,
      action: 'ease-down',
      recentAccuracyAvg: avg,
      evaluatedRuns: recentTwo.length,
      reason:
        currentDifficulty === 'easy'
          ? `Your last ${recentTwo.length} runs averaged ${avg}% (below 60%). Staying on EASY with Untimed Calm Pace and guided hints helps build steady confidence.`
          : `Your last ${recentTwo.length} runs averaged ${avg}% (below 60%). Stepping down to ${next.toUpperCase()} gives breathing room while reinforcing core patterns.`,
    };
  }

  return {
    recommendedDifficulty: currentDifficulty,
    action: 'maintain',
    recentAccuracyAvg: avg,
    evaluatedRuns: recentTwo.length,
    reason: `Recent runs averaged ${avg}% accuracy (steady 60%–85% zone). Maintaining ${currentDifficulty.toUpperCase()} pace fits well right now.`,
  };
}
