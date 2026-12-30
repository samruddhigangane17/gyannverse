import type { GameId, IslandSlug } from '@/types';

export interface CodexArtifact {
  id: string;
  title: string;
  sanskritName: string;
  realm: IslandSlug | 'harmony';
  unlockRequirement: string;
  requiredGameId?: GameId;
  accentHex: string;
  symbol: string;
  story: string;
  mantra: string;
}

export const CODEX_ARTIFACTS: CodexArtifact[] = [
  {
    id: 'bhumi-stone',
    title: 'Bhumi Lotus Seal',
    sanskritName: 'पृथ्वी · Bhumi Mudra',
    realm: 'prithvi',
    requiredGameId: 'memory-garden',
    unlockRequirement: 'Awaken Prithvi Crystal (Memory Garden)',
    accentHex: '#4ADE80',
    symbol: '🌿',
    story:
      'Carved from moss-wrapped temple basalt, this seal reminds seekers that memory is not cramming—it is quiet familiarity revisited with care.',
    mantra: 'Just as earth remembers every root, my steady attention holds what matters.',
  },
  {
    id: 'yamuna-shankha',
    title: 'Yamuna Tide Conch',
    sanskritName: 'जल · Yamuna Shankha',
    realm: 'jal',
    requiredGameId: 'emotion-match',
    unlockRequirement: 'Awaken Jal Crystal (Emotion Match)',
    accentHex: '#38BDF8',
    symbol: '🐚',
    story:
      'Held near the ear at dusk beside Vrindavan waters, its echo teaches empathy: listen to the feeling underneath words before answering.',
    mantra: 'Like calm water, I can feel deeply without losing my balance.',
  },
  {
    id: 'surya-deepa',
    title: 'Forge Ember Lamp',
    sanskritName: 'अग्नि · Surya Deepa',
    realm: 'agni',
    requiredGameId: 'logic-forge',
    unlockRequirement: 'Awaken Agni Crystal (Logic Forge)',
    accentHex: '#FB923C',
    symbol: '🪔',
    story:
      'A single flame in a sheltered alcove burns straight and bright. Discernment illuminates confusion one clear link at a time.',
    mantra: 'Clarity shines brightest when patience lights the lamp.',
  },
  {
    id: 'morpankh-plume',
    title: 'Celestial Morpankh Plume',
    sanskritName: 'वायु · Morpankh',
    realm: 'vayu',
    requiredGameId: 'focus-finder',
    unlockRequirement: 'Awaken Vayu Crystal (Focus Finder)',
    accentHex: '#7DD3FC',
    symbol: '🪶',
    story:
      'Light enough to drift on a breeze yet iridescent in every hue, the peacock feather symbolizes awake presence without strain.',
    mantra: 'My breath is steady, my gaze is clear, and my mind moves lightly.',
  },
  {
    id: 'astral-astrolabe',
    title: 'Akash Celestial Ring',
    sanskritName: 'आकाश · Khagola Yantra',
    realm: 'akash',
    requiredGameId: 'cosmic-shapes',
    unlockRequirement: 'Awaken Akash Crystal (Cosmic Shapes)',
    accentHex: '#C084FC',
    symbol: '🪐',
    story:
      'An ancient brass armillary hovering above violet spires—showing how rotating a perspective transforms a tangle into symmetry.',
    mantra: 'Every new angle reveals hidden harmony across the cosmos.',
  },
  {
    id: 'kalpavriksha-sprout',
    title: 'Golden Kalpavriksha Crown',
    sanskritName: 'कल्पवृक्ष · Panch Tatva Aikya',
    realm: 'harmony',
    unlockRequirement: 'Collect all 5 Elemental Crystals',
    accentHex: '#D8B978',
    symbol: '🌳',
    story:
      'When earth, water, fire, air, and space shine together, the wish-fulfilling tree crowns the sanctuary—not granting perfection, but inner balance.',
    mantra: 'Memory, empathy, clarity, focus, and imagination dwell together within me.',
  },
];
