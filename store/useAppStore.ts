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
  ) => { awardedCrystal: boolean };
  recordShantiSession: (durationSeconds?: number) => void;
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
        const today = getTodayIsoDate();
        const chosenDifficulty = difficulty ?? state.settings.difficulty;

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

        const nextLongest = Math.max(state.longestStreak, nextStreak);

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
          crystalsAwardedByGame: {
            ...state.crystalsAwardedByGame,
            [gameId]: true,
          },
          sessions: nextSessions,
          achievements: nextAchievements,
        });

        return { awardedCrystal };
      },

      recordShantiSession: (durationSeconds = 60) => {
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
