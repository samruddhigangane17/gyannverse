'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Flower2, Sparkles, TreePine } from 'lucide-react';
import { GAMES, ISLANDS, getIslandBySlug } from '@/lib/data/islands';
import type { WorldFocusTarget } from '@/components/three/WorldMapScene';
import { getKalpavrikshaStage, useAppStore } from '@/store/useAppStore';
import { useHydrated } from '@/components/games/useHydrated';
import { playTone } from '@/lib/audio/soundEffects';
import { KrishnaAvatar } from '@/components/krishna/KrishnaAvatar';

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

export function WorldExplorer() {
  const hydrated = useHydrated();
  const crystals = useAppStore((s) => s.crystals);
  const sessions = useAppStore((s) => s.sessions);
  const mindfulnessCount = useAppStore((s) => s.mindfulnessCount);
  const crystalsAwardedByGame = useAppStore((s) => s.crystalsAwardedByGame);
  const reducedMotion = useAppStore((s) => s.settings.reducedMotion);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);

  const [hoveredTarget, setHoveredTarget] = useState<WorldFocusTarget | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<WorldFocusTarget | null>(null);

  const hoverLeaveTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (hoverLeaveTimer.current !== null) {
        window.clearTimeout(hoverLeaveTimer.current);
      }
    };
  }, []);

  function handleHoverTarget(target: WorldFocusTarget | null) {
    if (hoverLeaveTimer.current !== null) {
      window.clearTimeout(hoverLeaveTimer.current);
      hoverLeaveTimer.current = null;
    }
    if (target !== null) {
      setHoveredTarget(target);
      return;
    }
    // Brief hysteresis prevents zoom flicker when camera moves under the cursor
    hoverLeaveTimer.current = window.setTimeout(() => {
      setHoveredTarget(null);
      hoverLeaveTimer.current = null;
    }, 320);
  }

  function handleSelectTarget(target: WorldFocusTarget) {
    setSelectedTarget(target);
    playTone(587.33, 0.2, 0.04, 'triangle', soundEnabled);
  }

  const activeTarget = selectedTarget ?? hoveredTarget;
  const activeIsland =
    activeTarget && activeTarget !== 'kalpavriksha'
      ? getIslandBySlug(activeTarget)
      : undefined;
  const activeGame = activeIsland ? GAMES[activeIsland.gameId] : undefined;
  const kalpaStage = getKalpavrikshaStage({
    crystals: hydrated ? crystals : 0,
    sessions: hydrated ? sessions : [],
    mindfulnessCount: hydrated ? mindfulnessCount : 0,
  });

  return (
    <section
      aria-label="Yukti Five-Island Universe"
      className="relative h-dvh min-h-[600px] w-full overflow-hidden bg-[#141132]"
    >
      <h1 className="visually-hidden">Yukti Five-Island Universe</h1>

      {/* Full-bleed 3D / 2.5D illustrated world */}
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

      {/* Top-right Return button when zoomed/locked onto an island */}
      {selectedTarget ? (
        <div className="pointer-events-none relative z-10 flex justify-end px-4 pt-20 sm:px-6">
          <button
            type="button"
            onClick={() => setSelectedTarget(null)}
            className="pointer-events-auto inline-flex min-h-10 items-center gap-2 rounded-full border border-[#D8B978]/60 bg-[#090B1A]/85 px-4 py-2 text-xs font-semibold text-[#EFE4C8] shadow-lg backdrop-blur hover:bg-[#1B1838]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Return to World Map
          </button>
        </div>
      ) : null}

      {/* Hovered or Selected Island Info Card */}
      {activeIsland && activeGame ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-20 z-10 flex justify-end px-4 sm:bottom-24 sm:px-6">
          <div
            aria-live="polite"
            onMouseEnter={() => handleHoverTarget(activeIsland.slug)}
            onMouseLeave={() => handleHoverTarget(null)}
            className="pointer-events-auto yukti-glass w-full max-w-md rounded-2xl p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="rounded-full px-3 py-0.5 text-xs font-semibold text-[#090B1A]"
                style={{ backgroundColor: activeIsland.accentHex }}
              >
                {activeIsland.elementLabel} · {activeIsland.skillDomain}
              </span>
              {hydrated && crystalsAwardedByGame[activeGame.id] ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#D8B978]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Crystal Held
                </span>
              ) : null}
            </div>

            <h2 className="mt-3 text-2xl font-semibold text-white">
              {activeIsland.name} — {activeGame.title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-300">
              {activeIsland.description}
            </p>
            <p className="mt-2 text-xs italic text-slate-400">
              {activeIsland.lore}
            </p>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <Link
                href={`/island/${activeIsland.slug}`}
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#D8B978] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A] hover:bg-[#EFE4C8]"
              >
                Enter Island
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href={`/play/${activeGame.id}`}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/25 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                Play {activeGame.title}
              </Link>
            </div>
          </div>
        </div>
      ) : activeTarget === 'kalpavriksha' ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-20 z-10 flex justify-end px-4 sm:bottom-24 sm:px-6">
          <div
            aria-live="polite"
            onMouseEnter={() => handleHoverTarget('kalpavriksha')}
            onMouseLeave={() => handleHoverTarget(null)}
            className="pointer-events-auto yukti-glass w-full max-w-md rounded-2xl p-5"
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
            <p className="mt-1.5 text-sm text-slate-300">
              The wish-fulfilling cosmic tree grows brighter with every element crystal,
              island session, and mindful pause in Shanti Sthal.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <Link
                href="/dashboard"
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#D8B978] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A] hover:bg-[#EFE4C8]"
              >
                View Growth &amp; Dashboard
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      ) : null}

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

      {/* Bottom-center 5-island dock */}
      <nav
        aria-label="Island selector"
        className="absolute inset-x-0 bottom-3 z-10 mx-auto flex max-w-xl flex-wrap items-center justify-center gap-1.5 px-3 sm:bottom-5 sm:gap-2"
      >
        <div className="yukti-glass flex flex-wrap items-center justify-center gap-1 rounded-full px-3 py-1.5 sm:gap-2 sm:px-4">
          {ISLANDS.map((island) => {
            const isActive = activeTarget === island.slug;
            const hasCrystal =
              hydrated && Boolean(crystalsAwardedByGame[island.gameId]);
            return (
              <button
                key={island.slug}
                type="button"
                onClick={() => handleSelectTarget(island.slug)}
                onMouseEnter={() => handleHoverTarget(island.slug)}
                onMouseLeave={() => handleHoverTarget(null)}
                aria-pressed={selectedTarget === island.slug}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-[#D8B978]/25 text-[#EFE4C8] ring-1 ring-[#D8B978]'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: island.accentHex }}
                  aria-hidden="true"
                />
                {island.name}
                {hasCrystal ? <span className="text-[#D8B978]">✦</span> : null}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Bottom-right Krishna Companion Pill */}
      {!activeTarget ? (
        <Link
          href="/shanti"
          className="yukti-glass group absolute right-6 bottom-5 z-10 hidden max-w-xs items-center gap-3 rounded-2xl px-4 py-3 transition hover:border-[#D8B978]/55 lg:flex"
        >
          <KrishnaAvatar size={46} />
          <div className="min-w-0 flex-1">
            <p className="text-xs leading-snug text-slate-200">
              Explore the five elements, complete games and earn your crystals.
            </p>
            <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-teal-300">
              <Flower2 className="h-3 w-3" aria-hidden="true" />
              Visit Shanti Sthal
            </span>
          </div>
          <ArrowRight
            className="h-4 w-4 shrink-0 text-[#D8B978] transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      ) : null}
    </section>
  );
}
