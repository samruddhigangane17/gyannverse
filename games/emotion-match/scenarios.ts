import type { Difficulty } from '@/types';

export interface EmotionChoice {
  id: string;
  label: string;
  toneTag: string;
}

export interface EmotionScenario {
  id: string;
  minDifficulty: Difficulty;
  title: string;
  prompt: string;
  choices: EmotionChoice[];
  bestChoiceId: string;
  reflectionNote: string;
}

export const EMOTION_SCENARIOS: EmotionScenario[] = [
  {
    id: 'quiet-pride',
    minDifficulty: 'easy',
    title: 'Shared Effort',
    prompt:
      'After weeks of steady practice, your team presents smoothly and a teammate thanks you for keeping things calm.',
    choices: [
      { id: 'gratitude', label: 'Warmth & Gratitude', toneTag: 'Grounded' },
      { id: 'impatience', label: 'Impatience', toneTag: 'Restless' },
      { id: 'hesitation', label: 'Hesitation', toneTag: 'Uncertain' },
    ],
    bestChoiceId: 'gratitude',
    reflectionNote:
      'Appreciation after shared effort often brings a steady sense of warmth and gratitude.',
  },
  {
    id: 'unplanned-change',
    minDifficulty: 'easy',
    title: 'Sudden Plan Shift',
    prompt:
      'Right before a presentation, the schedule changes and you need to adjust your notes on the spot.',
    choices: [
      { id: 'overwhelmed', label: 'Flustered / Overloaded', toneTag: 'Tense' },
      { id: 'boredom', label: 'Boredom', toneTag: 'Low energy' },
      { id: 'nostalgia', label: 'Nostalgia', toneTag: 'Reflective' },
    ],
    bestChoiceId: 'overwhelmed',
    reflectionNote:
      'Last-minute shifts can momentarily crowd attention—naming that overload makes it easier to pause and reset.',
  },
  {
    id: 'quiet-morning',
    minDifficulty: 'easy',
    title: 'Morning Stillness',
    prompt:
      'You sit by a window with a cup of tea before checking any messages, listening to rain outside.',
    choices: [
      { id: 'contentment', label: 'Calm Contentment', toneTag: 'Peaceful' },
      { id: 'frustration', label: 'Frustration', toneTag: 'Agitated' },
      { id: 'envy', label: 'Envy', toneTag: 'Comparison' },
    ],
    bestChoiceId: 'contentment',
    reflectionNote:
      'Unrushed quiet moments give the mind room to notice simple contentment.',
  },
  {
    id: 'missed-detail',
    minDifficulty: 'easy',
    title: 'Small Mistake',
    prompt:
      'You spot a minor typo in a document you just shared and wish you had caught it five minutes earlier.',
    choices: [
      { id: 'self-critical', label: 'Mild Self-Frustration', toneTag: 'Tense' },
      { id: 'amusement', label: 'Lighthearted Amusement', toneTag: 'Playful' },
      { id: 'indifference', label: 'Complete Indifference', toneTag: 'Detached' },
    ],
    bestChoiceId: 'self-critical',
    reflectionNote:
      'Caring about your work can trigger brief self-frustration; a kind correction usually resolves it quickly.',
  },
  {
    id: 'friend-milestone',
    minDifficulty: 'medium',
    title: 'Mixed News',
    prompt:
      'A close friend shares exciting news about a role you also hoped for. You want to cheer for them while feeling a quiet sting.',
    choices: [
      { id: 'bittersweet', label: 'Happy for them, yet wistful', toneTag: 'Mixed' },
      { id: 'apathy', label: 'Apathy', toneTag: 'Neutral' },
      { id: 'relief', label: 'Pure Relief', toneTag: 'Ease' },
      { id: 'delight', label: 'Uncomplicated Delight', toneTag: 'Bright' },
    ],
    bestChoiceId: 'bittersweet',
    reflectionNote:
      'Two feelings—genuine care for a friend and personal disappointment—can exist side by side without cancelling each other.',
  },
  {
    id: 'unclear-feedback',
    minDifficulty: 'medium',
    title: 'Vague Review',
    prompt:
      'Someone leaves a one-line comment on your draft: "Needs more clarity." You are unsure which section confused them.',
    choices: [
      { id: 'uncertain', label: 'Unsure & Seeking Clarity', toneTag: 'Curious' },
      { id: 'triumph', label: 'Triumph', toneTag: 'High' },
      { id: 'serenity', label: 'Serenity', toneTag: 'Still' },
      { id: 'nostalgia', label: 'Nostalgia', toneTag: 'Past' },
    ],
    bestChoiceId: 'uncertain',
    reflectionNote:
      'Recognizing uncertainty turns vague criticism into a practical question: "Which part can I clarify?"',
  },
  {
    id: 'long-project-finish',
    minDifficulty: 'hard',
    title: 'Crossing the Finish Line',
    prompt:
      'You finally close the last task of a demanding week. Instead of excitement, your shoulders just drop.',
    choices: [
      { id: 'drained-relief', label: 'Quiet Relief & Fatigue', toneTag: 'Exhale' },
      { id: 'restless-urgency', label: 'Urgent Restlessness', toneTag: 'Driven' },
      { id: 'playful-awe', label: 'Playful Awe', toneTag: 'Wonder' },
      { id: 'embarrassment', label: 'Embarrassment', toneTag: 'Guarded' },
    ],
    bestChoiceId: 'drained-relief',
    reflectionNote:
      'After sustained effort, relief often arrives softly as fatigue rather than celebration—resting fits that moment.',
  },
  {
    id: 'supportive-response',
    minDifficulty: 'hard',
    title: 'Choosing a Response',
    prompt:
      'A teammate sounds tense before a deadline and snaps over a small question. What response matches calm Jal awareness?',
    choices: [
      {
        id: 'steady-checkin',
        label: 'Acknowledge the rush and offer one concrete step',
        toneTag: 'Steady',
      },
      {
        id: 'mirror-tension',
        label: 'Match their urgency with sharper questions',
        toneTag: 'Reactive',
      },
      {
        id: 'silent-withdrawal',
        label: 'Avoid replying until the next day',
        toneTag: 'Distant',
      },
      {
        id: 'dismiss-feeling',
        label: 'Tell them there is nothing to stress about',
        toneTag: 'Minimizing',
      },
    ],
    bestChoiceId: 'steady-checkin',
    reflectionNote:
      'Like water adapting around stone, acknowledging pressure without amplifying it keeps collaboration steady.',
  },
];
