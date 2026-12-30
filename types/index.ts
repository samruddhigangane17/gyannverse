export type Difficulty = 'easy' | 'medium' | 'hard';

export interface GameResult {
  score?: number;
  accuracy?: number;
  durationSeconds: number;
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
  | 'yamuna-ripples'
  | 'krishnas-reframe'
  | 'monsoon-ferryman'
  | 'chariots-reins'
  | 'flutes-stillness'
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

export interface SessionRecord {
  id: string;
  gameId: GameId | ExtraGameId;
  islandSlug: IslandSlug;
  title?: string;
  difficulty: Difficulty;
  score: number;
  accuracy?: number;
  durationSeconds: number;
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
  | 'deep-mastery';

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
