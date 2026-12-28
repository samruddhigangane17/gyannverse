'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ComponentType } from 'react';
import { EmotionCheckIn } from '@/components/krishna/EmotionCheckIn';
import { KrishnaGuide } from '@/components/krishna/KrishnaGuide';
import RewardPopup from '@/components/rewards/RewardPopup';
import CosmicShapesGame from '@/games/cosmic-shapes/CosmicShapesGame';
import { EmotionMatchGame } from '@/games/emotion-match';
import FocusFinderGame from '@/games/focus-finder/FocusFinderGame';
import LogicForgeGame from '@/games/logic-forge/LogicForgeGame';
import MemoryGarden from '@/games/memory-garden/MemoryGarden';
import { playCrystalChime } from '@/lib/audio/soundEffects';
import { getIslandBySlug } from '@/lib/data/islands';
import { useAppStore } from '@/store/useAppStore';
import type { Difficulty, GameId, GameMeta, GameProps, GameResult } from '@/types';
import { card, primary, secondary } from './styles';
import { useHydrated } from './useHydrated';

const GAME_MODULES: Record<GameId, ComponentType<GameProps>> = {
  'memory-garden': MemoryGarden,
  'emotion-match': EmotionMatchGame,
  'logic-forge': LogicForgeGame,
  'focus-finder': FocusFinderGame,
  'cosmic-shapes': CosmicShapesGame,
};

type Phase = 'intro' | 'playing' | 'results';

export function GameShell({ game }: { game: GameMeta }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const saved = useAppStore((s) => s.settings.difficulty);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const record = useAppStore((s) => s.recordGameCompletion);

  const [picked, setPicked] = useState<Difficulty | null>(null);
  const [phase, setPhase] = useState<Phase>('intro');
  const [result, setResult] = useState<(GameResult & { crystal: boolean }) | null>(
    null
  );
  const [showRewardModal, setShowRewardModal] = useState(false);

  const difficulty = picked ?? saved;
  const Game = GAME_MODULES[game.id];
  const island = getIslandBySlug(game.islandSlug);
  const exit = () => router.push(`/island/${game.islandSlug}`);

  const complete = (r: GameResult) => {
    const { awardedCrystal } = record(game.id, r, difficulty);
    playCrystalChime(soundEnabled);
    setResult({ ...r, crystal: awardedCrystal });
    setShowRewardModal(true);
    setPhase('results');
  };

  if (!hydrated) return <p className="text-slate-300">Loading activity…</p>;

  return (
    <div className="space-y-6">
      {showRewardModal && result ? (
        <RewardPopup
          awarded={result.crystal}
          gameTitle={game.title}
          colorHex={island?.accentHex}
          onClose={() => setShowRewardModal(false)}
        />
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/island/${game.islandSlug}`}
          className="inline-flex min-h-10 items-center text-sm text-slate-300 hover:text-white"
        >
          ← Back to {island?.name ?? 'Island'}
        </Link>
        {island ? (
          <span
            className="rounded-full px-3 py-1 text-xs font-semibold text-[#090B1A]"
            style={{ backgroundColor: island.accentHex }}
          >
            {island.name} · {island.elementLabel}
          </span>
        ) : null}
      </div>

      <header>
        <h1 className="text-3xl font-semibold text-white">{game.title}</h1>
        <p className="mt-1 text-slate-300">{game.tagline}</p>
      </header>

      {phase === 'intro' ? (
        <>
          <KrishnaGuide
            message={`Welcome to ${game.title}. Choose a calm difficulty level and begin when you are ready.`}
          />
          <EmotionCheckIn />
          <section className={card}>
            <label className="flex flex-wrap items-center gap-3 text-slate-200">
              Difficulty
              <select
                value={difficulty}
                onChange={(e) => setPicked(e.target.value as Difficulty)}
                className="min-h-11 rounded-lg bg-[#111126] px-3 capitalize"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </label>
            <button
              type="button"
              className={primary}
              onClick={() => setPhase('playing')}
            >
              Start {game.title}
            </button>
          </section>
        </>
      ) : phase === 'playing' ? (
        <>
          <Game difficulty={difficulty} onComplete={complete} onExit={exit} />
          <KrishnaGuide
            message="Take your time. There is no rush."
            hint={
              game.id === 'logic-forge'
                ? 'Look at how each item changes from the one before, or put the facts in order.'
                : game.id === 'cosmic-shapes'
                ? 'Watch the golden apex dot on both shapes to line up their rotation.'
                : undefined
            }
            dismissible
          />
        </>
      ) : (
        <>
          <section className={card} aria-live="polite">
            <h2 className="text-xl text-white">Activity complete</h2>
            {result?.score !== undefined && <p>Score: {result.score}</p>}
            {result?.accuracy !== undefined && <p>Accuracy: {result.accuracy}%</p>}
            <p>Time: {result?.durationSeconds} s</p>
            <p className="text-[#D8B978]">
              {result?.crystal
                ? 'You awakened this island’s elemental crystal.'
                : 'You already hold this island’s crystal.'}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={primary}
                onClick={() => setPhase('intro')}
              >
                Play again
              </button>
              <button type="button" className={secondary} onClick={exit}>
                Back to island
              </button>
              <Link href="/dashboard" className={secondary}>
                View Dashboard
              </Link>
            </div>
          </section>
          <KrishnaGuide
            message="Well done for giving this moment your steady attention. Explore another island or rest in Shanti Sthal."
            recommendationHref="/world"
            recommendationLabel="Return to World Map"
          />
        </>
      )}
    </div>
  );
}
