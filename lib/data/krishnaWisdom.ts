import type { GameId, IslandSlug } from '@/types';

export interface DailyShloka {
  source: string;
  sanskritLine: string;
  meaning: string;
  takeaway: string;
}

export const DAILY_SHLOKAS: DailyShloka[] = [
  {
    source: 'Bhagavad Gita 2.48',
    sanskritLine: 'Yoga-sthaḥ kuru karmāṇi saṅgaṁ tyaktvā dhanañjaya',
    meaning: 'Stay rooted in steadiness as you act, releasing anxious attachment to outcomes.',
    takeaway: 'Focus fully on the step right in front of you; results unfold in their own time.',
  },
  {
    source: 'Bhagavad Gita 6.5',
    sanskritLine: 'Uddhared ātmanātmānaṁ nātmānam avasādayet',
    meaning: 'Lift yourself up through your own calm mind—never belittle or defeat yourself.',
    takeaway: 'Speak to yourself like a patient friend when a challenge takes extra tries.',
  },
  {
    source: 'Bhagavad Gita 2.47',
    sanskritLine: 'Karmaṇy-evādhikāras te mā phaleṣhu kadāchana',
    meaning: 'Your power belongs to your thoughtful effort today, not worry over tomorrow’s score.',
    takeaway: 'Honor the process of practice without grading your self-worth.',
  },
  {
    source: 'Bhagavad Gita 6.35',
    sanskritLine: 'Abhyāsena tu kaunteya vairāgyeṇa cha gṛihyate',
    meaning: 'Even a restless mind settles gently through patient practice and calm letting go.',
    takeaway: 'A single distracted thought is just an invitation to return gently—no force needed.',
  },
  {
    source: 'Mahabharat · Shanti Parva',
    sanskritLine: 'Dhairyeṇa sarvam āpnoti',
    meaning: 'Through quiet composure and patience, every mountain path becomes walkable.',
    takeaway: 'Pause for three slow breaths before rushing toward the hardest puzzle.',
  },
];

export const REALM_LORE: Record<
  IslandSlug,
  {
    title: string;
    mythology: string;
    hint: string;
    gameId: GameId;
  }
> = {
  prithvi: {
    title: 'Prithvi · Sacred Grove of Roots',
    mythology:
      'In ancient tales, Bhumi holds every seed patiently beneath soil and water until the season blooms. Steady recall grows the same way—unhurried and rooted.',
    hint: 'In Memory Garden, group tiles into left and right corners mentally so every flip teaches you two positions at once.',
    gameId: 'memory-garden',
  },
  jal: {
    title: 'Jal · Mirror of the Yamuna',
    mythology:
      'Still water reflects the moon without distortion, while turbulent waves break the image. Understanding emotions clearly begins with noticing them kindly.',
    hint: 'In Emotion Match, read how the other person is feeling first, then choose the response that creates space rather than tension.',
    gameId: 'emotion-match',
  },
  agni: {
    title: 'Agni · Forge of Discernment',
    mythology:
      'Agni is both warmth and illumination—turning raw ore into clarity without burning away purpose. Logic shines brightest when calm and step-by-step.',
    hint: 'In Logic Forge, check how numbers or clues shift from one step to the next before locking in your answer.',
    gameId: 'logic-forge',
  },
  vayu: {
    title: 'Vayu · Breath Above the Clouds',
    mythology:
      'Even swift winds follow steady currents high above storms. True attention isn’t rigid tension—it is light, awake movement that notices details effortlessly.',
    hint: 'In Focus Finder, sweep your eyes row by row from top-left to bottom-right instead of scanning randomly.',
    gameId: 'focus-finder',
  },
  akash: {
    title: 'Akash · Observatory of Infinite Form',
    mythology:
      'Akash is the quiet sky holding stars, orbits, and possibilities without crowding them. Spatial imagination blooms when you see patterns from new angles.',
    hint: 'In Cosmic Shapes, track the single golden apex dot on both shapes—once the dot points the same way, your angle is aligned.',
    gameId: 'cosmic-shapes',
  },
};

export function getTodaysShloka(now = new Date()): DailyShloka {
  const days = Math.floor(now.getTime() / 86_400_000);
  return DAILY_SHLOKAS[days % DAILY_SHLOKAS.length];
}
