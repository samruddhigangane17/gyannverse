export interface VideoLink {
  label: string;
  url: string;
}

export interface BiologicalDriver {
  id: 'exercise' | 'sleep' | 'single-task';
  title: string;
  subtitle: string;
  summary: string;
  dailyCue: string;
  checkLabel: string;
  accentHex: string;
  videos?: VideoLink[];
}

export interface NeuralExerciseItem {
  id: string;
  title: string;
  badge: string;
  summary: string;
  howToPractice: string;
  yuktiHref: string;
  yuktiLabel: string;
  accentHex: string;
  videos?: VideoLink[];
}

export interface ImmediateAnchorOption {
  id: 'reading-drill' | 'breath-anchor';
  title: string;
  durationLabel: string;
  summary: string;
  launchHref: string;
  launchLabel: string;
}

export const FOUNDATIONAL_DRIVERS: BiologicalDriver[] = [
  {
    id: 'exercise',
    title: 'Aerobic Exercise',
    subtitle: 'The Neurochemical Primer',
    summary:
      'Regular physical movement boosts brain chemicals that build neural connections, eases tension, and primes the prefrontal cortex for steady focus.',
    dailyCue:
      'Aim for ~2.5 hours of aerobic movement weekly, or take a brisk 20-minute walk right before a deep focus block.',
    checkLabel: 'Completed movement or a 20-min walk today',
    accentHex: '#4ADE80',
    videos: [
      { label: '20-min beginner walk', url: 'https://www.youtube.com/watch?v=IA9yH2994vY' },
      { label: 'Low-impact aerobics, 20 min', url: 'https://www.youtube.com/watch?v=Zq8_bscMqac' },
      { label: 'Gentle walk, 20 min', url: 'https://www.youtube.com/watch?v=TCsmCYbKzoY' },
    ],
  },
  {
    id: 'sleep',
    title: 'Quality Sleep (7–8 Hours)',
    subtitle: 'Overnight Cognitive Recovery',
    summary:
      'Consistent restorative rest clears metabolic waste proteins, balances stress hormones, and sharpens your ability to filter irrelevant distractions.',
    dailyCue:
      'Keep a steady sleep/wake rhythm and power down bright screens one hour before resting.',
    checkLabel: 'Protected 7–8h rest & screen-free wind-down',
    accentHex: '#38BDF8',
  },
  {
    id: 'single-task',
    title: 'Eliminate Context Switching',
    subtitle: 'Protect Your Filtering System',
    summary:
      'Notification hopping and multitasking train the mind to chase quick novelty loops. Working single-task in full screen removes the trigger.',
    dailyCue:
      'Place your phone in another room during study or practice blocks and keep one uncluttered tab open.',
    checkLabel: 'Phone away · single-task workspace ready',
    accentHex: '#F59E0B',
  },
];

export const NEURAL_EXERCISES: NeuralExerciseItem[] = [
  {
    id: 'meta-awareness',
    title: 'The 5-Minute Meta-Awareness Drill',
    badge: 'Attention Monitoring',
    summary:
      'Recommended by Harvard-affiliated neuropsychologists to strengthen your mind’s noticing network during deep study.',
    howToPractice:
      'Read a physical book or dense text for 30 minutes with a gentle chime every 5 minutes. At each chime ask: "Was my mind wandering?" If yes, calmly return to the page.',
    yuktiHref: '/shanti?activity=meta-awareness',
    yuktiLabel: 'Open 5-Min Chime Drill in Shanti Sthal',
    accentHex: '#D8B978',
  },
  {
    id: 'focused-meditation',
    title: 'Focused-Attention Meditation',
    badge: 'Breath Anchoring',
    summary:
      'Anchoring attention gently on the breath trains sustained stillness and strengthens attentional control networks over time.',
    howToPractice:
      'Start with 2 to 5 quiet minutes a day and expand gradually as your comfort with stillness grows.',
    yuktiHref: '/shanti?activity=one-minute-pause&mins=2',
    yuktiLabel: 'Start 2–5 Min Breath Timer',
    accentHex: '#2DD4BF',
    videos: [
      { label: '5-min mindful breathing', url: 'https://www.youtube.com/watch?v=wnHZV5-UZwM' },
      { label: 'Trataka (skip if you have epilepsy or an eye condition)', url: 'https://m.youtube.com/watch?v=QGdFzD8uccw' },
    ],
  },
  {
    id: 'deep-reading',
    title: 'Single-Task Immersion (Deep Reading)',
    badge: 'Linear Processing',
    summary:
      'Sustained 30–60 minute reading without hyperlinks or pop-ups invites deep linear comprehension instead of rapid skimming.',
    howToPractice:
      'Pair an offline book or printed chapter with full-screen stillness and our gentle check-in chime timer.',
    yuktiHref: '/shanti?activity=meta-awareness',
    yuktiLabel: 'Set 30-Min Immersion Timer',
    accentHex: '#60A5FA',
  },
  {
    id: 'cognitive-challenge',
    title: 'High-Challenge Cognitive Training',
    badge: 'Spatial · Logic · Strategy',
    summary:
      'Activities that stay optimally challenging—neither effortless nor overwhelming—exercise working memory, mental rotation, logic, and impulse control.',
    howToPractice:
      'Train across YUKTI realms at Medium or Hard pace: Logic Forge (reasoning), Cosmic Shapes (mental rotation), Memory Garden (pattern recall), and Focus Finder (visual filtering).',
    yuktiHref: '/world',
    yuktiLabel: 'Explore Five Elemental Challenges',
    accentHex: '#C084FC',
    videos: [
      { label: 'Brain gym warm-up, 3 min', url: 'https://www.youtube.com/watch?v=O5ChXC-rHLE' },
      { label: 'Brain gym hand moves', url: 'https://www.youtube.com/watch?v=AWvS1_lES9Y' },
    ],
  },
  {
    id: 'visualization',
    title: 'Detailed Visualization',
    badge: 'Executive Clarity',
    summary:
      'Forming crisp mental imagery of upcoming work or spatial relationships helps organize complex information and deliberate decisions.',
    howToPractice:
      'Before beginning a task, close your eyes for 30 seconds and picture the scene, first action, and calm completion.',
    yuktiHref: '#visualization-studio',
    yuktiLabel: 'Practice Guided Visualization Below',
    accentHex: '#F97316',
    videos: [
      { label: '5-min guided visualisation', url: 'https://www.youtube.com/watch?v=xCi0MRxaaCE' },
    ],
  },
];

export const IMMEDIATE_ANCHORS: ImmediateAnchorOption[] = [
  {
    id: 'reading-drill',
    title: '30-Min Deep Reading + 5-Min Meta-Awareness Chimes',
    durationLabel: '30m Block',
    summary:
      'Chimes softly every 5 minutes so you can check whether attention drifted and return calmly to your book.',
    launchHref: '/shanti?activity=meta-awareness',
    launchLabel: 'Launch 30-Min Chime Drill',
  },
  {
    id: 'breath-anchor',
    title: '5-Min Focused-Attention Breath Anchor',
    durationLabel: '5m Pause',
    summary:
      'Sit comfortably beside the Moonlight Lotus Pond, rest your focus on breathing, and build consistency day by day.',
    launchHref: '/shanti?activity=one-minute-pause&mins=5',
    launchLabel: 'Launch 5-Min Breath Pause',
  },
];
