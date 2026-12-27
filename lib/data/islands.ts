import type { GameId, GameMeta, IslandConfig, IslandSlug } from '@/types';

export const ISLANDS: IslandConfig[] = [
  {
    slug: 'prithvi',
    name: 'Prithvi',
    elementLabel: 'Earth',
    subtitle: 'Memory Garden',
    description:
      'Rooted steadiness and sequence recall in a calm botanical sanctuary.',
    accentHex: '#4ADE80',
    gameId: 'memory-garden',
    owner: 'M5',
  },
  {
    slug: 'agni',
    name: 'Agni',
    elementLabel: 'Fire',
    subtitle: 'Logic Forge',
    description:
      'Clarity of reasoning through structured patterns and puzzle sequences.',
    accentHex: '#FB923C',
    gameId: 'logic-forge',
    owner: 'M4',
  },
  {
    slug: 'jal',
    name: 'Jal',
    elementLabel: 'Water',
    subtitle: 'Emotion Match',
    description:
      'Reflective emotional recognition and thoughtful perspective matching.',
    accentHex: '#38BDF8',
    gameId: 'emotion-match',
    owner: 'M1',
  },
  {
    slug: 'vayu',
    name: 'Vayu',
    elementLabel: 'Air',
    subtitle: 'Focus Finder',
    description:
      'Gentle visual attention and target discrimination without pressure.',
    accentHex: '#A78BFA',
    gameId: 'focus-finder',
    owner: 'M3',
  },
  {
    slug: 'akash',
    name: 'Akash',
    elementLabel: 'Ether',
    subtitle: 'Cosmic Shapes',
    description:
      'Spatial awareness and geometric harmony across celestial patterns.',
    accentHex: '#FACC15',
    gameId: 'cosmic-shapes',
    owner: 'M2',
  },
];

export const GAMES: Record<GameId, GameMeta> = {
  'memory-garden': {
    id: 'memory-garden',
    islandSlug: 'prithvi',
    title: 'Memory Garden',
    tagline: 'Observe and recall growing sequences at your own pace.',
    cognitiveFocus: 'Working & sequence memory',
    owner: 'M5',
  },
  'logic-forge': {
    id: 'logic-forge',
    islandSlug: 'agni',
    title: 'Logic Forge',
    tagline: 'Solve clear, step-by-step pattern and deduction puzzles.',
    cognitiveFocus: 'Structured reasoning',
    owner: 'M4',
  },
  'emotion-match': {
    id: 'emotion-match',
    islandSlug: 'jal',
    title: 'Emotion Match',
    tagline: 'Connect feelings, expressions, and supportive reflections.',
    cognitiveFocus: 'Emotional awareness',
    owner: 'M1',
  },
  'focus-finder': {
    id: 'focus-finder',
    islandSlug: 'vayu',
    title: 'Focus Finder',
    tagline: 'Spot subtle targets calmly amidst shifting patterns.',
    cognitiveFocus: 'Sustained attention',
    owner: 'M3',
  },
  'cosmic-shapes': {
    id: 'cosmic-shapes',
    islandSlug: 'akash',
    title: 'Cosmic Shapes',
    tagline: 'Align and complete spatial constellations with balance.',
    cognitiveFocus: 'Visuospatial perception',
    owner: 'M2',
  },
};

export function getIslandBySlug(slug: string): IslandConfig | undefined {
  return ISLANDS.find((island) => island.slug === (slug as IslandSlug));
}

export function getGameById(gameId: string): GameMeta | undefined {
  return GAMES[gameId as GameId];
}
