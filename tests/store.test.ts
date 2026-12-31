import assert from 'node:assert/strict';
import test, { beforeEach } from 'node:test';

// Provide an in-memory localStorage mock before importing Zustand persist store.
const memoryStorage = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: (key: string) => memoryStorage.get(key) ?? null,
    setItem: (key: string, value: string) => {
      memoryStorage.set(key, value);
    },
    removeItem: (key: string) => {
      memoryStorage.delete(key);
    },
    clear: () => {
      memoryStorage.clear();
    },
  },
  configurable: true,
});

const { useAppStore, getLocalDateKey } = await import('../store/useAppStore');
const { getAdaptiveRecommendation } = await import('../lib/adaptive/difficultyEngine');
const { XP_REWARDS, getLevelInfo } = await import('../lib/gamification/xp');
const { upsertLocalSeekerAccount, GUEST_USER_ID, DEMO_USER_ID } = await import('../lib/auth/seekerAccounts');

beforeEach(() => {
  memoryStorage.clear();
  useAppStore.getState().switchSeekerAccount(GUEST_USER_ID, '');
  useAppStore.getState().resetDemoData();
});

test('accessibility defaults: sound is off and reducedMotion/untimedMode start false', () => {
  const { settings } = useAppStore.getState();
  assert.equal(settings.soundEnabled, false);
  assert.equal(settings.difficulty, 'easy');
  assert.equal(settings.reducedMotion, false);
  assert.equal(settings.untimedMode, false);
});

test('crystal is awarded exactly once per game even when replayed', () => {
  const store = useAppStore.getState();

  const first = store.recordGameCompletion('emotion-match', {
    score: 100,
    accuracy: 100,
    durationSeconds: 30,
  });
  assert.equal(first.awardedCrystal, true);
  assert.equal(useAppStore.getState().crystals, 1);

  const replay = useAppStore.getState().recordGameCompletion('emotion-match', {
    score: 75,
    accuracy: 75,
    durationSeconds: 25,
  });
  assert.equal(replay.awardedCrystal, false);
  assert.equal(useAppStore.getState().crystals, 1);
  assert.equal(useAppStore.getState().sessions.length, 2);
});

test('completing all five games unlocks first-game and all-islands-explored achievements', () => {
  const gameIds = [
    'memory-garden',
    'logic-forge',
    'emotion-match',
    'focus-finder',
    'cosmic-shapes',
  ] as const;

  for (const id of gameIds) {
    useAppStore.getState().recordGameCompletion(id, {
      score: 80,
      accuracy: 80,
      durationSeconds: 20,
    });
  }

  const state = useAppStore.getState();
  assert.equal(state.crystals, 5);
  assert.equal(state.exploredIslands.length, 5);

  const firstGameBadge = state.achievements.find((a) => a.id === 'first-game');
  const explorerBadge = state.achievements.find(
    (a) => a.id === 'all-islands-explored'
  );
  assert.ok(firstGameBadge?.unlockedAt);
  assert.ok(explorerBadge?.unlockedAt);
});

test('scoring zero or below pass mark does not award a crystal', () => {
  const zeroRun = useAppStore.getState().recordGameCompletion('logic-forge', {
    score: 0,
    accuracy: 0,
    durationSeconds: 18,
  });
  assert.equal(zeroRun.passed, false);
  assert.equal(zeroRun.awardedCrystal, false);
  assert.equal(useAppStore.getState().crystals, 0);
  assert.equal(useAppStore.getState().crystalsAwardedByGame['logic-forge'], undefined);

  const lowRun = useAppStore.getState().recordGameCompletion('logic-forge', {
    score: 2,
    accuracy: 40,
    durationSeconds: 20,
  });
  assert.equal(lowRun.passed, false);
  assert.equal(lowRun.awardedCrystal, false);
  assert.equal(useAppStore.getState().crystals, 0);

  const passRun = useAppStore.getState().recordGameCompletion('logic-forge', {
    score: 4,
    accuracy: 80,
    durationSeconds: 25,
  });
  assert.equal(passRun.passed, true);
  assert.equal(passRun.awardedCrystal, true);
  assert.equal(useAppStore.getState().crystals, 1);
});

test('bonus extra games save under unique IDs without awarding main crystals', () => {
  useAppStore.getState().recordPracticeCompletion(
    'archers-choice',
    'agni',
    'The Archer’s Choice',
    { score: 6, accuracy: 100, durationSeconds: 32 },
    'medium'
  );
  const state = useAppStore.getState();
  assert.equal(state.crystals, 0);
  assert.equal(state.crystalsAwardedByGame['logic-forge'], undefined);
  assert.equal(state.sessions[0]?.gameId, 'archers-choice');
  assert.equal(state.lastActiveDate, getLocalDateKey());
});

test('recordShantiSession requires 30s minimum before logging and unlocking badge', () => {
  const tooShort = useAppStore.getState().recordShantiSession(10);
  assert.equal(tooShort.logged, false);
  assert.equal(useAppStore.getState().mindfulnessCount, 0);

  const valid = useAppStore.getState().recordShantiSession(60);
  assert.equal(valid.logged, true);
  const pauseBadge = useAppStore
    .getState()
    .achievements.find((a) => a.id === 'shanti-pause');
  assert.ok(pauseBadge?.unlockedAt);

  useAppStore.getState().resetDemoData();
  const resetState = useAppStore.getState();
  assert.equal(resetState.crystals, 0);
  assert.equal(resetState.sessions.length, 0);
  assert.equal(resetState.exploredIslands.length, 0);
  assert.equal(
    resetState.achievements.every((a) => a.unlockedAt === undefined),
    true
  );
});

test('adaptive difficulty never shifts on a single attempt and obeys 60-85% thresholds', () => {
  const store = useAppStore.getState();
  store.recordGameCompletion('memory-garden', {
    score: 95,
    accuracy: 95,
    durationSeconds: 30,
  }, 'easy');

  const single = getAdaptiveRecommendation(
    useAppStore.getState().sessions,
    ['memory-garden'],
    'easy'
  );
  assert.equal(single.action, 'insufficient-data');
  assert.equal(single.recommendedDifficulty, 'easy');

  useAppStore.getState().recordGameCompletion('memory-garden', {
    score: 92,
    accuracy: 92,
    durationSeconds: 28,
  }, 'easy');
  const twoHigh = getAdaptiveRecommendation(
    useAppStore.getState().sessions,
    ['memory-garden'],
    'easy'
  );
  assert.equal(twoHigh.action, 'step-up');
  assert.equal(twoHigh.recommendedDifficulty, 'medium');
});

test('XP rewards, baseline assessment, calmness shifts, and emotional reflections persist properly', () => {
  const res = useAppStore.getState().recordAssessment({
    id: 'a-1',
    completedAt: new Date().toISOString(),
    memoryScore: 80,
    memoryAccuracy: 80,
    memoryMaxSpan: 5,
    focusScore: 90,
    focusAccuracy: 90,
    focusHits: 6,
    focusMisses: 1,
    focusAvgResponseMs: 650,
    logicScore: 100,
    logicAccuracy: 100,
    logicDurationSec: 22,
    calmnessRating: 3,
    focusSelfRating: 4,
    recommendedRealm: 'prithvi',
    summaryNote: 'Balanced start.',
  });
  assert.equal(res.xpEarned, XP_REWARDS.BASELINE_ASSESSMENT);

  const shanti = useAppStore.getState().recordShantiSession(45, {
    activityId: 'breathe-lotus',
    activityTitle: 'Breathe with Lotus',
    beforeCalmness: 2,
    afterCalmness: 4,
  });
  assert.equal(shanti.logged, true);
  assert.equal(useAppStore.getState().mindfulnessSessions[0]?.beforeCalmness, 2);
  assert.equal(useAppStore.getState().mindfulnessSessions[0]?.afterCalmness, 4);

  const emo = useAppStore.getState().recordEmotionalReflection({
    currentEmotion: 'Calm',
    intensity: 2,
    chosenResponse: 'Take one quiet step',
    afterEmotion: 'Lighter & Clearer',
  });
  assert.equal(emo.xpEarned, XP_REWARDS.ACTIVITY_COMPLETE);

  const lvl = getLevelInfo(useAppStore.getState().xp);
  assert.ok(lvl.xp >= XP_REWARDS.BASELINE_ASSESSMENT + XP_REWARDS.ACTIVITY_COMPLETE * 2);
});

test('per-user account switching isolates Dashboard XP, crystals, and sessions cleanly', () => {
  const userA = upsertLocalSeekerAccount({ name: 'Samruddhi' });
  useAppStore.getState().switchSeekerAccount(userA.account.id, userA.account.name);
  useAppStore.getState().recordGameCompletion('memory-garden', {
    score: 90,
    accuracy: 90,
    durationSeconds: 25,
  });
  assert.equal(useAppStore.getState().crystals, 1);
  assert.ok(useAppStore.getState().xp >= XP_REWARDS.ACTIVITY_COMPLETE);

  // Switch to User B -> brand-new clean Dashboard
  const userB = upsertLocalSeekerAccount({ name: 'Aarav' });
  useAppStore.getState().switchSeekerAccount(userB.account.id, userB.account.name);
  assert.equal(useAppStore.getState().crystals, 0);
  assert.equal(useAppStore.getState().xp, 0);
  assert.equal(useAppStore.getState().sessions.length, 0);

  // Switch back to User A -> User A progress returns intact
  useAppStore.getState().switchSeekerAccount(userA.account.id, userA.account.name);
  assert.equal(useAppStore.getState().crystals, 1);
  assert.equal(useAppStore.getState().sessions.length, 1);
});

test('enterDemoSandbox loads rich isolated demo progress without altering guest or named seeker accounts', () => {
  const userA = upsertLocalSeekerAccount({ name: 'Samruddhi' });
  useAppStore.getState().switchSeekerAccount(userA.account.id, userA.account.name);
  assert.equal(useAppStore.getState().crystals, 0);

  useAppStore.getState().enterDemoSandbox();
  const demo = useAppStore.getState();
  assert.equal(demo.activeUserId, DEMO_USER_ID);
  assert.equal(demo.crystals, 3);
  assert.equal(demo.assessments.length, 2);
  assert.equal(demo.sessions.length, 5);
  assert.ok(demo.xp >= 265);

  // Switching back to Samruddhi or guest preserves clean separation
  useAppStore.getState().switchSeekerAccount(userA.account.id, userA.account.name);
  assert.equal(useAppStore.getState().crystals, 0);
  assert.equal(useAppStore.getState().assessments.length, 0);

  useAppStore.getState().switchSeekerAccount(GUEST_USER_ID, '');
  assert.equal(useAppStore.getState().crystals, 0);
});
