export type Difficulty = 'easy' | 'medium' | 'hard';

export interface GameResult {
  score?: number;
  accuracy?: number;
  durationSeconds: number;
  correctAnswers?: number;
  totalQuestions?: number;
  attempts?: number;
  avgResponseTimeMs?: number;
  completionStatus?: 'completed' | 'exited';
  meta?: Record<string, string | number | boolean>;
}

/**
 * Shared contract implemented by every mini-game module under `games/`.
 * Results, crystal rewards, and progress tracking all read this shape.
 */
export type GameProps = {
  difficulty: Difficulty;
  onComplete: (result: GameResult) => void;
  onExit: () => void;
};

export type IslandSlug = 'prithvi' | 'agni' | 'jal' | 'vayu' | 'akash';

export type GameId =
  | 'memory-garden'
  | 'logic-forge'
  | 'emotion-match'
  | 'focus-finder'
  | 'cosmic-shapes';

export type ExtraGameId =
  | 'vrindavan-echoes'
  | 'kurukshetra-path'
  | 'chariots-dilemma'
  | 'archers-choice'
  | 'decision-lab'
  | 'rule-switch'
  | 'yamuna-ripples'
  | 'krishnas-reframe'
  | 'monsoon-ferryman'
  | 'emotion-ocean'
  | 'chariots-reins'
  | 'flutes-stillness'
  | 'creative-thinking-studio'
  | 'mental-rehearsal'
  | 'sudarshana-mandala'
  | 'cosmic-zoom-out';

export type MemberRoleId = 'M1' | 'M2' | 'M3' | 'M4' | 'M5';

export interface IslandConfig {
  slug: IslandSlug;
  name: string;
  elementLabel: string;
  subtitle: string;
  skillDomain: string;
  description: string;
  lore: string;
  accentHex: string;
  secondaryHex: string;
  gameId: GameId;
  owner: MemberRoleId;
}

export interface GameMeta {
  id: GameId;
  islandSlug: IslandSlug;
  title: string;
  tagline: string;
  cognitiveFocus: string;
  owner: MemberRoleId;
}

export interface RealmActivitySpec {
  id: string;
  islandSlug: IslandSlug;
  title: string;
  skill: string;
  objective: string;
  instructions: string;
  difficulty: string;
  estimatedDuration: string;
  href: string;
  isPrimaryCrystal?: boolean;
  gameId?: GameId | ExtraGameId;
}

export interface SessionRecord {
  id: string;
  userId?: string;
  gameId: GameId | ExtraGameId;
  islandSlug: IslandSlug;
  cognitiveSkill?: string;
  title?: string;
  difficulty: Difficulty;
  score: number;
  correctAnswers?: number;
  totalQuestions?: number;
  accuracy?: number;
  attempts?: number;
  avgResponseTimeMs?: number;
  durationSeconds: number;
  completionStatus?: 'completed' | 'exited';
  completedAt: string;
}

export interface BaselineAssessmentResult {
  id: string;
  userId?: string;
  completedAt: string;
  memoryScore: number;
  memoryAccuracy: number;
  memoryMaxSpan: number;
  focusScore: number;
  focusAccuracy: number;
  focusHits: number;
  focusMisses: number;
  focusAvgResponseMs: number;
  logicScore: number;
  logicAccuracy: number;
  logicDurationSec: number;
  emotionSelected?: string | null;
  emotionalAwarenessRating?: number | null;
  emotionSkipped?: boolean;
  calmnessRating?: number | null;
  focusSelfRating?: number | null;
  mindfulnessSkipped?: boolean;
  recommendedRealm: IslandSlug;
  summaryNote: string;
}

export interface MindfulnessSessionRecord {
  id: string;
  userId?: string;
  activityId: ShantiActivityId;
  activityTitle: string;
  durationSeconds: number;
  beforeCalmness: number | null;
  afterCalmness: number | null;
  completedAt: string;
}

export interface EmotionalReflectionRecord {
  id: string;
  userId?: string;
  currentEmotion: string;
  intensity: number;
  triggerNote?: string;
  chosenResponse: string;
  afterEmotion: string;
  completedAt: string;
}

export interface UserSettings {
  soundEnabled: boolean;
  soundVolume?: number;
  difficulty: Difficulty;
  reducedMotion: boolean;
  untimedMode: boolean;
  highContrast?: boolean;
  seekerName?: string;
  guardianElement?: IslandSlug;
}

export type AchievementId =
  | 'first-game'
  | 'all-islands-explored'
  | 'shanti-pause'
  | 'streak-3'
  | 'steady-practitioner'
  | 'deep-mastery'
  | 'memory-master'
  | 'focus-guardian'
  | 'logic-explorer'
  | 'emotional-awareness'
  | 'mindfulness-seeker'
  | 'creative-thinker'
  | 'five-realms-explorer';

export interface Achievement {
  id: AchievementId;
  title: string;
  description: string;
  unlockedAt?: string;
}

export type ShantiActivityId =
  | 'breathe-lotus'
  | 'ripple-meditation'
  | 'sound-nature'
  | 'mindful-observation'
  | 'one-minute-pause'
  | 'meta-awareness';
