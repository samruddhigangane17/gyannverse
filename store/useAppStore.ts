'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type {
  Achievement,
  AchievementId,
  Difficulty,
  GameId,
  GameResult,
  IslandSlug,
  SessionRecord,
  UserSettings,
} from '@/types';
import { GAMES } from '@/lib/data/islands';

const DEFAULT_SETTINGS: UserSettings = {
  soundEnabled: false, // Accessibility rule: sound off by default
  difficulty: 'easy',
  reducedMotion: false,
  untimedMode: false,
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
];

export interface AppState {
  crystals: number;
  streakDays: number;
  lastActiveDate: string | null;
  exploredIslands: IslandSlug[];
  crystalsAwardedByGame: Partial<Record<GameId, boolean>>;
  sessions: SessionRecord[];
  achievements: Achievement[];
  settings: UserSettings;

  recordGameCompletion: (
    gameId: GameId,
    result: GameResult,
    difficulty?: Difficulty
  ) => { awardedCrystal: boolean };
  recordShantiSession: () => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  resetDemoData: () => void;
}

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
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

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      crystals: 0,
      streakDays: 0,
      lastActiveDate: null,
      exploredIslands: [],
      crystalsAwardedByGame: {},
      sessions: [],
      achievements: INITIAL_ACHIEVEMENTS,
      settings: DEFAULT_SETTINGS,

      recordGameCompletion: (gameId, result, difficulty) => {
        const state = get();
        const gameMeta = GAMES[gameId];
        const islandSlug = gameMeta.islandSlug;
        const nowIso = new Date().toISOString();
        const today = getTodayIsoDate();

        const alreadyAwarded = Boolean(state.crystalsAwardedByGame[gameId]);
        const awardedCrystal = !alreadyAwarded;

        const nextExplored = state.exploredIslands.includes(islandSlug)
          ? state.exploredIslands
          : [...state.exploredIslands, islandSlug];

        let nextStreak = state.streakDays;

        if (state.lastActiveDate !== today) {
          const yesterday = new Date();
          yesterday.setUTCDate(yesterday.getUTCDate() - 1);
          const yesterdayString = yesterday.toISOString().slice(0, 10);

          nextStreak =
            state.lastActiveDate === yesterdayString
              ? state.streakDays + 1
              : 1;
        }

        const session: SessionRecord = {
          id: `${gameId}-${Date.now()}`,
          gameId,
          islandSlug,
          difficulty: difficulty ?? state.settings.difficulty,
          score: result.score ?? 0,
          accuracy: result.accuracy,
          durationSeconds: result.durationSeconds,
          completedAt: nowIso,
        };

        let nextAchievements = unlockAchievement(
          state.achievements,
          'first-game',
          nowIso
        );
        if (nextExplored.length >= 5) {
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

        set({
          crystals: state.crystals + (awardedCrystal ? 1 : 0),
          streakDays: nextStreak,
          lastActiveDate: today,
          exploredIslands: nextExplored,
          crystalsAwardedByGame: {
            ...state.crystalsAwardedByGame,
            [gameId]: true,
          },
          sessions: [session, ...state.sessions],
          achievements: nextAchievements,
        });

        return { awardedCrystal };
      },

      recordShantiSession: () => {
        const nowIso = new Date().toISOString();
        set((state) => ({
          achievements: unlockAchievement(
            state.achievements,
            'shanti-pause',
            nowIso
          ),
        }));
      },

      updateSettings: (patch) =>
        set((state) => ({
          settings: { ...state.settings, ...patch },
        })),

      resetDemoData: () =>
        set({
          crystals: 0,
          streakDays: 0,
          lastActiveDate: null,
          exploredIslands: [],
          crystalsAwardedByGame: {},
          sessions: [],
          achievements: INITIAL_ACHIEVEMENTS,
          settings: DEFAULT_SETTINGS,
        }),
    }),
    {
      name: 'gyannverse-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
