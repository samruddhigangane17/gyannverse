'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  ChevronLeft,
  ChevronRight,
  Flower2,
  Gamepad2,
  Sparkles,
  TreePine,
} from 'lucide-react';
import { ISLAND_GAMES } from '@/games/core';
import { getDailyElementQuest, isDailyQuestCompleted } from '@/lib/data/dailyQuest';
import { GAMES, ISLANDS, getIslandBySlug } from '@/lib/data/islands';
import type { WorldFocusTarget } from '@/components/three/WorldMapScene';
import { getKalpavrikshaStage, useAppStore } from '@/store/useAppStore';
import { useHydrated } from '@/components/games/useHydrated';
import { useRouteFlow } from '@/components/layout/RouteFlowProvider';
import { playTone } from '@/lib/audio/soundEffects';
import { KrishnaAvatar } from '@/components/krishna/KrishnaAvatar';
import { KrishnaMentorDrawer } from '@/components/krishna/KrishnaMentorDrawer';

const WorldMapScene = dynamic(
  () => import('@/components/three/WorldMapScene'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#141132] text-sm text-slate-200">
        Awakening Panch Tatva Universe…
      </div>
    ),
  }
);

const TOUR_ORDER: WorldFocusTarget[] = [
  'prithvi',
  'jal',
  'agni',
  'vayu',
  'akash',
  'kalpavriksha',
];

export function WorldExplorer() {
  const hydrated = useHydrated();
  const { handleFlowLinkClick } = useRouteFlow();
  const crystals = useAppStore((s) => s.crystals);
  const sessions = useAppStore((s) => s.sessions);
  const mindfulnessCount = useAppStore((s) => s.mindfulnessCount);
  const crystalsAwardedByGame = useAppStore((s) => s.crystalsAwardedByGame);
  const storedReducedMotion = useAppStore((s) => s.settings.reducedMotion);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const reducedMotion = hydrated ? storedReducedMotion : false;

  const [hoveredTarget, setHoveredTarget] = useState<WorldFocusTarget | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<WorldFocusTarget | null>(null);
  const [mentorOpen, setMentorOpen] = useState(false);

  const dailyQuest = hydrated ? getDailyElementQuest() : null;
  const questDone = Boolean(
    dailyQuest && isDailyQuestCompleted(dailyQuest, sessions)
  );

  const hoverLeaveTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (hoverLeaveTimer.current !== null) {
        window.clearTimeout(hoverLeaveTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && selectedTarget) {
        setSelectedTarget(null);
      } else if (e.key === 'ArrowRight' && selectedTarget) {
        const idx = TOUR_ORDER.indexOf(selectedTarget);
        setSelectedTarget(TOUR_ORDER[(idx + 1) % TOUR_ORDER.length]);
      } else if (e.key === 'ArrowLeft' && selectedTarget) {
        const idx = TOUR_ORDER.indexOf(selectedTarget);
        setSelectedTarget(
          TOUR_ORDER[(idx - 1 + TOUR_ORDER.length) % TOUR_ORDER.length]
        );
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedTarget]);

  function handleHoverTarget(target: WorldFocusTarget | null) {
    if (hoverLeaveTimer.current !== null) {
      window.clearTimeout(hoverLeaveTimer.current);
      hoverLeaveTimer.current = null;
    }
    if (target !== null) {
      setHoveredTarget(target);
      return;
    }
    hoverLeaveTimer.current = window.setTimeout(() => {
      setHoveredTarget(null);
      hoverLeaveTimer.current = null;
    }, 240);
  }

  function handleSelectTarget(target: WorldFocusTarget) {
    setSelectedTarget(target);
    playTone(587.33, 0.2, 0.04, 'triangle', soundEnabled);
  }

  function stepSelected(dir: -1 | 1) {
    const current = selectedTarget ?? 'prithvi';
    const idx = TOUR_ORDER.indexOf(current);
    const next = TOUR_ORDER[(idx + dir + TOUR_ORDER.length) % TOUR_ORDER.length];
    handleSelectTarget(next);
  }

  const hoveredIsland =
    !selectedTarget && hoveredTarget && hoveredTarget !== 'kalpavriksha'
      ? getIslandBySlug(hoveredTarget)
      : undefined;
  const hoveredGame = hoveredIsland ? GAMES[hoveredIsland.gameId] : undefined;

  const selectedIsland =
    selectedTarget && selectedTarget !== 'kalpavriksha'
      ? getIslandBySlug(selectedTarget)
      : undefined;
  const selectedGame = selectedIsland ? GAMES[selectedIsland.gameId] : undefined;

  const kalpaStage = getKalpavrikshaStage({
    crystals: hydrated ? crystals : 0,
    sessions: hydrated ? sessions : [],
    mindfulnessCount: hydrated ? mindfulnessCount : 0,
  });

  const motionProps = reducedMotion
    ? { initial: false, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.1 } }
    : {
        initial: { opacity: 0, y: 14, scale: 0.98 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 10, scale: 0.98 },
        transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <section
      aria-label="Yukti Five-Island Universe"
      className="relative h-dvh min-h-[600px] w-full overflow-hidden bg-[#141132]"
    >
      <h1 className="visually-hidden">Yukti Five-Island Universe</h1>

      {/* Full-bleed interactive 3D world */}
      <div className="absolute inset-0">
        <WorldMapScene
          hoveredTarget={hoveredTarget}
          selectedTarget={selectedTarget}
          crystals={hydrated ? crystals : 0}
          crystalsAwardedByGame={hydrated ? crystalsAwardedByGame : {}}
          reducedMotion={reducedMotion}
          onHover={handleHoverTarget}
          onSelect={handleSelectTarget}
          onClearSelection={() => setSelectedTarget(null)}
        />
      </div>

      {/* Top HUD Bar: Compact Realm Progress + Daily Quest + Lore Codex + Return CTA */}
      <div className="pointer-events-none relative z-10 flex flex-wrap items-center justify-between gap-2.5 px-4 pt-28 sm:px-6 sm:pt-20">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleSelectTarget('kalpavriksha')}
            className="yukti-glass inline-flex min-h-10 items-center gap-3 rounded-full px-4 py-1.5 text-xs transition hover:border-[#D8B978]/60"
            title="Focus Kalpavriksha progress"
          >
            <span className="font-semibold text-[#EFE4C8]">
              {hydrated ? crystals : 0}/5 Realms
            </span>
            <span className="flex items-center gap-1.5" aria-hidden="true">
              {ISLANDS.map((isl) => {
                const lit = hydrated && Boolean(crystalsAwardedByGame[isl.gameId]);
                return (
                  <span
                    key={isl.slug}
                    className="h-2 w-2 rounded-full transition-opacity"
                    style={{
                      backgroundColor: isl.accentHex,
                      opacity: lit ? 1 : 0.28,
                      boxShadow: lit ? `0 0 8px ${isl.accentHex}` : 'none',
                    }}
                  />
                );
              })}
            </span>
          </button>

          {dailyQuest ? (
            <button
              type="button"
              onClick={() => handleSelectTarget(dailyQuest.slug)}
              className="yukti-glass inline-flex min-h-9 items-center gap-2 rounded-full border border-[#D8B978]/40 px-3.5 py-1 text-[11px] font-medium text-[#EFE4C8] transition hover:border-[#D8B978]"
              title={dailyQuest.prompt}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: dailyQuest.accentHex }}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Today:</span>
              <strong className="text-white">{dailyQuest.islandName}</strong>
              {questDone ? (
                <span className="text-emerald-300">✓</span>
              ) : (
                <span className="text-[#D8B978]">Quest</span>
              )}
            </button>
          ) : null}

          <Link
            href="/codex"
            onClick={(e) =>
              handleFlowLinkClick(e, '/codex', {
                label: 'Opening Panch Tatva Codex',
              })
            }
            className="yukti-glass inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold text-slate-200 transition hover:border-[#D8B978]/55 hover:text-[#EFE4C8]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
            <span className="hidden sm:inline">Lore Codex</span>
          </Link>

          <Link
            href="/focus-guide"
            onClick={(e) =>
              handleFlowLinkClick(e, '/focus-guide', {
                label: 'Opening Focus & Neural Guide',
                accentHex: '#2DD4BF',
              })
            }
            aria-label="Science-Backed Focus Guide"
            className="yukti-glass inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold text-slate-200 transition hover:border-teal-300/55 hover:text-teal-200"
          >
            <Brain className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
            <span className="hidden sm:inline">Focus Guide</span>
          </Link>
        </div>

        {/* Return CTA when an island is selected */}
        <AnimatePresence mode="wait">
          {selectedTarget ? (
            <motion.button
              key="return-btn"
              type="button"
              onClick={() => setSelectedTarget(null)}
              {...motionProps}
              className="pointer-events-auto inline-flex min-h-10 items-center gap-2 rounded-full border border-[#D8B978]/60 bg-[#090B1A]/85 px-4 py-2 text-xs font-semibold text-[#EFE4C8] shadow-lg backdrop-blur hover:bg-[#1B1838]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Return to World Map
              <span className="hidden rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-slate-300 sm:inline">
                Esc
              </span>
            </motion.button>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Floating Hover Preview Card (surfaces when hovering either 3D islands or bottom dock pills) */}
      <AnimatePresence mode="wait">
        {!selectedTarget && hoveredIsland && hoveredGame ? (
          <motion.div
            key={`hover-card-${hoveredIsland.slug}`}
            initial={reducedMotion ? false : { opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            aria-live="polite"
            className="pointer-events-none fixed inset-x-0 bottom-20 z-20 mx-auto flex max-w-md justify-center px-4 sm:bottom-24"
          >
            <div className="yukti-hud-frame w-full rounded-2xl border border-[#D8B978]/45 bg-[#080A1E]/90 p-4 shadow-[0_18px_46px_rgba(3,5,20,0.82)] backdrop-blur-xl">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-[#090B1A]"
                  style={{ backgroundColor: hoveredIsland.accentHex }}
                >
                  {hoveredIsland.elementLabel} · {hoveredIsland.skillDomain}
                </span>
                <span className="text-[11px] font-medium text-[#EFE4C8]">
                  {hydrated && crystalsAwardedByGame[hoveredGame.id]
                    ? 'Crystal Awakened ✦'
                    : 'Crystal Waiting'}
                </span>
              </div>
              <p className="mt-2 text-base font-semibold text-white">
                {hoveredIsland.name} — {hoveredGame.title}
              </p>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-300">
                {hoveredIsland.description}
              </p>
              <p className="mt-2 text-[11px] font-semibold text-[#D8B978]">
                Click island or pill to zoom in &amp; enter realm →
              </p>
            </div>
          </motion.div>
        ) : !selectedTarget && hoveredTarget === 'kalpavriksha' ? (
          <motion.div
            key="hover-card-kalpa"
            initial={reducedMotion ? false : { opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            aria-live="polite"
            className="pointer-events-none fixed inset-x-0 bottom-20 z-20 mx-auto flex max-w-md justify-center px-4 sm:bottom-24"
          >
            <div className="yukti-hud-frame w-full rounded-2xl border border-[#D8B978]/45 bg-[#080A1E]/90 p-4 shadow-[0_18px_46px_rgba(3,5,20,0.82)] backdrop-blur-xl">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D8B978] px-2.5 py-0.5 text-[11px] font-semibold text-[#090B1A]">
                  <TreePine className="h-3 w-3" aria-hidden="true" />
                  Heart of Yukti
                </span>
                <span className="text-[11px] font-medium text-[#EFE4C8]">
                  Stage {kalpaStage.stage}/5 · {hydrated ? crystals : 0}/5 Crystals
                </span>
              </div>
              <p className="mt-2 text-base font-semibold text-white">
                Kalpavriksha — {kalpaStage.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Your wish-fulfilling cosmic tree grows brighter with every elemental
                crystal and Shanti Sthal session ({kalpaStage.progressPct}% awakened).
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Selected Island / Kalpavriksha Inspector Panel */}
      <AnimatePresence mode="wait">
        {selectedIsland && selectedGame ? (
          <motion.div
            key={`panel-${selectedIsland.slug}`}
            {...motionProps}
            className="pointer-events-none absolute inset-x-0 bottom-28 z-10 flex justify-end px-4 sm:bottom-24 sm:px-6"
          >
            <div
              aria-live="polite"
              className="pointer-events-auto yukti-glass max-h-[calc(100dvh-16rem)] w-full max-w-md overflow-y-auto rounded-3xl p-5 sm:max-h-none sm:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded-full px-3 py-0.5 text-xs font-semibold text-[#090B1A]"
                  style={{ backgroundColor: selectedIsland.accentHex }}
                >
                  {selectedIsland.elementLabel} · {selectedIsland.skillDomain}
                </span>
                {hydrated && crystalsAwardedByGame[selectedGame.id] ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#D8B978]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Crystal Awakened
                  </span>
                ) : (
                  <span className="text-xs text-slate-400">Crystal Waiting</span>
                )}
              </div>

              <h2 className="mt-3 text-2xl font-semibold text-white">
                {selectedIsland.name} — {selectedGame.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                {selectedIsland.description}
              </p>
              <p className="mt-2 text-xs italic text-slate-400">
                {selectedIsland.lore}
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link
                  href={`/play/${selectedGame.id}`}
                  onClick={(e) =>
                    handleFlowLinkClick(e, `/play/${selectedGame.id}`, {
                      label: `Entering ${selectedGame.title}`,
                      accentHex: selectedIsland.accentHex,
                    })
                  }
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D8B978] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A] transition hover:bg-[#EFE4C8]"
                >
                  <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                  Play {selectedGame.title}
                </Link>
                <Link
                  href={`/island/${selectedIsland.slug}`}
                  onClick={(e) =>
                    handleFlowLinkClick(e, `/island/${selectedIsland.slug}`, {
                      label: `Approaching ${selectedIsland.name}`,
                      accentHex: selectedIsland.accentHex,
                    })
                  }
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/25 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
                >
                  Sanctuary Info
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {/* Direct Links to Lantern, Flexibility & Bonus Games on this Island */}
              {(() => {
                const realmExtras = ISLAND_GAMES.filter(
                  (g) => g.island === selectedIsland.slug
                );
                return (
                  <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D8B978]">
                      More {selectedIsland.name} Games &amp; Lantern Labs
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedIsland.slug === 'jal' ? (
                        <Link
                          href="/emotion-ocean"
                          onClick={(e) =>
                            handleFlowLinkClick(e, '/emotion-ocean', {
                              label: 'Opening Emotion Ocean',
                              accentHex: selectedIsland.accentHex,
                            })
                          }
                          className="inline-flex min-h-8 items-center rounded-full border border-cyan-300/45 bg-cyan-400/15 px-3 py-1 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-400/25"
                        >
                          Emotion Ocean
                        </Link>
                      ) : null}
                      {selectedIsland.slug === 'akash' ? (
                        <Link
                          href="/shanti"
                          onClick={(e) =>
                            handleFlowLinkClick(e, '/shanti', {
                              label: 'Entering Shanti Sthal',
                              accentHex: '#2DD4BF',
                            })
                          }
                          className="inline-flex min-h-8 items-center rounded-full border border-teal-300/45 bg-teal-400/15 px-3 py-1 text-[11px] font-semibold text-teal-100 hover:bg-teal-400/25"
                        >
                          Guided Breathing
                        </Link>
                      ) : null}
                      {realmExtras.map((extra) => (
                        <Link
                          key={extra.id}
                          href={`/island/${selectedIsland.slug}/${extra.id}`}
                          onClick={(e) =>
                            handleFlowLinkClick(
                              e,
                              `/island/${selectedIsland.slug}/${extra.id}`,
                              {
                                label: `Opening ${extra.title}`,
                                accentHex: selectedIsland.accentHex,
                              }
                            )
                          }
                          className="inline-flex min-h-8 items-center rounded-full border border-white/20 bg-white/5 px-3 py-1 text-[11px] font-medium text-slate-200 transition hover:border-[#D8B978]/60 hover:text-white"
                        >
                          {extra.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Island Tour Controls */}
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                <button
                  type="button"
                  onClick={() => stepSelected(-1)}
                  className="inline-flex min-h-8 items-center gap-1 rounded-full px-2.5 py-1 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous Realm
                </button>
                <button
                  type="button"
                  onClick={() => stepSelected(1)}
                  className="inline-flex min-h-8 items-center gap-1 rounded-full px-2.5 py-1 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  Next Realm
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        ) : selectedTarget === 'kalpavriksha' ? (
          <motion.div
            key="panel-kalpa"
            {...motionProps}
            className="pointer-events-none absolute inset-x-0 bottom-28 z-10 flex justify-end px-4 sm:bottom-24 sm:px-6"
          >
            <div
              aria-live="polite"
              className="pointer-events-auto yukti-glass max-h-[calc(100dvh-16rem)] w-full max-w-md overflow-y-auto rounded-3xl p-5 sm:max-h-none sm:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D8B978] px-3 py-0.5 text-xs font-semibold text-[#090B1A]">
                  <TreePine className="h-3.5 w-3.5" aria-hidden="true" />
                  Heart of Yukti
                </span>
                <span className="text-xs font-semibold text-[#EFE4C8]">
                  Stage {kalpaStage.stage}/5 · {hydrated ? crystals : 0}/5 Crystals
                </span>
              </div>
              <h2 className="mt-3 text-2xl font-semibold text-white">
                Kalpavriksha — {kalpaStage.label}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                Your wish-fulfilling tree grows with every island crystal, game
                session, and mindful pause in Shanti Sthal.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link
                  href="/dashboard"
                  onClick={(e) =>
                    handleFlowLinkClick(e, '/dashboard', {
                      label: 'Opening Kalpavriksha Growth',
                    })
                  }
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D8B978] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A] hover:bg-[#EFE4C8]"
                >
                  View Growth &amp; Dashboard
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                <button
                  type="button"
                  onClick={() => stepSelected(-1)}
                  className="inline-flex min-h-8 items-center gap-1 rounded-full px-2.5 py-1 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous Realm
                </button>
                <button
                  type="button"
                  onClick={() => stepSelected(1)}
                  className="inline-flex min-h-8 items-center gap-1 rounded-full px-2.5 py-1 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  Next Realm
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Bottom-left N Compass */}
      <button
        type="button"
        onClick={() => {
          setSelectedTarget(null);
          setHoveredTarget(null);
        }}
        aria-label="Reset camera to full World Map"
        title="Center World Map"
        className="absolute bottom-16 left-4 z-10 hidden h-12 w-12 items-center justify-center rounded-full border border-[#D8B978]/55 bg-[#090B1A]/80 font-serif text-base font-bold text-[#EFE4C8] shadow-lg backdrop-blur transition hover:border-[#D8B978] hover:scale-105 sm:bottom-5 sm:left-20 sm:inline-flex"
      >
        N
      </button>

      {/* Bottom-center organized dock (Kalpavriksha + 5 Realms) */}
      <nav
        aria-label="Island selector"
        className="absolute inset-x-0 bottom-3 z-10 mx-auto flex max-w-2xl items-center justify-center px-2.5 sm:bottom-5 sm:px-3"
      >
        <div className="yukti-glass flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl px-2 py-1.5 sm:flex-nowrap sm:gap-1.5 sm:rounded-full sm:px-3.5">
          {ISLANDS.map((island) => {
            const isSelected = selectedTarget === island.slug;
            const isHovered = !selectedTarget && hoveredTarget === island.slug;
            const hasCrystal =
              hydrated && Boolean(crystalsAwardedByGame[island.gameId]);
            return (
              <button
                key={island.slug}
                type="button"
                onClick={() =>
                  isSelected
                    ? setSelectedTarget(null)
                    : handleSelectTarget(island.slug)
                }
                onMouseEnter={() => handleHoverTarget(island.slug)}
                onMouseLeave={() => handleHoverTarget(null)}
                onFocus={() => handleHoverTarget(island.slug)}
                onBlur={() => handleHoverTarget(null)}
                aria-pressed={isSelected}
                className={`inline-flex min-h-8 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition sm:min-h-9 sm:text-xs ${
                  isSelected
                    ? 'bg-[#D8B978] text-[#090B1A] shadow-[0_0_14px_rgba(216,185,120,0.45)]'
                    : isHovered
                    ? 'bg-white/15 text-[#EFE4C8] ring-1 ring-[#D8B978]/60'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full sm:h-2.5 sm:w-2.5"
                  style={{
                    backgroundColor: isSelected ? '#090B1A' : island.accentHex,
                  }}
                  aria-hidden="true"
                />
                {island.name}
                {hasCrystal ? (
                  <span className={isSelected ? 'text-[#090B1A]' : 'text-[#D8B978]'}>
                    ✦
                  </span>
                ) : null}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() =>
              selectedTarget === 'kalpavriksha'
                ? setSelectedTarget(null)
                : handleSelectTarget('kalpavriksha')
            }
            onMouseEnter={() => handleHoverTarget('kalpavriksha')}
            onMouseLeave={() => handleHoverTarget(null)}
            onFocus={() => handleHoverTarget('kalpavriksha')}
            onBlur={() => handleHoverTarget(null)}
            aria-pressed={selectedTarget === 'kalpavriksha'}
            className={`inline-flex min-h-8 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition sm:min-h-9 sm:text-xs ${
              selectedTarget === 'kalpavriksha'
                ? 'bg-[#D8B978] text-[#090B1A]'
                : 'text-[#EFE4C8] hover:bg-white/10'
            }`}
          >
            <TreePine className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kalpavriksha</span>
          </button>
        </div>
      </nav>

      {/* Bottom-right Krishna Companion Pill (desktop) */}
      <AnimatePresence>
        {!selectedTarget ? (
          <motion.div
            key="krishna-pill"
            {...motionProps}
            className="absolute right-6 bottom-5 z-10 hidden lg:block"
          >
            <div className="yukti-glass flex max-w-xs items-center gap-3 rounded-2xl px-4 py-3">
              <button
                type="button"
                onClick={() => setMentorOpen(true)}
                className="shrink-0 rounded-full transition hover:scale-105"
                aria-label="Open Krishna Mentor wisdom drawer"
              >
                <KrishnaAvatar size={46} />
              </button>
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => setMentorOpen(true)}
                  className="text-left text-xs font-medium leading-snug text-slate-200 hover:text-[#EFE4C8]"
                >
                  Ask Krishna for Daily Gita Wisdom or realm lore →
                </button>
                <div className="mt-1 flex items-center gap-3 text-[11px] font-semibold">
                  <Link
                    href="/shanti"
                    onClick={(e) =>
                      handleFlowLinkClick(e, '/shanti', {
                        label: 'Entering Shanti Sthal',
                        accentHex: '#2DD4BF',
                      })
                    }
                    className="inline-flex items-center gap-1 text-teal-300 hover:underline"
                  >
                    <Flower2 className="h-3 w-3" aria-hidden="true" />
                    Shanti Sthal
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <KrishnaMentorDrawer
        open={mentorOpen}
        onClose={() => setMentorOpen(false)}
        defaultSlug={dailyQuest?.slug ?? 'prithvi'}
      />
    </section>
  );
}
