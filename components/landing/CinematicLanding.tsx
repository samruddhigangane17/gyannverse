'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useHydrated } from '@/components/games/useHydrated';
import { useRouteFlow } from '@/components/layout/RouteFlowProvider';
import { useYuktiTour } from '@/components/tour/YuktiGuidedTour';
import { syncCosmicPad } from '@/lib/audio/soundEffects';
import { getIslandBySlug } from '@/lib/data/islands';
import { useAppStore } from '@/store/useAppStore';

const LandingUniverseScene = dynamic(
  () => import('@/components/three/LandingUniverseScene'),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full bg-[radial-gradient(ellipse_at_center,#1b1448_0%,#040615_75%)]" />
    ),
  }
);

export function CinematicLanding() {
  const { navigateWithFlow } = useRouteFlow();
  const { openWelcome } = useYuktiTour();
  const hydrated = useHydrated();
  const storedReducedMotion = useAppStore((s) => s.settings.reducedMotion);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const crystals = useAppStore((s) => s.crystals);
  const sessions = useAppStore((s) => s.sessions);
  const mindfulnessCount = useAppStore((s) => s.mindfulnessCount);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const reducedMotion = hydrated ? storedReducedMotion : false;
  const isReturning =
    hydrated && (sessions.length > 0 || crystals > 0 || mindfulnessCount > 0);
  const lastSessionIsland = sessions[0]?.islandSlug
    ? getIslandBySlug(sessions[0].islandSlug)
    : undefined;
  const continueHref = lastSessionIsland
    ? `/island/${lastSessionIsland.slug}`
    : mindfulnessCount > 0 && sessions.length === 0
    ? '/shanti'
    : '/world';

  const [warping, setWarping] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);

  const pauseAnimations = reducedMotion || motionPaused;

  useEffect(() => {
    syncCosmicPad(hydrated && soundEnabled);
    return () => syncCosmicPad(false);
  }, [hydrated, soundEnabled]);

  function navigateEntrance(targetHref: string, label: string) {
    if (warping) return;
    setWarping(true);
    navigateWithFlow(targetHref, {
      label,
      delayMs: 420,
    });
  }

  function handleEnterYukti() {
    if (isReturning) {
      navigateEntrance(
        continueHref,
        lastSessionIsland
          ? `Returning to ${lastSessionIsland.name}`
          : 'Returning to Yukti'
      );
      return;
    }
    navigateEntrance('/story', 'Diving Into the Universe');
  }

  return (
    <section
      aria-label="Yukti Cosmic Entrance"
      className="relative flex h-dvh min-h-[560px] w-full flex-col items-center justify-center overflow-hidden bg-[#040615] px-4 select-none"
    >
      <h1 className="visually-hidden">YUKTI</h1>

      {/* Moving 3D Nebula, Twinkling Stars, Stardust & Volumetric Horizon Clouds */}
      <div className="pointer-events-none absolute inset-0">
        <LandingUniverseScene
          warping={warping}
          reducedMotion={reducedMotion}
          paused={motionPaused}
        />
      </div>

      {/* Subtle atmospheric warp fade */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          warping ? 'bg-[#040615] opacity-90' : 'opacity-0'
        }`}
      />

      {/* Centered Emblem & Logo Stage */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
        animate={
          warping
            ? { opacity: 0, scale: 1.24, filter: 'blur(6px)' }
            : { opacity: 1, scale: 1, filter: 'blur(0px)' }
        }
        transition={{ duration: warping ? 0.55 : 1.05, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex w-full max-w-[680px] flex-col items-center justify-center pb-8 sm:pb-6"
      >
        <div
          className={`relative w-full ${
            pauseAnimations ? '' : 'yukti-animate-float'
          } ${motionPaused ? 'yukti-motion-paused' : ''}`}
        >
          {/* Breathing golden-violet cosmic aura behind lotus & meditative center */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-[18%] left-1/2 h-[54%] w-[56%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(245,204,116,0.22)_0%,rgba(124,58,237,0.14)_48%,transparent_72%)] blur-2xl ${
              pauseAnimations ? '' : 'yukti-animate-aura'
            } ${motionPaused ? 'yukti-motion-paused' : ''}`}
          />

          {/* Delicate rotating celestial orbital ring framing the upper halo */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 400"
            className={`pointer-events-none absolute top-[2%] left-1/2 w-[56%] -translate-x-1/2 opacity-35 ${
              pauseAnimations ? '' : 'yukti-animate-orbit'
            } ${motionPaused ? 'yukti-motion-paused' : ''}`}
          >
            <circle
              cx="200"
              cy="200"
              r="182"
              fill="none"
              stroke="#D8B978"
              strokeWidth="1"
              strokeDasharray="3 10"
            />
            <circle cx="200" cy="18" r="2.2" fill="#FDE68A" />
            <circle cx="200" cy="382" r="2.2" fill="#FDE68A" />
          </svg>

          {/* Soft radial twinkle halos aligned behind apex & crown stars */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-[4%] left-[49.3%] h-10 w-10 -translate-x-1/2 rounded-full bg-[#FFE8A3]/40 blur-md ${
              pauseAnimations ? '' : 'yukti-animate-twinkle'
            } ${motionPaused ? 'yukti-motion-paused' : ''}`}
          />

          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-[45%] left-[79.2%] h-8 w-8 -translate-x-1/2 rounded-full bg-[#FDE68A]/35 blur-md ${
              pauseAnimations ? '' : 'yukti-animate-twinkle'
            } ${motionPaused ? 'yukti-motion-paused' : ''}`}
            style={{ animationDelay: '1.6s' }}
          />

          {/* Clickable Visual Emblem & Masked Gold Sheen (CTA button below is the single keyboard/SR focus trigger) */}
          <div
            onClick={handleEnterYukti}
            aria-hidden="true"
            className="group relative block w-full cursor-pointer rounded-3xl"
          >
            <Image
              src="/images/yukti-emblem.webp"
              alt="Yukti golden lotus, peacock feather, and celestial emblem"
              width={1188}
              height={725}
              priority
              className="relative h-auto w-full drop-shadow-[0_0_26px_rgba(216,185,120,0.28)] transition-transform duration-500 ease-out group-hover:scale-[1.015]"
            />

            {/* Soft masked light sweep across the golden wordmark */}
            <span
              className="yukti-emblem-mask pointer-events-none absolute inset-0 overflow-hidden"
            >
              <span
                className={`block h-full w-1/3 bg-gradient-to-r from-transparent via-[#FFF7D6]/45 to-transparent ${
                  pauseAnimations ? 'opacity-0' : 'yukti-animate-sheen'
                } ${motionPaused ? 'yukti-motion-paused' : ''}`}
              />
            </span>
          </div>
        </div>

        {/* Single Minimal Enter / Continue Trigger */}
        <motion.button
          type="button"
          onClick={handleEnterYukti}
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.35 }}
          className="group mt-3 inline-flex min-h-11 items-center gap-2.5 rounded-full border border-[#D8B978]/45 bg-[#0A0C22]/55 px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.28em] text-[#EFE4C8] shadow-[0_0_24px_rgba(216,185,120,0.16)] backdrop-blur-md transition duration-300 hover:border-[#FDE68A]/80 hover:bg-[#19163A]/75 hover:text-white hover:shadow-[0_0_30px_rgba(216,185,120,0.34)] sm:mt-4"
        >
          <span>
            {isReturning ? 'Continue Where You Left Off' : 'Enter Yukti'}
          </span>
          <ArrowRight
            className="h-3.5 w-3.5 text-[#D8B978] transition-transform duration-300 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </motion.button>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5 text-[11px] font-medium text-slate-300/90">
          {isReturning ? (
            <>
              <button
                type="button"
                onClick={() => navigateEntrance('/world', 'Entering Panchabhoomi')}
                className="rounded-full border border-white/15 bg-[#07091A]/55 px-3 py-1 transition hover:border-[#D8B978]/45 hover:text-[#EFE4C8]"
              >
                World Map
              </button>
              <button
                type="button"
                onClick={() => navigateEntrance('/story', 'Replaying Yukti Story')}
                className="rounded-full border border-white/15 bg-[#07091A]/55 px-3 py-1 transition hover:border-[#D8B978]/45 hover:text-[#EFE4C8]"
              >
                Watch Story Intro
              </button>
            </>
          ) : null}
          <button
            type="button"
            onClick={openWelcome}
            className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/35 bg-[#07091A]/65 px-3.5 py-1 text-cyan-100 backdrop-blur-md transition hover:border-cyan-300/70 hover:bg-cyan-400/15"
          >
            <Compass className="h-3 w-3 text-cyan-300" aria-hidden="true" />
            Demo &amp; 8-Step Tour
          </button>
          <Link
            href="/tour"
            className="rounded-full border border-white/15 bg-[#07091A]/55 px-3 py-1 transition hover:border-[#D8B978]/45 hover:text-[#EFE4C8]"
          >
            Visual Guide
          </Link>
        </div>
      </motion.div>

      {/* Quiet WCAG Cosmic Audio & Motion Controls */}
      {hydrated ? (
        <button
          type="button"
          onClick={() => updateSettings({ soundEnabled: !soundEnabled })}
          aria-label={soundEnabled ? 'Mute cosmic ambience' : 'Enable cosmic ambience'}
          aria-pressed={soundEnabled}
          className={`absolute bottom-4 left-4 z-20 inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[11px] font-medium backdrop-blur-md transition ${
            soundEnabled
              ? 'border-[#D8B978]/65 bg-[#1B163C]/75 text-[#EFE4C8] shadow-[0_0_18px_rgba(216,185,120,0.22)]'
              : 'border-white/15 bg-[#07091A]/55 text-slate-300/80 hover:border-[#D8B978]/50 hover:text-[#EFE4C8]'
          }`}
        >
          {soundEnabled ? (
            <Volume2 className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
          ) : (
            <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">
            {soundEnabled ? 'Cosmic Sound On' : 'Cosmic Sound'}
          </span>
        </button>
      ) : null}

      {!reducedMotion ? (
        <button
          type="button"
          onClick={() => setMotionPaused((p) => !p)}
          aria-label={motionPaused ? 'Play cosmic animation' : 'Pause cosmic animation'}
          title={motionPaused ? 'Play cosmic animation' : 'Pause cosmic animation'}
          className="absolute right-4 bottom-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#07091A]/55 text-slate-300/75 backdrop-blur-md transition hover:border-[#D8B978]/50 hover:text-[#EFE4C8]"
        >
          {motionPaused ? (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      ) : null}
    </section>
  );
}
