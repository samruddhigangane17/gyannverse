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
import { FlowLink } from '@/components/layout/FlowLink';
import { useRouteFlow } from '@/components/layout/RouteFlowProvider';
import RewardPopup from '@/components/rewards/RewardPopup';
import { PreGameQuickGuide } from './PreGameQuickGuide';
import { RealmGameBackdrop } from './RealmGameBackdrop';
import CosmicShapesGame from '@/games/cosmic-shapes/CosmicShapesGame';
import { EmotionMatchGame } from '@/games/emotion-match';
import FocusFinderGame from '@/games/focus-finder/FocusFinderGame';
import LogicForgeGame from '@/games/logic-forge/LogicForgeGame';
import MemoryGarden from '@/games/memory-garden/MemoryGarden';
import { playCrystalChime } from '@/lib/audio/soundEffects';
import { loadCheckIns } from '@/components/baseline/storage';
import { getAdaptiveRecommendation } from '@/lib/adaptive/difficultyEngine';
import { REALM_ACTIVITIES } from '@/lib/data/activities';
import { getIslandBySlug } from '@/lib/data/islands';
import { CRYSTAL_PASS_ACCURACY, useAppStore } from '@/store/useAppStore';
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
  const sessions = useAppStore((s) => s.sessions);
  const assessments = useAppStore((s) => s.assessments);
  const crystalsAwardedByGame = useAppStore((s) => s.crystalsAwardedByGame);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const record = useAppStore((s) => s.recordGameCompletion);

  const [picked, setPicked] = useState<Difficulty | null>(null);
  const [phase, setPhase] = useState<Phase>('intro');
  const [runCount, setRunCount] = useState(1);
  const [baselineSkipped, setBaselineSkipped] = useState(false);
  const [result, setResult] = useState<
    (GameResult & { crystal: boolean; passed: boolean; xpEarned: number }) | null
  >(null);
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
  const activitySpec = REALM_ACTIVITIES.find((a) => a.gameId === game.id);
  const adaptive = getAdaptiveRecommendation(sessions, [game.id], difficulty);
  const exit = () =>
    navigateWithFlow(`/island/${game.islandSlug}`, {
      label: `Returning to ${island?.name ?? 'Sanctuary'}`,
      accentHex: island?.accentHex,
    });

  const complete = (r: GameResult) => {
    const { awardedCrystal, passed, xpEarned } = record(game.id, r, difficulty);
    if (passed) {
      playCrystalChime(soundEnabled);
    }
    setResult({ ...r, crystal: awardedCrystal, passed, xpEarned });
    setShowRewardModal(passed);
    setPhase('results');
  };

  if (!hydrated) {
    return (
      <div className="yukti-glass rounded-3xl p-8 text-sm text-slate-300">
        Preparing {game.title}…
      </div>
    );
  }

  let hasBaselineSkippedFlag = baselineSkipped;
  if (!hasBaselineSkippedFlag) {
    try {
      hasBaselineSkippedFlag = Boolean(localStorage.getItem('yukti-checkin-skipped'));
    } catch {}
  }
  const showFirstGameBaseline =
    phase === 'intro' &&
    sessions.length === 0 &&
    assessments.length === 0 &&
    !hasBaselineSkippedFlag &&
    loadCheckIns().length === 0;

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
            className="max-w-3xl"
          >
            <section className="yukti-hud-frame yukti-glass space-y-5 rounded-3xl p-6 sm:p-7">
              <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
              <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
              <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
              <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />

              {showFirstGameBaseline ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D8B978]/35 bg-[#D8B978]/10 px-4 py-3 text-xs">
                  <div>
                    <p className="font-semibold text-[#EFE4C8]">
                      Optional 5-part Baseline Assessment before starting
                    </p>
                    <p className="text-slate-300">
                      Record your initial Memory, Focus, Logic &amp; Calmness snapshot (+25 XP).
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <FlowLink
                      href="/assessment"
                      flowLabel="Opening Baseline Assessment"
                      className="inline-flex min-h-8 items-center rounded-full bg-[#D8B978] px-3.5 py-1 text-xs font-bold text-[#090B1A] hover:bg-[#EFE4C8]"
                    >
                      Take Baseline Assessment
                    </FlowLink>
                    <button
                      type="button"
                      onClick={() => {
                        try {
                          localStorage.setItem('yukti-checkin-skipped', '1');
                        } catch {}
                        setBaselineSkipped(true);
                      }}
                      className="inline-flex min-h-8 items-center rounded-full border border-white/20 px-3 py-1 text-xs text-slate-300 hover:bg-white/10"
                    >
                      Skip
                    </button>
                  </div>
                </div>
              ) : null}

              {activitySpec ? (
                <dl className="grid gap-2.5 rounded-2xl border border-white/10 bg-[#070A1B]/70 p-4 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="font-semibold uppercase tracking-wider text-slate-400">
                      Skill Practised
                    </dt>
                    <dd className="mt-0.5 text-slate-100">{activitySpec.skill}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold uppercase tracking-wider text-slate-400">
                      Estimated Duration
                    </dt>
                    <dd className="mt-0.5 text-slate-100">
                      {activitySpec.estimatedDuration}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="font-semibold uppercase tracking-wider text-slate-400">
                      Objective
                    </dt>
                    <dd className="mt-0.5 text-slate-200">{activitySpec.objective}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="font-semibold uppercase tracking-wider text-slate-400">
                      Instructions
                    </dt>
                    <dd className="mt-0.5 text-slate-300">
                      {activitySpec.instructions}
                    </dd>
                  </div>
                </dl>
              ) : null}

              <div className="rounded-2xl border border-cyan-300/20 bg-cyan-950/15 px-4 py-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-cyan-200">
                    Adaptive Pace Insight · {adaptive.recommendedDifficulty.toUpperCase()}
                  </p>
                  {adaptive.recommendedDifficulty !== difficulty ? (
                    <button
                      type="button"
                      onClick={() => {
                        setPicked(adaptive.recommendedDifficulty);
                        updateSettings({ difficulty: adaptive.recommendedDifficulty });
                      }}
                      className="rounded-full border border-cyan-300/45 bg-cyan-400/15 px-3 py-0.5 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-400/25"
                    >
                      Apply {adaptive.recommendedDifficulty} pace
                    </button>
                  ) : null}
                </div>
                <p className="mt-1 text-slate-300">{adaptive.reason}</p>
              </div>

              <PreGameQuickGuide gameId={game.id} title={game.title} compact />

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
          </motion.div>
        ) : phase === 'playing' ? (
          <motion.div
            key="phase-playing"
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
            className="space-y-4"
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
            {game.id === 'logic-forge' || game.id === 'cosmic-shapes' ? (
              <p className="rounded-2xl border border-white/10 bg-[#090B1A]/70 px-4 py-2.5 text-xs text-slate-300">
                <strong className="text-[#D8B978]">Tip:</strong>{' '}
                {game.id === 'logic-forge'
                  ? 'Look at how each item changes from the one before, or put the facts in order.'
                  : 'Watch the golden apex dot on both shapes to line up their rotation.'}
              </p>
            ) : null}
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
                  : result?.passed || crystalsAwardedByGame[game.id]
                  ? 'Steady practice completed.'
                  : `Reach at least ${CRYSTAL_PASS_ACCURACY}% accuracy to awaken this island's crystal.`}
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
                {result?.attempts !== undefined ? (
                  <span className="rounded-full border border-white/15 bg-[#090B1A]/65 px-4 py-1.5 text-slate-200">
                    Attempts: <strong className="text-white">{result.attempts}</strong>
                  </span>
                ) : null}
                {result?.avgResponseTimeMs !== undefined ? (
                  <span className="rounded-full border border-white/15 bg-[#090B1A]/65 px-4 py-1.5 text-slate-200">
                    Avg Response:{' '}
                    <strong className="text-white">{result.avgResponseTimeMs} ms</strong>
                  </span>
                ) : null}
                <span className="rounded-full border border-white/15 bg-[#090B1A]/65 px-4 py-1.5 text-slate-200">
                  Time: <strong className="text-white">{result?.durationSeconds}s</strong>
                </span>
                {result?.xpEarned ? (
                  <span className="rounded-full border border-[#D8B978]/45 bg-[#D8B978]/15 px-4 py-1.5 font-semibold text-[#EFE4C8]">
                    +{result.xpEarned} XP
                  </span>
                ) : null}
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#080B20]/70 px-4 py-3 text-xs text-slate-300">
                <strong className="text-[#D8B978]">Adaptive Guidance:</strong>{' '}
                {adaptive.reason}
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
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}
