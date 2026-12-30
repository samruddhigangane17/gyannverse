'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type {
  Achievement,
  AchievementId,
  Difficulty,
  ExtraGameId,
  GameId,
  GameResult,
  IslandSlug,
  SessionRecord,
  UserSettings,
} from '@/types';
import { GAMES } from '@/lib/data/islands';

export const CRYSTAL_PASS_ACCURACY = 55;
export const MIN_MINDFULNESS_SECONDS = 30;

const DEFAULT_SETTINGS: UserSettings = {
  soundEnabled: false, // Accessibility rule: sound off by default
  soundVolume: 0.7,
  difficulty: 'easy',
  reducedMotion: false,
  untimedMode: false,
  highContrast: false,
  seekerName: '',
  guardianElement: undefined,
};

const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-game',
    title: 'First Step',
    description: 'Complete your first island activity.',
  },
  {
    id: 'all-islands-explored',
    title: 'Panchabhoomi Explorer',
    description: 'Earn a crystal on all five islands.',
  },
  {
    id: 'shanti-pause',
    title: 'Mindful Pause',
    description: 'Complete a breathing or pause session in Shanti Sthal.',
  },
  {
    id: 'streak-3',
    title: 'Steady Rhythm',
    description: 'Play across 3 distinct days.',
  },
  {
    id: 'steady-practitioner',
    title: 'Dedicated Seeker',
    description: 'Complete 5 cognitive or mindfulness sessions.',
  },
  {
    id: 'deep-mastery',
    title: 'Mastery Spark',
    description: 'Complete any island challenge on Hard difficulty.',
  },
];

export interface AppState {
  crystals: number;
  streakDays: number;
  longestStreak: number;
  lastActiveDate: string | null;
  exploredIslands: IslandSlug[];
  crystalsAwardedByGame: Partial<Record<GameId, boolean>>;
  sessions: SessionRecord[];
  mindfulnessCount: number;
  mindfulnessSeconds: number;
  achievements: Achievement[];
  settings: UserSettings;

  recordGameCompletion: (
    gameId: GameId,
    result: GameResult,
    difficulty?: Difficulty
  ) => { awardedCrystal: boolean; passed: boolean };
  recordPracticeCompletion: (
    extraGameId: ExtraGameId,
    islandSlug: IslandSlug,
    title: string,
    result: GameResult,
    difficulty?: Difficulty
  ) => void;
  recordShantiSession: (durationSeconds?: number) => { logged: boolean };
  updateSettings: (patch: Partial<UserSettings>) => void;
  resetDemoData: () => void;
}

export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function computeNextStreak(
  lastActiveDate: string | null,
  currentStreak: number,
  longestStreak: number,
  todayKey: string
): { nextStreak: number; nextLongest: number } {
  let nextStreak = currentStreak;
  if (lastActiveDate !== todayKey) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = getLocalDateKey(yesterday);
    nextStreak = lastActiveDate === yesterdayKey ? currentStreak + 1 : 1;
  }
  return {
    nextStreak,
    nextLongest: Math.max(longestStreak, nextStreak),
  };
}

function hasPassedCrystalThreshold(result: GameResult): boolean {
  if (result.accuracy !== undefined) {
    return result.accuracy >= CRYSTAL_PASS_ACCURACY;
  }
  return (result.score ?? 0) > 0;
}

function unlockAchievement(
  achievements: Achievement[],
  id: AchievementId,
  nowIso: string
): Achievement[] {
  return achievements.map((item) =>
    item.id === id && !item.unlockedAt ? { ...item, unlockedAt: nowIso } : item
  );
}

export function getKalpavrikshaStage(state: {
  crystals: number;
  sessions: SessionRecord[];
  mindfulnessCount: number;
}): { stage: number; label: string; progressPct: number } {
  const points =
    state.crystals * 2 + state.sessions.length + state.mindfulnessCount;
  const stage = Math.min(5, Math.floor(points / 3));
  const labels = [
    'Dormant Seed',
    'Awakening Sprout',
    'Young Sapling',
    'Luminous Canopy',
    'Radiant Blossoms',
    'Cosmic Kalpavriksha',
  ];
  return {
    stage,
    label: labels[stage],
    progressPct: Math.min(100, Math.round((points / 15) * 100)),
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      crystals: 0,
      streakDays: 0,
      longestStreak: 0,
      lastActiveDate: null,
      exploredIslands: [],
      crystalsAwardedByGame: {},
      sessions: [],
      mindfulnessCount: 0,
      mindfulnessSeconds: 0,
      achievements: INITIAL_ACHIEVEMENTS,
      settings: DEFAULT_SETTINGS,

      recordGameCompletion: (gameId, result, difficulty) => {
        const state = get();
        const gameMeta = GAMES[gameId];
        const islandSlug = gameMeta.islandSlug;
        const nowIso = new Date().toISOString();
        const today = getLocalDateKey();
        const chosenDifficulty = difficulty ?? state.settings.difficulty;

        const alreadyAwarded = Boolean(state.crystalsAwardedByGame[gameId]);
        const passed = hasPassedCrystalThreshold(result);
        const awardedCrystal = !alreadyAwarded && passed;

        const nextExplored = state.exploredIslands.includes(islandSlug)
          ? state.exploredIslands
          : [...state.exploredIslands, islandSlug];

        const { nextStreak, nextLongest } = computeNextStreak(
          state.lastActiveDate,
          state.streakDays,
          state.longestStreak,
          today
        );

        const nextCrystalsAwarded: Partial<Record<GameId, boolean>> =
          alreadyAwarded || awardedCrystal
            ? { ...state.crystalsAwardedByGame, [gameId]: true }
            : state.crystalsAwardedByGame;

        const session: SessionRecord = {
          id: `${gameId}-${Date.now()}`,
          gameId,
          islandSlug,
          difficulty: chosenDifficulty,
          score: result.score ?? 0,
          accuracy: result.accuracy,
          durationSeconds: result.durationSeconds,
          completedAt: nowIso,
        };

        const nextSessions = [session, ...state.sessions];
        const earnedCrystalsCount =
          Object.values(nextCrystalsAwarded).filter(Boolean).length;

        let nextAchievements = unlockAchievement(
          state.achievements,
          'first-game',
          nowIso
        );
        if (earnedCrystalsCount >= 5) {
          nextAchievements = unlockAchievement(
            nextAchievements,
            'all-islands-explored',
            nowIso
          );
        }
        if (nextStreak >= 3) {
          nextAchievements = unlockAchievement(
            nextAchievements,
            'streak-3',
            nowIso
          );
        }
        if (nextSessions.length + state.mindfulnessCount >= 5) {
          nextAchievements = unlockAchievement(
            nextAchievements,
            'steady-practitioner',
            nowIso
          );
        }
        if (chosenDifficulty === 'hard') {
          nextAchievements = unlockAchievement(
            nextAchievements,
            'deep-mastery',
            nowIso
          );
        }

        set({
          crystals: state.crystals + (awardedCrystal ? 1 : 0),
          streakDays: nextStreak,
          longestStreak: nextLongest,
          lastActiveDate: today,
          exploredIslands: nextExplored,
          crystalsAwardedByGame: nextCrystalsAwarded,
          sessions: nextSessions,
          achievements: nextAchievements,
        });

        return { awardedCrystal, passed };
      },

      recordPracticeCompletion: (
        extraGameId,
        islandSlug,
        title,
        result,
        difficulty
      ) => {
        const state = get();
        const nowIso = new Date().toISOString();
        const today = getLocalDateKey();
        const chosenDifficulty = difficulty ?? state.settings.difficulty;

        const nextExplored = state.exploredIslands.includes(islandSlug)
          ? state.exploredIslands
          : [...state.exploredIslands, islandSlug];

        const { nextStreak, nextLongest } = computeNextStreak(
          state.lastActiveDate,
          state.streakDays,
          state.longestStreak,
          today
        );

        const session: SessionRecord = {
          id: `${extraGameId}-${Date.now()}`,
          gameId: extraGameId,
          islandSlug,
          title,
          difficulty: chosenDifficulty,
          score: result.score ?? 0,
          accuracy: result.accuracy,
          durationSeconds: result.durationSeconds,
          completedAt: nowIso,
        };

        const nextSessions = [session, ...state.sessions];
        let nextAchievements = unlockAchievement(
          state.achievements,
          'first-game',
          nowIso
        );
        if (nextStreak >= 3) {
          nextAchievements = unlockAchievement(
            nextAchievements,
            'streak-3',
            nowIso
          );
        }
        if (nextSessions.length + state.mindfulnessCount >= 5) {
          nextAchievements = unlockAchievement(
            nextAchievements,
            'steady-practitioner',
            nowIso
          );
        }

        set({
          streakDays: nextStreak,
          longestStreak: nextLongest,
          lastActiveDate: today,
          exploredIslands: nextExplored,
          sessions: nextSessions,
          achievements: nextAchievements,
        });
      },

      recordShantiSession: (durationSeconds = 60) => {
        if (durationSeconds < MIN_MINDFULNESS_SECONDS) {
          return { logged: false };
        }
        const nowIso = new Date().toISOString();
        set((state) => {
          const nextCount = state.mindfulnessCount + 1;
          let nextAchievements = unlockAchievement(
            state.achievements,
            'shanti-pause',
            nowIso
          );
          if (state.sessions.length + nextCount >= 5) {
            nextAchievements = unlockAchievement(
              nextAchievements,
              'steady-practitioner',
              nowIso
            );
          }
          return {
            mindfulnessCount: nextCount,
            mindfulnessSeconds: state.mindfulnessSeconds + durationSeconds,
            achievements: nextAchievements,
          };
        });
        return { logged: true };
      },

      updateSettings: (patch) =>
        set((state) => ({
          settings: { ...state.settings, ...patch },
        })),

      resetDemoData: () => {
        try {
          if (typeof localStorage !== 'undefined') {
            localStorage.removeItem('yukti-checkins');
            localStorage.removeItem('yukti-checkin-skipped');
            localStorage.removeItem('yukti-spark');
          }
        } catch {}
        set({
          crystals: 0,
          streakDays: 0,
          longestStreak: 0,
          lastActiveDate: null,
          exploredIslands: [],
          crystalsAwardedByGame: {},
          sessions: [],
          mindfulnessCount: 0,
          mindfulnessSeconds: 0,
          achievements: INITIAL_ACHIEVEMENTS,
          settings: DEFAULT_SETTINGS,
        });
      },
    }),
    {
      name: 'gyannverse-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
