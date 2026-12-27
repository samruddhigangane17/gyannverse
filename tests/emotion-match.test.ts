import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildEmotionMatchResult,
  evaluateChoice,
  selectScenariosForDifficulty,
} from '../games/emotion-match/engine';
import { EMOTION_SCENARIOS } from '../games/emotion-match/scenarios';
import { GAMES, ISLANDS, getGameById, getIslandBySlug } from '../lib/data/islands';

test('selectScenariosForDifficulty returns expected round counts per difficulty', () => {
  assert.equal(selectScenariosForDifficulty('easy').length, 4);
  assert.equal(selectScenariosForDifficulty('medium').length, 5);
  assert.equal(selectScenariosForDifficulty('hard').length, 6);
});

test('every Emotion Match scenario has a valid bestChoiceId and non-clinical wording', () => {
  const bannedTerms = ['diagnose', 'diagnosis', 'cure', 'treat ', 'brain score'];

  for (const scenario of EMOTION_SCENARIOS) {
    assert.ok(
      scenario.choices.some((choice) => choice.id === scenario.bestChoiceId),
      `Scenario "${scenario.id}" is missing bestChoiceId in choices`
    );

    const combinedText = `${scenario.title} ${scenario.prompt} ${scenario.reflectionNote}`.toLowerCase();
    for (const term of bannedTerms) {
      assert.equal(
        combinedText.includes(term),
        false,
        `Scenario "${scenario.id}" should not contain "${term}"`
      );
    }
  }
});

test('evaluateChoice and buildEmotionMatchResult follow GameProps result shape', () => {
  const scenario = EMOTION_SCENARIOS[0];
  const bestEval = evaluateChoice(scenario, scenario.bestChoiceId);
  assert.equal(bestEval.isBestFit, true);
  assert.equal(bestEval.pointsEarned, 25);

  const otherChoice = scenario.choices.find(
    (choice) => choice.id !== scenario.bestChoiceId
  );
  assert.ok(otherChoice);
  const altEval = evaluateChoice(scenario, otherChoice.id);
  assert.equal(altEval.isBestFit, false);
  assert.equal(altEval.pointsEarned, 10);

  const result = buildEmotionMatchResult({
    bestFitCount: 3,
    totalRounds: 4,
    score: 85,
    startedAtMs: 1000,
    endedAtMs: 16000,
  });
  assert.deepEqual(result, {
    score: 85,
    accuracy: 75,
    durationSeconds: 15,
  });
});

test('Panchabhoomi island and game registry matches Jal -> Emotion Match (M1)', () => {
  assert.equal(ISLANDS.length, 5);
  const jal = getIslandBySlug('jal');
  assert.ok(jal);
  assert.equal(jal.gameId, 'emotion-match');
  assert.equal(jal.owner, 'M1');

  const game = getGameById('emotion-match');
  assert.ok(game);
  assert.equal(game.islandSlug, 'jal');
  assert.equal(Object.keys(GAMES).length, 5);
});
