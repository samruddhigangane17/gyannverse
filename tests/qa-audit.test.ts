import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { PUZZLES } from '../games/logic-forge/puzzles';

const BANNED_CLINICAL_TERMS = [
  'diagnose',
  'diagnosis',
  'cure',
  'brain score',
  'treat anxiety',
  'treat depression',
];

test('Logic Forge puzzles have valid answers in options across all difficulties', () => {
  for (const tier of ['easy', 'medium', 'hard'] as const) {
    assert.ok(PUZZLES[tier].length >= 5, `${tier} should have at least 5 puzzles`);
    for (const puzzle of PUZZLES[tier]) {
      assert.ok(
        puzzle.options.includes(puzzle.answer),
        `Answer "${puzzle.answer}" missing from options for "${puzzle.question}"`
      );
      const text = `${puzzle.question} ${puzzle.explain}`.toLowerCase();
      for (const term of BANNED_CLINICAL_TERMS) {
        assert.equal(text.includes(term), false, `Unexpected clinical term "${term}"`);
      }
    }
  }
});

test('GameShell registers all five Panch Tatva games behind GameProps', () => {
  const shellSource = readFileSync(
    path.join(process.cwd(), 'components/games/GameShell.tsx'),
    'utf8'
  );
  for (const id of [
    'memory-garden',
    'emotion-match',
    'logic-forge',
    'focus-finder',
    'cosmic-shapes',
  ]) {
    assert.match(shellSource, new RegExp(`'${id}':`));
  }
});

test('Dashboard avoids nested <main> and broken /shanti-sthal link', () => {
  const dashSource = readFileSync(
    path.join(process.cwd(), 'app/dashboard/page.tsx'),
    'utf8'
  );
  assert.equal(dashSource.includes('<main'), false);
  assert.equal(dashSource.includes('/shanti-sthal'), false);
});

test('Krishna mentor drawer, CheckIn, Shanti, and Profile follow safety and opt-out rules', () => {
  const krishnaSource = readFileSync(
    path.join(process.cwd(), 'components/krishna/KrishnaMentorDrawer.tsx'),
    'utf8'
  );
  const checkInSource = readFileSync(
    path.join(process.cwd(), 'app/check-in/page.tsx'),
    'utf8'
  );
  const shantiSource = readFileSync(
    path.join(process.cwd(), 'components/shanti/ShantiSanctuary.tsx'),
    'utf8'
  );
  const profileSource = readFileSync(
    path.join(process.cwd(), 'app/profile/page.tsx'),
    'utf8'
  );

  assert.match(checkInSource, /Skip/);
  assert.match(checkInSource, /not a clinical or IQ score/i);
  assert.match(profileSource, /resetDemoData/);

  for (const source of [krishnaSource, checkInSource, shantiSource, profileSource]) {
    const lower = source.toLowerCase();
    for (const term of BANNED_CLINICAL_TERMS) {
      assert.equal(lower.includes(term), false, `Unexpected clinical term "${term}"`);
    }
  }
});

test('Focus Guide follows non-clinical wording and includes drivers and exercises', () => {
  const focusData = readFileSync(
    path.join(process.cwd(), 'lib/data/focusGuide.ts'),
    'utf8'
  );
  const focusPage = readFileSync(
    path.join(process.cwd(), 'app/focus-guide/page.tsx'),
    'utf8'
  );
  for (const source of [focusData, focusPage]) {
    const lower = source.toLowerCase();
    for (const term of BANNED_CLINICAL_TERMS) {
      assert.equal(lower.includes(term), false, `Unexpected clinical term "${term}"`);
    }
  }
  assert.match(focusData, /The 5-Minute Meta-Awareness Drill/);
  assert.match(focusData, /Quality Sleep \(7–8 Hours\)/);
});

test('Monsoon Ferryman is registered on Jal without banned clinical terms and keeps bonus completion separate', () => {
  const indexSource = readFileSync(
    path.join(process.cwd(), 'games/core/index.ts'),
    'utf8'
  );
  const ferrySource = readFileSync(
    path.join(process.cwd(), 'games/core/MonsoonFerryman.tsx'),
    'utf8'
  );
  assert.match(indexSource, /id: 'monsoon-ferryman', island: 'jal'/);
  assert.match(ferrySource, /recordPracticeCompletion\(\s*'monsoon-ferryman'/);
  const lower = ferrySource.toLowerCase();
  for (const term of BANNED_CLINICAL_TERMS) {
    assert.equal(lower.includes(term), false, `Unexpected clinical term "${term}"`);
  }
});

test('Track 2 modules (/assessment, /emotion-ocean, /science, /tour, DecisionLab, RuleSwitch, CreativeStudio) stay non-clinical', () => {
  const paths = [
    'components/assessment/BaselineAssessment.tsx',
    'components/jal/EmotionOceanHub.tsx',
    'app/science/page.tsx',
    'app/tour/page.tsx',
    'app/offline/page.tsx',
    'components/pwa/OfflineManager.tsx',
    'components/tour/YuktiGuidedTour.tsx',
    'components/games/PreGameQuickGuide.tsx',
    'games/core/DecisionLab.tsx',
    'games/core/RuleSwitchChallenge.tsx',
    'games/core/CreativeThinkingStudio.tsx',
    'games/core/MentalRehearsal.tsx',
  ];
  for (const rel of paths) {
    const src = readFileSync(path.join(process.cwd(), rel), 'utf8').toLowerCase();
    for (const term of BANNED_CLINICAL_TERMS) {
      assert.equal(src.includes(term), false, `Banned clinical term "${term}" in ${rel}`);
    }
  }
});
