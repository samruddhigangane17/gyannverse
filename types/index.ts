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

export type MemberRoleId = 'M1' | 'M2' | 'M3' | 'M4' | 'M5';

export interface IslandConfig {
  slug: IslandSlug;
  name: string;
  elementLabel: string;
  subtitle: string;
  description: string;
  accentHex: string;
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
  gameId: GameId;
  islandSlug: IslandSlug;
  difficulty: Difficulty;
  score: number;
  accuracy?: number;
  durationSeconds: number;
  completedAt: string;
}

export interface UserSettings {
  soundEnabled: boolean;
  difficulty: Difficulty;
  reducedMotion: boolean;
  untimedMode: boolean;
}

export type AchievementId =
  | 'first-game'
  | 'all-islands-explored'
  | 'shanti-pause'
  | 'streak-3';

export interface Achievement {
  id: AchievementId;
  title: string;
  description: string;
  unlockedAt?: string;
}
