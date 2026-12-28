
export type Difficulty = 'easy' | 'medium' | 'hard';

export type SymbolId =
  | 'wind'
  | 'star'
  | 'moon'
  | 'diamond'
  | 'sun'
  | 'leaf';

export type SymbolItem = {
  id: number;
  symbol: SymbolId;
  target: boolean;
};

export type FocusResult = {
  score: number;
  accuracy: number;
  durationSeconds: number;
};

export const SYMBOLS: SymbolId[] = [
  'wind',
  'star',
  'moon',
  'diamond',
  'sun',
  'leaf',
];

export const SYMBOL_NAMES: Record<SymbolId, string> = {
  wind: 'Wind',
  star: 'Star',
  moon: 'Moon',
  diamond: 'Diamond',
  sun: 'Sun',
  leaf: 'Leaf',
};

export const SYMBOL_GLYPHS: Record<SymbolId, string> = {
  wind: '〰',
  star: '✦',
  moon: '☾',
  diamond: '◇',
  sun: '☀',
  leaf: '❧',
};

export const CONFIG = {
  easy: {
    rounds: 5,
    symbols: 6,
    targets: 1,
    seconds: 25,
  },
  medium: {
    rounds: 7,
    symbols: 9,
    targets: 2,
    seconds: 20,
  },
  hard: {
    rounds: 10,
    symbols: 12,
    targets: 3,
    seconds: 15,
  },
} satisfies Record<
  Difficulty,
  {
    rounds: number;
    symbols: number;
    targets: number;
    seconds: number;
  }
>;

export function shuffle<T>(items: T[]): T[] {
  const copy = [...items];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}

export function createRound(
  difficulty: Difficulty,
  round: number,
): {
  target: SymbolId;
  items: SymbolItem[];
} {
  const config = CONFIG[difficulty];

  const target = SYMBOLS[(round - 1) % SYMBOLS.length];

  const distractors = SYMBOLS.filter(
    (symbol) => symbol !== target,
  );

  const items: SymbolItem[] = [];

  for (let i = 0; i < config.targets; i++) {
    items.push({
      id: i,
      symbol: target,
      target: true,
    });
  }

  for (let i = config.targets; i < config.symbols; i++) {
    items.push({
      id: i,
      symbol:
        distractors[
          Math.floor(Math.random() * distractors.length)
        ],
      target: false,
    });
  }

  return {
    target,
    items: shuffle(items),
  };
}
