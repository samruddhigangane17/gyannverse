'use client';

import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import type {
  Achievement,
  AchievementId,
  BaselineAssessmentResult,
  Difficulty,
  EmotionalReflectionRecord,
  ExtraGameId,
  GameId,
  GameResult,
  IslandSlug,
  MindfulnessSessionRecord,
  SessionRecord,
  ShantiActivityId,
  UserSettings,
} from '@/types';
import {
  DEMO_USER_ID,
  getActiveUserId,
  getUserStorageKey,
  GUEST_USER_ID,
  setActiveUserId,
  upsertLocalSeekerAccount,
} from '@/lib/auth/seekerAccounts';
import { GAMES } from '@/lib/data/islands';
import { getDailyElementQuest } from '@/lib/data/dailyQuest';
import { getRealmRestoration, XP_REWARDS } from '@/lib/gamification/xp';
import { scheduleAutoCloudSync } from '@/lib/supabase/syncAdapter';

const perUserStorage: StateStorage = {
  getItem: () => {
    if (typeof localStorage === 'undefined') return null;
    try {
      return localStorage.getItem(getUserStorageKey('gyannverse-storage'));
    } catch {
      return null;
    }
  },
  setItem: (_name, value) => {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(getUserStorageKey('gyannverse-storage'), value);
    } catch {}
  },
  removeItem: () => {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.removeItem(getUserStorageKey('gyannverse-storage'));
    } catch {}
  },
};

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
  {
    id: 'memory-master',
    title: 'Memory Master',
    description: 'Complete 2 Prithvi memory activities with steady recall.',
  },
  {
    id: 'focus-guardian',
    title: 'Focus Guardian',
    description: 'Complete 2 Vayu focus challenges cleanly.',
  },
  {
    id: 'logic-explorer',
    title: 'Logic Explorer',
    description: 'Complete 2 Agni logic, decision, or rule-switch activities.',
  },
  {
    id: 'emotional-awareness',
    title: 'Emotional Awareness',
    description: 'Complete an Emotion Match or Emotion Ocean reflection on Jal.',
  },
  {
    id: 'mindfulness-seeker',
    title: 'Mindfulness Seeker',
    description: 'Complete a guided breathing or calmness pause in Shanti Sthal.',
  },
  {
    id: 'creative-thinker',
    title: 'Creative Thinker',
    description: 'Complete a creativity, mental rehearsal, or Cosmic Shapes activity.',
  },
  {
    id: 'five-realms-explorer',
    title: 'Five Realms Explorer',
    description: 'Complete at least one activity across all five elemental realms.',
  },
];

export interface ShantiSessionMeta {
  activityId?: ShantiActivityId;
  activityTitle?: string;
  beforeCalmness?: number | null;
  afterCalmness?: number | null;
}

export interface AppState {
  activeUserId: string;
  crystals: number;
  xp: number;
  streakDays: number;
  longestStreak: number;
  lastActiveDate: string | null;
  exploredIslands: IslandSlug[];
  crystalsAwardedByGame: Partial<Record<GameId, boolean>>;
  realmMilestonesAwarded: Partial<Record<IslandSlug, boolean>>;
  dailyChallengeDates: string[];
  sessions: SessionRecord[];
  assessments: BaselineAssessmentResult[];
  mindfulnessSessions: MindfulnessSessionRecord[];
  emotionalCheckins: EmotionalReflectionRecord[];
  mindfulnessCount: number;
  mindfulnessSeconds: number;
  achievements: Achievement[];
  settings: UserSettings;

  switchSeekerAccount: (userId: string, seekerName?: string) => void;
  enterDemoSandbox: () => void;

  recordGameCompletion: (
    gameId: GameId,
    result: GameResult,
    difficulty?: Difficulty
  ) => { awardedCrystal: boolean; passed: boolean; xpEarned: number };
  recordPracticeCompletion: (
    extraGameId: ExtraGameId,
    islandSlug: IslandSlug,
    title: string,
    result: GameResult,
    difficulty?: Difficulty
  ) => { xpEarned: number };
  recordShantiSession: (
    durationSeconds?: number,
    meta?: ShantiSessionMeta
  ) => { logged: boolean; xpEarned: number };
  recordAssessment: (assessment: BaselineAssessmentResult) => { xpEarned: number };
  recordEmotionalReflection: (
    entry: Omit<EmotionalReflectionRecord, 'id' | 'completedAt'>
  ) => { xpEarned: number };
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

function evaluateSharedAchievements(
  base: Achievement[],
  ctx: {
    nowIso: string;
    sessions: SessionRecord[];
    crystalsAwardedByGame: Partial<Record<GameId, boolean>>;
    exploredIslands: IslandSlug[];
    mindfulnessCount: number;
    emotionalCheckins: EmotionalReflectionRecord[];
    streak: number;
    latestDifficulty?: Difficulty;
  }
): Achievement[] {
  let next = [...base];
  const { nowIso } = ctx;

  if (ctx.sessions.length >= 1) {
    next = unlockAchievement(next, 'first-game', nowIso);
  }
  const earnedCrystalsCount = Object.values(ctx.crystalsAwardedByGame).filter(
    Boolean
  ).length;
  if (earnedCrystalsCount >= 5) {
    next = unlockAchievement(next, 'all-islands-explored', nowIso);
  }
  if (ctx.exploredIslands.length >= 5) {
    next = unlockAchievement(next, 'five-realms-explorer', nowIso);
  }
  if (ctx.mindfulnessCount >= 1) {
    next = unlockAchievement(next, 'shanti-pause', nowIso);
    next = unlockAchievement(next, 'mindfulness-seeker', nowIso);
  }
  if (ctx.streak >= 3) {
    next = unlockAchievement(next, 'streak-3', nowIso);
  }
  if (ctx.sessions.length + ctx.mindfulnessCount >= 5) {
    next = unlockAchievement(next, 'steady-practitioner', nowIso);
  }
  if (ctx.latestDifficulty === 'hard') {
    next = unlockAchievement(next, 'deep-mastery', nowIso);
  }

  const prithviCount = ctx.sessions.filter(
    (s) => s.islandSlug === 'prithvi' && (s.accuracy ?? 0) >= 60
  ).length;
  if (prithviCount >= 2) {
    next = unlockAchievement(next, 'memory-master', nowIso);
  }

  const vayuCount = ctx.sessions.filter(
    (s) => s.islandSlug === 'vayu' && (s.accuracy ?? 0) >= 60
  ).length;
  if (vayuCount >= 2) {
    next = unlockAchievement(next, 'focus-guardian', nowIso);
  }

  const agniCount = ctx.sessions.filter((s) => s.islandSlug === 'agni').length;
  if (agniCount >= 2) {
    next = unlockAchievement(next, 'logic-explorer', nowIso);
  }

  if (
    ctx.emotionalCheckins.length >= 1 ||
    ctx.sessions.some((s) => s.islandSlug === 'jal')
  ) {
    next = unlockAchievement(next, 'emotional-awareness', nowIso);
  }

  if (
    ctx.sessions.some(
      (s) =>
        s.islandSlug === 'akash' ||
        s.gameId === 'creative-thinking-studio' ||
        s.gameId === 'mental-rehearsal' ||
        s.gameId === 'cosmic-shapes'
    )
  ) {
    next = unlockAchievement(next, 'creative-thinker', nowIso);
  }

  return next;
}

function getSkillLabel(gameId: GameId | ExtraGameId, islandSlug: IslandSlug): string {
  if (gameId in GAMES) {
    return GAMES[gameId as GameId].cognitiveFocus;
  }
  switch (islandSlug) {
    case 'prithvi':
      return 'Memory & pattern recall';
    case 'jal':
      return 'Emotional awareness & balance';
    case 'agni':
      return 'Logic, decisions & flexibility';
    case 'vayu':
      return 'Focus & distraction control';
    case 'akash':
      return 'Mindfulness & creative thinking';
  }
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
      activeUserId: GUEST_USER_ID,
      crystals: 0,
      xp: 0,
      streakDays: 0,
      longestStreak: 0,
      lastActiveDate: null,
      exploredIslands: [],
      crystalsAwardedByGame: {},
      realmMilestonesAwarded: {},
      dailyChallengeDates: [],
      sessions: [],
      assessments: [],
      mindfulnessSessions: [],
      emotionalCheckins: [],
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
          userId: getActiveUserId(),
          gameId,
          islandSlug,
          cognitiveSkill: gameMeta.cognitiveFocus,
          title: gameMeta.title,
          difficulty: chosenDifficulty,
          score: result.score ?? 0,
          correctAnswers: result.correctAnswers,
          totalQuestions: result.totalQuestions,
          accuracy: result.accuracy,
          attempts: result.attempts,
          avgResponseTimeMs: result.avgResponseTimeMs,
          durationSeconds: result.durationSeconds,
          completionStatus: result.completionStatus ?? 'completed',
          completedAt: nowIso,
        };

        const nextSessions = [session, ...state.sessions];

        // Award XP: Activity (20) + Daily Challenge (30 once per day) + Realm Milestone (100 once per realm)
        let xpEarned = XP_REWARDS.ACTIVITY_COMPLETE;
        const todayQuest = getDailyElementQuest();
        let nextDailyDates = state.dailyChallengeDates;
        if (
          islandSlug === todayQuest.slug &&
          !nextDailyDates.includes(todayQuest.dateKey)
        ) {
          xpEarned += XP_REWARDS.DAILY_CHALLENGE;
          nextDailyDates = [todayQuest.dateKey, ...nextDailyDates].slice(0, 30);
        }

        const realmStatus = getRealmRestoration(islandSlug, {
          sessions: nextSessions,
          crystalsAwardedByGame: nextCrystalsAwarded,
          mindfulnessSessions: state.mindfulnessSessions,
          emotionalCheckins: state.emotionalCheckins,
        });
        let nextMilestones = state.realmMilestonesAwarded;
        if (realmStatus.milestoneReached && !nextMilestones[islandSlug]) {
          xpEarned += XP_REWARDS.REALM_MILESTONE;
          nextMilestones = { ...nextMilestones, [islandSlug]: true };
        }

        const nextAchievements = evaluateSharedAchievements(state.achievements, {
          nowIso,
          sessions: nextSessions,
          crystalsAwardedByGame: nextCrystalsAwarded,
          exploredIslands: nextExplored,
          mindfulnessCount: state.mindfulnessCount,
          emotionalCheckins: state.emotionalCheckins,
          streak: nextStreak,
          latestDifficulty: chosenDifficulty,
        });

        set({
          crystals: state.crystals + (awardedCrystal ? 1 : 0),
          xp: state.xp + xpEarned,
          streakDays: nextStreak,
          longestStreak: nextLongest,
          lastActiveDate: today,
          exploredIslands: nextExplored,
          crystalsAwardedByGame: nextCrystalsAwarded,
          realmMilestonesAwarded: nextMilestones,
          dailyChallengeDates: nextDailyDates,
          sessions: nextSessions,
          achievements: nextAchievements,
        });

        scheduleAutoCloudSync(session);
        return { awardedCrystal, passed, xpEarned };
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
          userId: getActiveUserId(),
          gameId: extraGameId,
          islandSlug,
          cognitiveSkill: getSkillLabel(extraGameId, islandSlug),
          title,
          difficulty: chosenDifficulty,
          score: result.score ?? 0,
          correctAnswers: result.correctAnswers,
          totalQuestions: result.totalQuestions,
          accuracy: result.accuracy,
          attempts: result.attempts,
          avgResponseTimeMs: result.avgResponseTimeMs,
          durationSeconds: result.durationSeconds,
          completionStatus: result.completionStatus ?? 'completed',
          completedAt: nowIso,
        };

        const nextSessions = [session, ...state.sessions];
        let xpEarned = XP_REWARDS.ACTIVITY_COMPLETE;

        const todayQuest = getDailyElementQuest();
        let nextDailyDates = state.dailyChallengeDates;
        if (
          islandSlug === todayQuest.slug &&
          !nextDailyDates.includes(todayQuest.dateKey)
        ) {
          xpEarned += XP_REWARDS.DAILY_CHALLENGE;
          nextDailyDates = [todayQuest.dateKey, ...nextDailyDates].slice(0, 30);
        }

        const realmStatus = getRealmRestoration(islandSlug, {
          sessions: nextSessions,
          crystalsAwardedByGame: state.crystalsAwardedByGame,
          mindfulnessSessions: state.mindfulnessSessions,
          emotionalCheckins: state.emotionalCheckins,
        });
        let nextMilestones = state.realmMilestonesAwarded;
        if (realmStatus.milestoneReached && !nextMilestones[islandSlug]) {
          xpEarned += XP_REWARDS.REALM_MILESTONE;
          nextMilestones = { ...nextMilestones, [islandSlug]: true };
        }

        const nextAchievements = evaluateSharedAchievements(state.achievements, {
          nowIso,
          sessions: nextSessions,
          crystalsAwardedByGame: state.crystalsAwardedByGame,
          exploredIslands: nextExplored,
          mindfulnessCount: state.mindfulnessCount,
          emotionalCheckins: state.emotionalCheckins,
          streak: nextStreak,
          latestDifficulty: chosenDifficulty,
        });

        set({
          xp: state.xp + xpEarned,
          streakDays: nextStreak,
          longestStreak: nextLongest,
          lastActiveDate: today,
          exploredIslands: nextExplored,
          realmMilestonesAwarded: nextMilestones,
          dailyChallengeDates: nextDailyDates,
          sessions: nextSessions,
          achievements: nextAchievements,
        });

        scheduleAutoCloudSync(session);
        return { xpEarned };
      },

      recordShantiSession: (durationSeconds = 60, meta) => {
        if (durationSeconds < MIN_MINDFULNESS_SECONDS) {
          return { logged: false, xpEarned: 0 };
        }
        const nowIso = new Date().toISOString();
        const today = getLocalDateKey();
        const xpEarned = XP_REWARDS.ACTIVITY_COMPLETE;

        set((state) => {
          const nextCount = state.mindfulnessCount + 1;
          const nextExplored = state.exploredIslands.includes('akash')
            ? state.exploredIslands
            : [...state.exploredIslands, 'akash' as IslandSlug];
          const { nextStreak, nextLongest } = computeNextStreak(
            state.lastActiveDate,
            state.streakDays,
            state.longestStreak,
            today
          );

          const entry: MindfulnessSessionRecord = {
            id: `shanti-${Date.now()}`,
            userId: getActiveUserId(),
            activityId: meta?.activityId ?? 'breathe-lotus',
            activityTitle: meta?.activityTitle ?? 'Mindful Sanctuary Session',
            durationSeconds,
            beforeCalmness: meta?.beforeCalmness ?? null,
            afterCalmness: meta?.afterCalmness ?? null,
            completedAt: nowIso,
          };
          const nextMindfulnessSessions = [entry, ...state.mindfulnessSessions].slice(0, 60);

          const nextAchievements = evaluateSharedAchievements(state.achievements, {
            nowIso,
            sessions: state.sessions,
            crystalsAwardedByGame: state.crystalsAwardedByGame,
            exploredIslands: nextExplored,
            mindfulnessCount: nextCount,
            emotionalCheckins: state.emotionalCheckins,
            streak: nextStreak,
          });

          return {
            xp: state.xp + xpEarned,
            streakDays: nextStreak,
            longestStreak: nextLongest,
            lastActiveDate: today,
            exploredIslands: nextExplored,
            mindfulnessCount: nextCount,
            mindfulnessSeconds: state.mindfulnessSeconds + durationSeconds,
            mindfulnessSessions: nextMindfulnessSessions,
            achievements: nextAchievements,
          };
        });
        scheduleAutoCloudSync();
        return { logged: true, xpEarned };
      },

      recordAssessment: (assessment) => {
        const xpEarned = XP_REWARDS.BASELINE_ASSESSMENT;
        const today = getLocalDateKey();
        const uid = getActiveUserId();
        set((state) => {
          const { nextStreak, nextLongest } = computeNextStreak(
            state.lastActiveDate,
            state.streakDays,
            state.longestStreak,
            today
          );
          return {
            xp: state.xp + xpEarned,
            streakDays: nextStreak,
            longestStreak: nextLongest,
            lastActiveDate: today,
            assessments: [...state.assessments, { ...assessment, userId: uid }],
          };
        });
        scheduleAutoCloudSync();
        return { xpEarned };
      },

      recordEmotionalReflection: (entry) => {
        const xpEarned = XP_REWARDS.ACTIVITY_COMPLETE;
        const nowIso = new Date().toISOString();
        const today = getLocalDateKey();
        set((state) => {
          const nextCheckin: EmotionalReflectionRecord = {
            ...entry,
            id: `emo-${Date.now()}`,
            userId: getActiveUserId(),
            completedAt: nowIso,
          };
          const nextCheckins = [nextCheckin, ...state.emotionalCheckins].slice(0, 60);
          const nextExplored = state.exploredIslands.includes('jal')
            ? state.exploredIslands
            : [...state.exploredIslands, 'jal' as IslandSlug];
          const { nextStreak, nextLongest } = computeNextStreak(
            state.lastActiveDate,
            state.streakDays,
            state.longestStreak,
            today
          );

          const nextAchievements = evaluateSharedAchievements(state.achievements, {
            nowIso,
            sessions: state.sessions,
            crystalsAwardedByGame: state.crystalsAwardedByGame,
            exploredIslands: nextExplored,
            mindfulnessCount: state.mindfulnessCount,
            emotionalCheckins: nextCheckins,
            streak: nextStreak,
          });

          return {
            xp: state.xp + xpEarned,
            streakDays: nextStreak,
            longestStreak: nextLongest,
            lastActiveDate: today,
            exploredIslands: nextExplored,
            emotionalCheckins: nextCheckins,
            achievements: nextAchievements,
          };
        });
        scheduleAutoCloudSync();
        return { xpEarned };
      },

      updateSettings: (patch) => {
        set((state) => ({
          settings: { ...state.settings, ...patch },
        }));
        scheduleAutoCloudSync();
      },

      switchSeekerAccount: (userId, seekerName) => {
        const nextId = userId.trim() || GUEST_USER_ID;
        setActiveUserId(nextId);

        let restoredState: Partial<AppState> | null = null;
        try {
          if (typeof localStorage !== 'undefined') {
            const raw = localStorage.getItem(
              getUserStorageKey('gyannverse-storage', nextId)
            );
            if (raw) {
              const parsed = JSON.parse(raw) as { state?: Partial<AppState> };
              if (parsed && parsed.state && typeof parsed.state === 'object') {
                restoredState = parsed.state;
              }
            }
          }
        } catch {}

        const blankState = {
          activeUserId: nextId,
          crystals: 0,
          xp: 0,
          streakDays: 0,
          longestStreak: 0,
          lastActiveDate: null as string | null,
          exploredIslands: [] as IslandSlug[],
          crystalsAwardedByGame: {} as Partial<Record<GameId, boolean>>,
          realmMilestonesAwarded: {} as Partial<Record<IslandSlug, boolean>>,
          dailyChallengeDates: [] as string[],
          sessions: [] as SessionRecord[],
          assessments: [] as BaselineAssessmentResult[],
          mindfulnessSessions: [] as MindfulnessSessionRecord[],
          emotionalCheckins: [] as EmotionalReflectionRecord[],
          mindfulnessCount: 0,
          mindfulnessSeconds: 0,
          achievements: INITIAL_ACHIEVEMENTS,
          settings: {
            ...DEFAULT_SETTINGS,
            seekerName: seekerName?.trim() || '',
          },
        };

        if (restoredState) {
          set({
            ...blankState,
            ...restoredState,
            activeUserId: nextId,
            settings: {
              ...DEFAULT_SETTINGS,
              ...(restoredState.settings ?? {}),
              seekerName:
                restoredState.settings?.seekerName?.trim() ||
                seekerName?.trim() ||
                '',
            },
          });
        } else {
          set(blankState);
        }
      },

      enterDemoSandbox: () => {
        const now = Date.now();
        const isoDaysAgo = (days: number) =>
          new Date(now - days * 86_400_000).toISOString();
        const todayKey = getLocalDateKey();

        upsertLocalSeekerAccount({
          name: 'Demo Explorer',
          idOverride: DEMO_USER_ID,
        });
        setActiveUserId(DEMO_USER_ID);

        const sampleAssessments: BaselineAssessmentResult[] = [
          {
            id: 'demo-baseline-1',
            userId: DEMO_USER_ID,
            completedAt: isoDaysAgo(4),
            memoryScore: 75,
            memoryAccuracy: 75,
            memoryMaxSpan: 4,
            focusScore: 83,
            focusAccuracy: 83,
            focusHits: 6,
            focusMisses: 1,
            focusAvgResponseMs: 1180,
            logicScore: 67,
            logicAccuracy: 67,
            logicDurationSec: 28,
            emotionSelected: 'Curious',
            emotionalAwarenessRating: 3,
            calmnessRating: 3,
            focusSelfRating: 3,
            recommendedRealm: 'agni',
            summaryNote:
              'Baseline snapshot recorded cleanly. Agni Logic & Vayu Focus are ready to explore.',
          },
          {
            id: 'demo-followup-2',
            userId: DEMO_USER_ID,
            completedAt: isoDaysAgo(0),
            memoryScore: 88,
            memoryAccuracy: 88,
            memoryMaxSpan: 5,
            focusScore: 92,
            focusAccuracy: 92,
            focusHits: 6,
            focusMisses: 0,
            focusAvgResponseMs: 840,
            logicScore: 100,
            logicAccuracy: 100,
            logicDurationSec: 21,
            emotionSelected: 'Calm',
            emotionalAwarenessRating: 5,
            calmnessRating: 4,
            focusSelfRating: 5,
            recommendedRealm: 'akash',
            summaryNote:
              'Follow-up practice shows steady familiarity across Memory, Focus, and Logic.',
          },
        ];

        const sampleSessions: SessionRecord[] = [
          {
            id: 'demo-s1',
            userId: DEMO_USER_ID,
            gameId: 'memory-garden',
            islandSlug: 'prithvi',
            cognitiveSkill: 'Working & visual memory',
            title: 'Memory Garden',
            difficulty: 'medium',
            score: 88,
            correctAnswers: 8,
            totalQuestions: 9,
            accuracy: 89,
            attempts: 9,
            avgResponseTimeMs: 920,
            durationSeconds: 74,
            completionStatus: 'completed',
            completedAt: isoDaysAgo(0),
          },
          {
            id: 'demo-s2',
            userId: DEMO_USER_ID,
            gameId: 'rule-switch',
            islandSlug: 'agni',
            cognitiveSkill: 'Logic, decisions & flexibility',
            title: 'Rule Switch Challenge',
            difficulty: 'medium',
            score: 92,
            correctAnswers: 11,
            totalQuestions: 12,
            accuracy: 92,
            attempts: 12,
            avgResponseTimeMs: 790,
            durationSeconds: 52,
            completionStatus: 'completed',
            completedAt: isoDaysAgo(1),
          },
          {
            id: 'demo-s3',
            userId: DEMO_USER_ID,
            gameId: 'emotion-match',
            islandSlug: 'jal',
            cognitiveSkill: 'Emotional awareness & empathy',
            title: 'Emotion Match',
            difficulty: 'easy',
            score: 90,
            correctAnswers: 4,
            totalQuestions: 4,
            accuracy: 100,
            attempts: 4,
            avgResponseTimeMs: 1450,
            durationSeconds: 65,
            completionStatus: 'completed',
            completedAt: isoDaysAgo(2),
          },
          {
            id: 'demo-s4',
            userId: DEMO_USER_ID,
            gameId: 'logic-forge',
            islandSlug: 'agni',
            cognitiveSkill: 'Structured reasoning',
            title: 'Logic Forge',
            difficulty: 'easy',
            score: 80,
            correctAnswers: 4,
            totalQuestions: 5,
            accuracy: 80,
            attempts: 5,
            avgResponseTimeMs: 1320,
            durationSeconds: 58,
            completionStatus: 'completed',
            completedAt: isoDaysAgo(2),
          },
          {
            id: 'demo-s5',
            userId: DEMO_USER_ID,
            gameId: 'monsoon-ferryman',
            islandSlug: 'jal',
            cognitiveSkill: 'Emotional awareness & balance',
            title: 'Monsoon Ferryman',
            difficulty: 'easy',
            score: 100,
            correctAnswers: 4,
            totalQuestions: 4,
            accuracy: 100,
            attempts: 4,
            durationSeconds: 68,
            completionStatus: 'completed',
            completedAt: isoDaysAgo(3),
          },
        ];

        const sampleMindfulness: MindfulnessSessionRecord[] = [
          {
            id: 'demo-m1',
            userId: DEMO_USER_ID,
            activityId: 'breathe-lotus',
            activityTitle: 'Breathe with Lotus',
            durationSeconds: 65,
            beforeCalmness: 2,
            afterCalmness: 4,
            completedAt: isoDaysAgo(0),
          },
        ];

        const sampleReflections: EmotionalReflectionRecord[] = [
          {
            id: 'demo-e1',
            userId: DEMO_USER_ID,
            currentEmotion: 'Calm',
            intensity: 3,
            chosenResponse: 'Pause, take one slow exhale, and tackle one sub-task',
            afterEmotion: 'Lighter & Clearer',
            completedAt: isoDaysAgo(1),
          },
        ];

        const unlockedIds: AchievementId[] = [
          'first-game',
          'shanti-pause',
          'mindfulness-seeker',
          'streak-3',
          'steady-practitioner',
          'logic-explorer',
          'emotional-awareness',
        ];

        set({
          activeUserId: DEMO_USER_ID,
          crystals: 3,
          xp: 265,
          streakDays: 4,
          longestStreak: 4,
          lastActiveDate: todayKey,
          exploredIslands: ['prithvi', 'jal', 'agni', 'akash'],
          crystalsAwardedByGame: {
            'memory-garden': true,
            'emotion-match': true,
            'logic-forge': true,
          },
          realmMilestonesAwarded: { agni: true },
          dailyChallengeDates: [todayKey],
          sessions: sampleSessions,
          assessments: sampleAssessments,
          mindfulnessSessions: sampleMindfulness,
          emotionalCheckins: sampleReflections,
          mindfulnessCount: 1,
          mindfulnessSeconds: 65,
          achievements: INITIAL_ACHIEVEMENTS.map((a) =>
            unlockedIds.includes(a.id) ? { ...a, unlockedAt: isoDaysAgo(1) } : a
          ),
          settings: {
            ...DEFAULT_SETTINGS,
            seekerName: 'Demo Explorer',
            guardianElement: 'prithvi',
          },
        });
      },

      resetDemoData: () => {
        try {
          if (typeof localStorage !== 'undefined') {
            localStorage.removeItem(getUserStorageKey('yukti-checkins'));
            localStorage.removeItem(getUserStorageKey('yukti-checkin-skipped'));
            localStorage.removeItem(getUserStorageKey('yukti-spark'));
            localStorage.removeItem('yukti-assessment-skipped');
          }
        } catch {}
        set((state) => ({
          crystals: 0,
          xp: 0,
          streakDays: 0,
          longestStreak: 0,
          lastActiveDate: null,
          exploredIslands: [],
          crystalsAwardedByGame: {},
          realmMilestonesAwarded: {},
          dailyChallengeDates: [],
          sessions: [],
          assessments: [],
          mindfulnessSessions: [],
          emotionalCheckins: [],
          mindfulnessCount: 0,
          mindfulnessSeconds: 0,
          achievements: INITIAL_ACHIEVEMENTS,
          settings: {
            ...DEFAULT_SETTINGS,
            seekerName: state.settings.seekerName ?? '',
          },
        }));
      },
    }),
    {
      name: 'gyannverse-storage',
      storage: createJSONStorage(() => perUserStorage),
    }
  )
);
