import type {
  EmotionalReflectionRecord,
  GameId,
  IslandSlug,
  MindfulnessSessionRecord,
  SessionRecord,
} from '@/types';

/** Configurable XP values per competition specification */
export const XP_REWARDS = {
  ACTIVITY_COMPLETE: 20,
  DAILY_CHALLENGE: 30,
  REALM_MILESTONE: 100,
  BASELINE_ASSESSMENT: 25,
} as const;

export interface LevelInfo {
  level: number;
  title: string;
  xp: number;
  currentLevelFloorXp: number;
  nextLevelXp: number;
  progressPct: number;
}

const LEVEL_THRESHOLDS = [
  { level: 1, minXp: 0, title: 'Initiate of Stillness' },
  { level: 2, minXp: 100, title: 'Panch Tatva Seeker' },
  { level: 3, minXp: 250, title: 'Elemental Explorer' },
  { level: 4, minXp: 450, title: 'Calm Navigator' },
  { level: 5, minXp: 700, title: 'Mindful Weaver' },
  { level: 6, minXp: 1000, title: 'Keeper of Balance' },
  { level: 7, minXp: 1400, title: 'Kalpavriksha Guardian' },
];

export function getLevelInfo(xp: number): LevelInfo {
  const safeXp = Math.max(0, Math.round(xp));
  let current = LEVEL_THRESHOLDS[0];
  let next = LEVEL_THRESHOLDS[1];

  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (safeXp >= LEVEL_THRESHOLDS[i].minXp) {
      current = LEVEL_THRESHOLDS[i];
      next = LEVEL_THRESHOLDS[i + 1] ?? {
        level: current.level + 1,
        minXp: current.minXp + 400,
        title: current.title,
      };
    }
  }

  const span = Math.max(1, next.minXp - current.minXp);
  const progressPct = Math.min(
    100,
    Math.round(((safeXp - current.minXp) / span) * 100)
  );

  return {
    level: current.level,
    title: current.title,
    xp: safeXp,
    currentLevelFloorXp: current.minXp,
    nextLevelXp: next.minXp,
    progressPct,
  };
}

export interface RealmRestorationStatus {
  slug: IslandSlug;
  restorationPct: number;
  completedActivities: number;
  milestoneTarget: number;
  milestoneReached: boolean;
  label: string;
}

const REALM_PRIMARY_GAME: Record<IslandSlug, GameId> = {
  prithvi: 'memory-garden',
  jal: 'emotion-match',
  agni: 'logic-forge',
  vayu: 'focus-finder',
  akash: 'cosmic-shapes',
};

export function getRealmRestoration(
  slug: IslandSlug,
  ctx: {
    sessions: SessionRecord[];
    crystalsAwardedByGame: Partial<Record<GameId, boolean>>;
    mindfulnessSessions: MindfulnessSessionRecord[];
    emotionalCheckins: EmotionalReflectionRecord[];
  }
): RealmRestorationStatus {
  const realmSessions = ctx.sessions.filter((s) => s.islandSlug === slug);
  const hasCrystal = Boolean(ctx.crystalsAwardedByGame[REALM_PRIMARY_GAME[slug]]);
  let activityUnits = realmSessions.length;

  if (slug === 'jal') {
    activityUnits += ctx.emotionalCheckins.length;
  } else if (slug === 'akash') {
    activityUnits += ctx.mindfulnessSessions.length;
  }

  const distinctActivities = new Set<string>(realmSessions.map((s) => s.gameId));
  if (slug === 'jal' && ctx.emotionalCheckins.length > 0) {
    distinctActivities.add('emotion-ocean');
  }
  if (slug === 'akash' && ctx.mindfulnessSessions.length > 0) {
    distinctActivities.add('guided-breathing');
  }

  const score =
    (hasCrystal ? 40 : 0) +
    Math.min(3, distinctActivities.size) * 15 +
    Math.min(3, activityUnits) * 5;
  const restorationPct = Math.min(100, score);
  const milestoneTarget = 3;
  const milestoneReached =
    hasCrystal && activityUnits >= milestoneTarget;

  const label =
    restorationPct >= 90
      ? 'Fully Restored'
      : restorationPct >= 55
      ? 'Awakening Glow'
      : restorationPct > 0
      ? 'Taking Root'
      : 'Quiet Mist';

  return {
    slug,
    restorationPct,
    completedActivities: activityUnits,
    milestoneTarget,
    milestoneReached,
    label,
  };
}
