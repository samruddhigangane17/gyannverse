import type { ShantiActivityId } from '@/types';

export type ShantiMoodId =
  | 'happy'
  | 'calm'
  | 'anxious'
  | 'sad'
  | 'angry'
  | 'stressed';

export interface MoodGuidance {
  id: ShantiMoodId;
  label: string;
  accentHex: string;
  glowGradient: string;
  krishnaOpening: string;
  saarTitle: string;
  saarSource: string;
  mahabharatSaar: string;
  quoteWhisper: string;
  recommendedActivity: ShantiActivityId;
  ctaLabel: string;
}

export const MOOD_GUIDANCE: MoodGuidance[] = [
  {
    id: 'happy',
    label: 'Happy',
    accentHex: '#FBBF24',
    glowGradient: 'from-amber-300/35 to-amber-500/15',
    krishnaOpening:
      'Your heart shines brightly today. Let joy rest lightly without hurrying it away.',
    saarTitle: 'Mahabharat Saar · Joy Like the Full Ocean',
    saarSource: 'Bhagavad Gita 2.70 · The Ocean Metaphor',
    mahabharatSaar:
      'Just as countless rivers flow into the vast ocean without disturbing its depth, steady happiness grows when you welcome good moments with gratitude and share kindness freely.',
    quoteWhisper:
      'When joy fills your heart, share its warmth like sunlight over still water.',
    recommendedActivity: 'mindful-observation',
    ctaLabel: 'Savor With Mindful Observation',
  },
  {
    id: 'calm',
    label: 'Calm',
    accentHex: '#38BDF8',
    glowGradient: 'from-sky-300/35 to-blue-500/15',
    krishnaOpening:
      'Notice this quiet stillness within you. Nothing needs to be forced right now.',
    saarTitle: 'Mahabharat Saar · Samatvam (Evenness of Mind)',
    saarSource: 'Bhagavad Gita 2.48 · Teaching of Balance',
    mahabharatSaar:
      'In the midst of the great Mahabharata, I spoke to Arjuna of Samatvam—balance of heart through praise or challenge. Rest here awhile; clear thinking rises naturally from a quiet pond.',
    quoteWhisper:
      'A balanced mind sees clearly, just as moonlight reflects clearest on unhurried water.',
    recommendedActivity: 'ripple-meditation',
    ctaLabel: 'Begin Ripple Meditation',
  },
  {
    id: 'anxious',
    label: 'Anxious',
    accentHex: '#C084FC',
    glowGradient: 'from-purple-400/35 to-indigo-600/15',
    krishnaOpening:
      'Take one slow breath—you do not need to solve tomorrow inside this single minute.',
    saarTitle: 'Mahabharat Saar · Present Step Over Tomorrow’s Worry',
    saarSource: 'Bhagavad Gita 2.47 · Kurukshetra Counsel',
    mahabharatSaar:
      'When Arjuna feared everything ahead, I reminded him: your calm power lives only in this present step, never in carrying every future outcome on your shoulders. Let go of what has not happened yet.',
    quoteWhisper:
      'When your mind feels heavy, turn within — I am always here.',
    recommendedActivity: 'breathe-lotus',
    ctaLabel: 'Breathe Together With Lotus',
  },
  {
    id: 'sad',
    label: 'Sad',
    accentHex: '#60A5FA',
    glowGradient: 'from-blue-400/35 to-slate-700/20',
    krishnaOpening:
      'It is completely okay to feel tender or quiet today. I will sit beside you without rushing.',
    saarTitle: 'Mahabharat Saar · Seasons Come and Pass',
    saarSource: 'Bhagavad Gita 2.14 · Changing Tides',
    mahabharatSaar:
      'Winter and summer travel gently across the year without staying forever. Heavy feelings visit like passing clouds across a vast night sky—you are the sky beneath them, never alone.',
    quoteWhisper:
      'Even Arjuna paused in tears before finding strength; gentle sorrow asks only for patience.',
    recommendedActivity: 'sound-nature',
    ctaLabel: 'Listen to Peaceful Nature',
  },
  {
    id: 'angry',
    label: 'Angry',
    accentHex: '#FB7185',
    glowGradient: 'from-rose-400/35 to-orange-600/15',
    krishnaOpening:
      'Feel the warmth rising, then pause before speaking or acting—your stillness is stronger than the spark.',
    saarTitle: 'Mahabharat Saar · Watching the Storm Cool',
    saarSource: 'Bhagavad Gita 2.62–63 & Shanti Parva',
    mahabharatSaar:
      'In the Shanti Parva and Gita, anger is likened to smoke hiding the flame of wisdom. Stepping back for even one quiet breath lets the smoke clear so you choose with dignity instead of heat.',
    quoteWhisper:
      'Pause before the spark becomes wind; calm clarity returns your chariot reins to you.',
    recommendedActivity: 'ripple-meditation',
    ctaLabel: 'Cool Thoughts With Pond Ripples',
  },
  {
    id: 'stressed',
    label: 'Stressed',
    accentHex: '#A855F7',
    glowGradient: 'from-violet-400/35 to-fuchsia-600/15',
    krishnaOpening:
      'Set down the weight you have been carrying for everyone else, just for sixty quiet seconds.',
    saarTitle: 'Mahabharat Saar · Be a Friend to Yourself',
    saarSource: 'Bhagavad Gita 6.5 · Self-Compassion',
    mahabharatSaar:
      'Lift yourself with kindness rather than weighing yourself down with relentless rushing. Even the swift warrior rests his bow before dusk—step back for one mindful minute, and return lighter.',
    quoteWhisper:
      'Rest the chariot for a moment; quiet steadiness accomplishes more than hurried strain.',
    recommendedActivity: 'one-minute-pause',
    ctaLabel: 'Take a One-Minute Pause',
  },
];

export const DEFAULT_SAAR = {
  quoteWhisper: 'When your mind feels heavy, turn within — I am always here.',
  krishnaOpening: "It's okay to feel what you feel. Take a deep breath… I'm here with you.",
  saarNote:
    'Select any feeling above to hear a calming Mahabharat Saar from Krishna, or open a mindfulness activity below.',
};
