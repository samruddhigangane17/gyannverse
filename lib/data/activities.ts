import type { IslandSlug, RealmActivitySpec } from '@/types';

export const REALM_SKILLS_SUMMARY: Record<
  IslandSlug,
  { realmTitle: string; objectives: string[] }
> = {
  prithvi: {
    realmTitle: 'Prithvi · Memory Realm',
    objectives: ['Working memory', 'Recall', 'Pattern recognition'],
  },
  jal: {
    realmTitle: 'Jal · Emotional Awareness Realm',
    objectives: [
      'Emotional awareness',
      'Emotion identification',
      'Emotional responses',
      'Self-reflection',
    ],
  },
  agni: {
    realmTitle: 'Agni · Logic Realm',
    objectives: [
      'Logical reasoning',
      'Problem-solving',
      'Decision-making',
      'Cognitive flexibility',
    ],
  },
  vayu: {
    realmTitle: 'Vayu · Focus Realm',
    objectives: [
      'Attention',
      'Concentration',
      'Distraction control',
      'Sustained attention',
    ],
  },
  akash: {
    realmTitle: 'Akash · Mindfulness & Creativity Realm',
    objectives: [
      'Mindfulness',
      'Self-awareness',
      'Creativity',
      'Mental rehearsal',
    ],
  },
};

export const REALM_ACTIVITIES: RealmActivitySpec[] = [
  // PRITHVI – MEMORY REALM
  {
    id: 'memory-garden',
    islandSlug: 'prithvi',
    title: 'Memory Garden',
    skill: 'Working memory & symbol recall',
    objective:
      'Hold glowing botanical symbols in short-term memory, recall ordered sequences, and match garden pairs cleanly.',
    instructions:
      'First watch and repeat the glowing symbol sequence, then flip matching pairs on the garden grid using mouse or Arrow keys + Enter.',
    difficulty: 'Adaptive (Easy · Medium · Hard)',
    estimatedDuration: '2–3 min',
    href: '/play/memory-garden',
    isPrimaryCrystal: true,
    gameId: 'memory-garden',
  },
  {
    id: 'sequence-recall',
    islandSlug: 'prithvi',
    title: 'Vrindavan Echoes (Glowing Lanterns)',
    skill: 'Sequence recall & auditory memory',
    objective:
      'Strengthen sequential recall by echoing glowing lotus lanterns in exact order as sequence length grows.',
    instructions:
      'Watch the glowing lanterns illuminate in order, then tap them back cleanly.',
    difficulty: 'Progressive (Levels 1–3)',
    estimatedDuration: '1–2 min',
    href: '/island/prithvi/vrindavan-echoes',
    gameId: 'vrindavan-echoes',
  },
  {
    id: 'pattern-recognition',
    islandSlug: 'prithvi',
    title: 'Kurukshetra Path (Pattern Grid)',
    skill: 'Spatial pattern recognition',
    objective:
      'Reproduce sacred spatial path geometry from memory after brief observation.',
    instructions:
      'Study the illuminated stone tiles on the grid, then retrace the hidden pattern cleanly.',
    difficulty: 'Progressive (Levels 1–3)',
    estimatedDuration: '1–2 min',
    href: '/island/prithvi/kurukshetra-path',
    gameId: 'kurukshetra-path',
  },

  // JAL – EMOTIONAL AWARENESS REALM
  {
    id: 'emotion-ocean',
    islandSlug: 'jal',
    title: 'Emotion Ocean',
    skill: 'Emotion identification & self-reflection',
    objective:
      'Recognize layered feelings in everyday moments, explore constructive responses, and record private reflections.',
    instructions:
      'Move through Emotion Identification, Emotional Response Selection, and Emotional Reflection at your own pace.',
    difficulty: 'Self-paced',
    estimatedDuration: '3–4 min',
    href: '/emotion-ocean',
    gameId: 'emotion-ocean',
  },
  {
    id: 'emotional-scenarios',
    islandSlug: 'jal',
    title: 'Emotional Scenarios',
    skill: 'Emotion recognition & empathy',
    objective:
      'Read everyday student and interpersonal situations and recognize grounded emotional perspectives.',
    instructions:
      'Read each scenario carefully and pick the response that notices feelings clearly before reacting.',
    difficulty: 'Adaptive (Easy · Medium · Hard)',
    estimatedDuration: '2–3 min',
    href: '/play/emotion-match',
    isPrimaryCrystal: true,
    gameId: 'emotion-match',
  },
  {
    id: 'response-selection',
    islandSlug: 'jal',
    title: 'Response Selection',
    skill: 'Balanced emotional responses',
    objective:
      'Practice choosing constructive next steps under social stress or workload pressure.',
    instructions:
      'Compare reactive vs grounded responses in Reframe Studio, or balance real priorities on the Monsoon Ferry.',
    difficulty: 'Progressive (Levels 1–3)',
    estimatedDuration: '2 min',
    href: '/island/jal/monsoon-ferryman',
    gameId: 'monsoon-ferryman',
  },

  // AGNI – LOGIC REALM
  {
    id: 'logic-forge',
    islandSlug: 'agni',
    title: 'Logic Forge',
    skill: 'Logical reasoning & number patterns',
    objective:
      'Analyze rules, numerical progressions, and structured clues to reach valid conclusions.',
    instructions:
      'Inspect the sequence or deductive rule and select the option that completes the logic cleanly.',
    difficulty: 'Adaptive (Easy · Medium · Hard)',
    estimatedDuration: '2–3 min',
    href: '/play/logic-forge',
    isPrimaryCrystal: true,
    gameId: 'logic-forge',
  },
  {
    id: 'decision-lab',
    islandSlug: 'agni',
    title: 'Decision Lab',
    skill: 'Problem-solving & consequence evaluation',
    objective:
      'Compare competing options, examine downstream consequences, and articulate clear reasoning.',
    instructions:
      'Inspect each dilemma, weigh short-term vs long-term outcomes, select a course of action, and log your takeaway.',
    difficulty: 'Reflective Scenarios',
    estimatedDuration: '3 min',
    href: '/island/agni/decision-lab',
    gameId: 'decision-lab',
  },
  {
    id: 'rule-switch',
    islandSlug: 'agni',
    title: 'Rule Switch Challenge',
    skill: 'Cognitive flexibility & set shifting',
    objective:
      'Adapt quickly when sorting rules change from colour to shape and track pre- vs post-switch accuracy and timing.',
    instructions:
      'Sort glowing sigils by Colour during Block 1, then immediately adapt when the rule banner switches to Shape.',
    difficulty: 'Timed Flexibility (or Untimed)',
    estimatedDuration: '2 min',
    href: '/island/agni/rule-switch',
    gameId: 'rule-switch',
  },

  // VAYU – FOCUS REALM
  {
    id: 'focus-finder',
    islandSlug: 'vayu',
    title: 'Focus Finder',
    skill: 'Selective visual attention',
    objective:
      'Locate exact target sky sigils amidst visually similar distractors while tracking reaction speed.',
    instructions:
      'Check the target glyph at top right and select all matching instances across the grid without rushing misses.',
    difficulty: 'Adaptive (Easy · Medium · Hard)',
    estimatedDuration: '2–3 min',
    href: '/play/focus-finder',
    isPrimaryCrystal: true,
    gameId: 'focus-finder',
  },
  {
    id: 'distraction-control',
    islandSlug: 'vayu',
    title: 'The Chariot’s Reins (Distraction Control)',
    skill: 'Inhibition & impulse filtering',
    objective:
      'Respond steadily to true sky signals while pausing on tempting distractors.',
    instructions:
      'Tap only when the designated lotus signal appears and resist distracting decoys.',
    difficulty: 'Progressive (Levels 1–3)',
    estimatedDuration: '2 min',
    href: '/island/vayu/chariots-reins',
    gameId: 'chariots-reins',
  },
  {
    id: 'attention-training',
    islandSlug: 'vayu',
    title: 'Flute’s Stillness (Lantern Breath)',
    skill: 'Sustained attention endurance',
    objective:
      'Breathe with the expanding lantern and tap steadily at peak calm glow without zoning out.',
    instructions:
      'Watch the glowing lantern expand gently and tap calmly at its fullest peak.',
    difficulty: 'Progressive (Levels 1–3)',
    estimatedDuration: '2 min',
    href: '/island/vayu/flutes-stillness',
    gameId: 'flutes-stillness',
  },

  // AKASH – MINDFULNESS AND CREATIVITY REALM
  {
    id: 'guided-breathing',
    islandSlug: 'akash',
    title: 'Guided Breathing',
    skill: 'Mindfulness & self-awareness',
    objective:
      'Settle nervous tension through unhurried visual Lotus breathing with before-and-after calmness reflection.',
    instructions:
      'Choose your natural pace, rate current calmness (optional), follow the expanding Lotus gently, and record how you feel afterward.',
    difficulty: 'Self-paced (No forced breath holding)',
    estimatedDuration: '1–3 min',
    href: '/shanti?activity=breathe-lotus',
  },
  {
    id: 'creative-thinking-studio',
    islandSlug: 'akash',
    title: 'Creative Thinking Studio',
    skill: 'Divergent creativity & idea variety',
    objective:
      'Generate multiple distinct, playful ideas across open-ended prompts without fear of a single rigid answer.',
    instructions:
      'Submit 2–4 distinct ideas for each prompt using quick tags or your own words; YUKTI reflects fluency and category variety.',
    difficulty: 'Open-ended',
    estimatedDuration: '2–3 min',
    href: '/island/akash/creative-thinking-studio',
    gameId: 'creative-thinking-studio',
  },
  {
    id: 'mental-rehearsal',
    islandSlug: 'akash',
    title: 'Mental Rehearsal & Spatial Play',
    skill: 'Mental rehearsal & spatial imagination',
    objective:
      'Rehearse an upcoming challenge calmly step-by-step, or train mental rotation in Cosmic Shapes.',
    instructions:
      'Walk through the 4-step calm visualization script, or enter Cosmic Shapes to align rotating constellations.',
    difficulty: 'Guided / Adaptive',
    estimatedDuration: '2–3 min',
    href: '/island/akash/mental-rehearsal',
    gameId: 'mental-rehearsal',
  },
  {
    id: 'cosmic-shapes',
    islandSlug: 'akash',
    title: 'Cosmic Shapes',
    skill: 'Spatial reasoning & mental rotation',
    objective:
      'Mentally rotate geometric constellations and recognize mirrored/rotated star patterns accurately.',
    instructions:
      'Use Rotate buttons or Left/Right arrow keys until your prism matches the target orientation, then press Align Star.',
    difficulty: 'Adaptive (Easy · Medium · Hard)',
    estimatedDuration: '2–3 min',
    href: '/play/cosmic-shapes',
    isPrimaryCrystal: true,
    gameId: 'cosmic-shapes',
  },
];

export function getActivitiesForIsland(slug: IslandSlug): RealmActivitySpec[] {
  return REALM_ACTIVITIES.filter((a) => a.islandSlug === slug);
}
