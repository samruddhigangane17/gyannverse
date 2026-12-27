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

const { useAppStore } = await import('../store/useAppStore');

beforeEach(() => {
  memoryStorage.clear();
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

test('recordShantiSession unlocks shanti-pause and resetDemoData clears progress', () => {
  useAppStore.getState().recordShantiSession();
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
