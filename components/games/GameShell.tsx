'use client';

import { useState, type ComponentType } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Compass,
  Gamepad2,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { EmotionCheckIn } from '@/components/krishna/EmotionCheckIn';
import { KrishnaGuide } from '@/components/krishna/KrishnaGuide';
import { FlowLink } from '@/components/layout/FlowLink';
import { useRouteFlow } from '@/components/layout/RouteFlowProvider';
import RewardPopup from '@/components/rewards/RewardPopup';
import { RealmGameBackdrop } from './RealmGameBackdrop';
import CosmicShapesGame from '@/games/cosmic-shapes/CosmicShapesGame';
import { EmotionMatchGame } from '@/games/emotion-match';
import FocusFinderGame from '@/games/focus-finder/FocusFinderGame';
import LogicForgeGame from '@/games/logic-forge/LogicForgeGame';
import MemoryGarden from '@/games/memory-garden/MemoryGarden';
import { playCrystalChime } from '@/lib/audio/soundEffects';
import { getIslandBySlug } from '@/lib/data/islands';
import { useAppStore } from '@/store/useAppStore';
import type { Difficulty, GameId, GameMeta, GameProps, GameResult } from '@/types';
import { useHydrated } from './useHydrated';

const GAME_MODULES: Record<GameId, ComponentType<GameProps>> = {
  'memory-garden': MemoryGarden,
  'emotion-match': EmotionMatchGame,
  'logic-forge': LogicForgeGame,
  'focus-finder': FocusFinderGame,
  'cosmic-shapes': CosmicShapesGame,
};

const DIFFICULTIES: { value: Difficulty; label: string }[] = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

type Phase = 'intro' | 'playing' | 'results';

export function GameShell({ game }: { game: GameMeta }) {
  const { navigateWithFlow } = useRouteFlow();
  const hydrated = useHydrated();
  const saved = useAppStore((s) => s.settings.difficulty);
  const reducedMotion = useAppStore((s) => s.settings.reducedMotion);
  const untimedMode = useAppStore((s) => s.settings.untimedMode);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const record = useAppStore((s) => s.recordGameCompletion);

  const [picked, setPicked] = useState<Difficulty | null>(null);
  const [phase, setPhase] = useState<Phase>('intro');
  const [runCount, setRunCount] = useState(1);
  const [result, setResult] = useState<(GameResult & { crystal: boolean }) | null>(
    null
  );
  const [showRewardModal, setShowRewardModal] = useState(false);

  const queryParam =
    hydrated && typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('difficulty')
      : null;
  const queryDifficulty: Difficulty | null =
    queryParam === 'easy' || queryParam === 'medium' || queryParam === 'hard'
      ? queryParam
      : null;

  const difficulty = picked ?? queryDifficulty ?? saved;
  const Game = GAME_MODULES[game.id];
  const island = getIslandBySlug(game.islandSlug);
  const exit = () =>
    navigateWithFlow(`/island/${game.islandSlug}`, {
      label: `Returning to ${island?.name ?? 'Sanctuary'}`,
      accentHex: island?.accentHex,
    });

  const complete = (r: GameResult) => {
    const { awardedCrystal } = record(game.id, r, difficulty);
    playCrystalChime(soundEnabled);
    setResult({ ...r, crystal: awardedCrystal });
    setShowRewardModal(true);
    setPhase('results');
  };

  if (!hydrated) {
    return (
      <div className="yukti-glass rounded-3xl p-8 text-sm text-slate-300">
        Preparing {game.title}…
      </div>
    );
  }

  return (
    <div className="relative space-y-6">
      {island ? (
        <RealmGameBackdrop
          slug={island.slug}
          accentHex={island.accentHex}
          secondaryHex={island.secondaryHex}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {showRewardModal && result ? (
        <RewardPopup
          awarded={result.crystal}
          gameTitle={game.title}
          colorHex={island?.accentHex}
          onClose={() => setShowRewardModal(false)}
        />
      ) : null}

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <FlowLink
          href={`/island/${game.islandSlug}`}
          flowLabel={`Returning to ${island?.name ?? 'Sanctuary'}`}
          accentHex={island?.accentHex}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/15 bg-[#090B1A]/75 px-4 py-1.5 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:border-[#D8B978]/45 hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to {island?.name ?? 'Island'}
        </FlowLink>
        <div className="flex flex-wrap items-center gap-2">
          {untimedMode ? (
            <span className="rounded-full border border-[#D8B978]/45 bg-[#090B1A]/75 px-3 py-1 text-xs font-medium text-[#EFE4C8] backdrop-blur-md">
              Untimed Calm Pace
            </span>
          ) : null}
          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !soundEnabled })}
            aria-label={soundEnabled ? 'Mute game sound' : 'Enable game sound'}
            aria-pressed={soundEnabled}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/20 bg-[#090B1A]/75 px-3 py-1 text-xs font-medium text-slate-200 backdrop-blur-md transition hover:border-[#D8B978]/50 hover:text-white"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {soundEnabled ? 'Sound On' : 'Muted'}
            </span>
          </button>
          {island ? (
            <span
              className="rounded-full px-3.5 py-1 text-xs font-semibold text-[#090B1A]"
              style={{ backgroundColor: island.accentHex }}
            >
              {island.name} · {island.elementLabel}
            </span>
          ) : null}
        </div>
      </div>

      <header className="relative z-10 space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#D8B978]">
          {game.cognitiveFocus}
        </p>
        <h1 className="text-3xl font-semibold text-white sm:text-4xl">
          {game.title}
        </h1>
        <p className="text-sm text-slate-300">{game.tagline}</p>
      </header>

      <div className="relative z-10">
        <AnimatePresence mode="wait">
        {phase === 'intro' ? (
          <motion.div
            key="phase-intro"
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
            className="grid gap-5 lg:grid-cols-[1.15fr_0.95fr] lg:items-start"
          >
            <div className="space-y-5">
              <section className="yukti-hud-frame yukti-glass space-y-5 rounded-3xl p-6 sm:p-7">
                <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
                <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
                <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
                <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-300">
                    Choose Challenge Difficulty
                  </p>
                  <div
                    className="inline-flex flex-wrap gap-2"
                    role="radiogroup"
                    aria-label="Difficulty"
                  >
                    {DIFFICULTIES.map((tier) => {
                      const selected = difficulty === tier.value;
                      return (
                        <button
                          key={tier.value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setPicked(tier.value)}
                          className={`min-h-10 rounded-full border px-5 py-1.5 text-xs font-semibold transition ${
                            selected
                              ? 'border-[#D8B978] bg-[#D8B978]/20 text-[#EFE4C8] shadow-[0_0_16px_rgba(216,185,120,0.25)]'
                              : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          {tier.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D8B978] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#090B1A] shadow-[0_0_24px_rgba(216,185,120,0.3)] transition hover:bg-[#EFE4C8]"
                  onClick={() => setPhase('playing')}
                >
                  <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                  Start {game.title}
                </button>
              </section>

              <KrishnaGuide
                message={`Welcome to ${game.title}. Choose a calm difficulty level and begin when you are ready.`}
              />
            </div>

            <EmotionCheckIn />
          </motion.div>
        ) : phase === 'playing' ? (
          <motion.div
            key="phase-playing"
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
            className="space-y-6"
          >
            <div
              className="yukti-hud-frame rounded-3xl border bg-[#07091B]/72 p-3 backdrop-blur-xl sm:p-5"
              style={
                island
                  ? {
                      borderColor: `${island.accentHex}38`,
                      boxShadow: `0 22px 54px rgba(3,5,20,0.68), 0 0 42px ${island.accentHex}14`,
                    }
                  : undefined
              }
            >
              <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
              <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
              <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
              <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />
              <Game key={`${game.id}-${runCount}`} difficulty={difficulty} onComplete={complete} onExit={exit} />
            </div>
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
          </motion.div>
        ) : (
          <motion.div
            key="phase-results"
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            <section
              className="yukti-hud-frame yukti-glass space-y-4 rounded-3xl p-6 sm:p-8"
              aria-live="polite"
            >
              <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
              <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
              <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
              <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />

              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#D8B978]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Session Complete
              </div>
              <h2 className="text-2xl font-semibold text-white">
                {result?.crystal
                  ? 'You awakened this island’s elemental crystal.'
                  : 'Steady practice completed.'}
              </h2>
              <div className="flex flex-wrap gap-3 text-xs">
                {result?.score !== undefined ? (
                  <span className="rounded-full border border-white/15 bg-[#090B1A]/65 px-4 py-1.5 text-slate-200">
                    Score: <strong className="text-white">{result.score}</strong>
                  </span>
                ) : null}
                {result?.accuracy !== undefined ? (
                  <span className="rounded-full border border-white/15 bg-[#090B1A]/65 px-4 py-1.5 text-slate-200">
                    Accuracy: <strong className="text-white">{result.accuracy}%</strong>
                  </span>
                ) : null}
                <span className="rounded-full border border-white/15 bg-[#090B1A]/65 px-4 py-1.5 text-slate-200">
                  Time: <strong className="text-white">{result?.durationSeconds}s</strong>
                </span>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D8B978] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A] transition hover:bg-[#EFE4C8]"
                  onClick={() => {
                    setRunCount((n) => n + 1);
                    setPhase('intro');
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Play again
                </button>
                <button
                  type="button"
                  className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                  onClick={exit}
                >
                  Back to island
                </button>
                <FlowLink
                  href="/dashboard"
                  flowLabel="Opening Your Journey"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                >
                  <Compass className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
                  View Dashboard
                </FlowLink>
              </div>
            </section>

            <KrishnaGuide
              message="Well done for giving this moment your steady attention. Explore another island or rest in Shanti Sthal."
              recommendationHref="/world"
              recommendationLabel="Return to World Map"
            />
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}
