import type { GameId, GameMeta, IslandConfig, IslandSlug } from '@/types';

export const ISLANDS: IslandConfig[] = [
  {
    slug: 'prithvi',
    name: 'Prithvi',
    elementLabel: 'Earth',
    subtitle: 'Memory Garden',
    skillDomain: 'Memory & Logic',
    description:
      'Ancient forest sanctuary of stone temples, cascading falls, and quiet recall.',
    lore: 'Rooted above the cloud sea, Prithvi remembers every seed and path ever walked.',
    accentHex: '#34D399',
    secondaryHex: '#059669',
    gameId: 'memory-garden',
    owner: 'M5',
  },
  {
    slug: 'jal',
    name: 'Jal',
    elementLabel: 'Water',
    subtitle: 'Emotion Match',
    skillDomain: 'Emotional Awareness',
    description:
      'Luminous blue lakes, lotus blooms, and crystal waterfalls reflecting human feelings.',
    lore: 'Like still water mirroring the sky, Jal helps you recognize emotions with clarity and kindness.',
    accentHex: '#38BDF8',
    secondaryHex: '#0284C7',
    gameId: 'emotion-match',
    owner: 'M1',
  },
  {
    slug: 'agni',
    name: 'Agni',
    elementLabel: 'Fire',
    subtitle: 'Logic Forge',
    skillDomain: 'Problem Solving',
    description:
      'Volcanic peaks, molten channels, and an ancient forge of clear decision-making.',
    lore: 'Within Agni’s golden heat, scattered clues refine into unmistakable insight.',
    accentHex: '#FB923C',
    secondaryHex: '#EA580C',
    gameId: 'logic-forge',
    owner: 'M4',
  },
  {
    slug: 'vayu',
    name: 'Vayu',
    elementLabel: 'Air',
    subtitle: 'Focus Finder',
    skillDomain: 'Focus & Attention',
    description:
      'High sky peaks, drifting wind ribbons, and suspended shrines of calm attention.',
    lore: 'Where the wind clears away noise, Vayu trains steady, unhurried awareness.',
    accentHex: '#7DD3FC',
    secondaryHex: '#A5B4FC',
    gameId: 'focus-finder',
    owner: 'M3',
  },
  {
    slug: 'akash',
    name: 'Akash',
    elementLabel: 'Space',
    subtitle: 'Cosmic Shapes',
    skillDomain: 'Creativity & Space',
    description:
      'Starlit nebulae, rotating celestial rings, and geometric constellations in deep ether.',
    lore: 'Across boundless Akash, imagination aligns scattered stars into living geometry.',
    accentHex: '#C084FC',
    secondaryHex: '#7C3AED',
    gameId: 'cosmic-shapes',
    owner: 'M2',
  },
];

export const GAMES: Record<GameId, GameMeta> = {
  'memory-garden': {
    id: 'memory-garden',
    islandSlug: 'prithvi',
    title: 'Memory Garden',
    tagline: 'Observe and recall glowing botanical pairs at your own pace.',
    cognitiveFocus: 'Working & visual memory',
    owner: 'M5',
  },
  'emotion-match': {
    id: 'emotion-match',
    islandSlug: 'jal',
    title: 'Emotion Match',
    tagline: 'Connect everyday moments, feelings, and steady reflections.',
    cognitiveFocus: 'Emotional awareness & empathy',
    owner: 'M1',
  },
  'logic-forge': {
    id: 'logic-forge',
    islandSlug: 'agni',
    title: 'Logic Forge',
    tagline: 'Solve clear, step-by-step pattern and deduction puzzles.',
    cognitiveFocus: 'Structured reasoning',
    owner: 'M4',
  },
  'focus-finder': {
    id: 'focus-finder',
    islandSlug: 'vayu',
    title: 'Focus Finder',
    tagline: 'Spot luminous wind symbols calmly amidst drifting sky patterns.',
    cognitiveFocus: 'Sustained visual attention',
    owner: 'M3',
  },
  'cosmic-shapes': {
    id: 'cosmic-shapes',
    islandSlug: 'akash',
    title: 'Cosmic Shapes',
    tagline: 'Rotate and align celestial constellations into spatial harmony.',
    cognitiveFocus: 'Creativity & spatial geometry',
    owner: 'M2',
  },
};

export function getIslandBySlug(slug: string): IslandConfig | undefined {
  return ISLANDS.find((island) => island.slug === (slug as IslandSlug));
}

export function getGameById(gameId: string): GameMeta | undefined {
  return GAMES[gameId as GameId];
}
