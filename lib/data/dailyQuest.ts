import type { GameId, IslandSlug, SessionRecord } from '@/types';
import { GAMES, ISLANDS } from './islands';

export interface DailyQuest {
  dateKey: string;
  slug: IslandSlug;
  gameId: GameId;
  islandName: string;
  gameTitle: string;
  elementLabel: string;
  accentHex: string;
  prompt: string;
}

const QUEST_PROMPTS: Record<IslandSlug, string> = {
  prithvi: 'Root your recall in Prithvi today with a mindful Memory Garden run.',
  jal: 'Tune into empathy on Jal today with an Emotion Match reflection.',
  agni: 'Awaken crisp clarity on Agni today with a Logic Forge challenge.',
  vayu: 'Steady your wandering attention on Vayu today in Focus Finder.',
  akash: 'Expand your spatial imagination in Akash today with Cosmic Shapes.',
};

export function getTodayDateKey(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDailyElementQuest(now = new Date()): DailyQuest {
  const dateKey = getTodayDateKey(now);
  const localDayNumber = Math.floor(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000
  );
  const island = ISLANDS[localDayNumber % ISLANDS.length];
  const game = GAMES[island.gameId];

  return {
    dateKey,
    slug: island.slug,
    gameId: island.gameId,
    islandName: island.name,
    gameTitle: game.title,
    elementLabel: island.elementLabel,
    accentHex: island.accentHex,
    prompt: QUEST_PROMPTS[island.slug],
  };
}

export function isDailyQuestCompleted(
  quest: DailyQuest,
  sessions: SessionRecord[]
): boolean {
  return sessions.some((s) => {
    const parsed = new Date(s.completedAt);
    const localKey = Number.isNaN(parsed.getTime())
      ? s.completedAt.slice(0, 10)
      : getTodayDateKey(parsed);
    return s.islandSlug === quest.slug && localKey === quest.dateKey;
  });
}
