'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ComponentType } from 'react';
import { EmotionCheckIn } from '@/components/krishna/EmotionCheckIn';
import { KrishnaGuide } from '@/components/krishna/KrishnaGuide';
import { EmotionMatchGame } from '@/games/emotion-match';
import LogicForgeGame from '@/games/logic-forge/LogicForgeGame';
import MemoryGarden from '@/games/memory-garden/MemoryGarden';
import { useAppStore } from '@/store/useAppStore';
import type { Difficulty, GameMeta, GameProps, GameResult, GameId } from '@/types';
import { card, primary, secondary } from './styles';
import { useHydrated } from './useHydrated';

// Each game owner adds their module here (one line) once it is merged.
const GAME_MODULES: Partial<Record<GameId, ComponentType<GameProps>>> = {
  'logic-forge': LogicForgeGame,
  'emotion-match': EmotionMatchGame,
};

type Phase = 'intro' | 'playing' | 'results';

export function GameShell({ game }: { game: GameMeta }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const saved = useAppStore((s) => s.settings.difficulty);
  const record = useAppStore((s) => s.recordGameCompletion);
  const [picked, setPicked] = useState<Difficulty | null>(null);
  const [phase, setPhase] = useState<Phase>('intro');
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<(GameResult & { crystal: boolean }) | null>(null);
  const difficulty = picked ?? saved;
  const Game = GAME_MODULES[game.id];
  const exit = () => router.push(`/island/${game.islandSlug}`);

  const complete = (r: GameResult) => {
    const { awardedCrystal } = record(game.id, r, difficulty);
    setResult({ ...r, crystal: awardedCrystal });
    setPhase('results');
  };

  if (!hydrated) return <p className="text-slate-300">Loading activity…</p>;

  return (
    <div className="space-y-6">
      <Link href={`/island/${game.islandSlug}`} className="inline-flex min-h-10 items-center text-sm text-slate-300 hover:text-white">← Back to Island</Link>
      <header>
        <h1 className="text-3xl font-semibold text-white">{game.title}</h1>
        <p className="text-slate-300">{game.tagline}</p>
      </header>

      {game.id === 'memory-garden' ? (
        // Memory Garden saves its own result and shows its own reward, so it runs outside GameProps.
        <>
          <KrishnaGuide message="Turn over two cards at a time and find the pairs." />
          <EmotionCheckIn />
          <MemoryGarden key={round} />
          <div className="flex flex-wrap gap-2">
            <button type="button" className={secondary} onClick={() => setRound(round + 1)}>Play again</button>
            <button type="button" className={secondary} onClick={exit}>Exit</button>
          </div>
        </>
      ) : !Game ? (
        <p className={card}>This activity is still being built. Please try another island.</p>
      ) : phase === 'intro' ? (
        <>
          <KrishnaGuide message={`Welcome to ${game.title}. Choose a level and begin when you are ready.`} />
          <EmotionCheckIn />
          <section className={card}>
            <label className="flex flex-wrap items-center gap-3 text-slate-200">
              Difficulty
              <select value={difficulty} onChange={(e) => setPicked(e.target.value as Difficulty)} className="min-h-11 rounded-lg bg-[#111126] px-3 capitalize">
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </label>
            <button type="button" className={primary} onClick={() => setPhase('playing')}>Start</button>
          </section>
        </>
      ) : phase === 'playing' ? (
        <>
          <Game difficulty={difficulty} onComplete={complete} onExit={exit} />
          <KrishnaGuide message="Take your time. There is no rush." hint={game.id === 'logic-forge' ? 'Look at how each item changes from the one before, or put the facts in order.' : undefined} />
        </>
      ) : (
        <>
          <section className={card} aria-live="polite">
            <h2 className="text-xl text-white">Activity complete</h2>
            {result?.accuracy !== undefined && <p>Accuracy: {result.accuracy}%</p>}
            <p>Time: {result?.durationSeconds} s</p>
            <p>{result?.crystal ? 'You earned an island crystal.' : 'You already hold this island’s crystal.'}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={primary} onClick={() => setPhase('intro')}>Play again</button>
              <button type="button" className={secondary} onClick={exit}>Back to island</button>
            </div>
          </section>
          <KrishnaGuide message="Well done for giving it your attention. Rest or play again, as you like." />
        </>
      )}
    </div>
  );
}
