'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  Compass,
  Droplets,
  Flame,
  Gem,
  Leaf,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { ISLANDS } from '@/lib/data/islands';
import { useHydrated } from '@/components/games/useHydrated';
import { useRouteFlow } from '@/components/layout/RouteFlowProvider';
import { syncCosmicPad } from '@/lib/audio/soundEffects';
import { useAppStore } from '@/store/useAppStore';
import type { IslandSlug } from '@/types';

const STORY_CHAPTERS = [
  {
    id: 'awakening',
    numeral: '01',
    eyebrow: 'Chapter I · The Quiet Awakening',
    title: 'Krishna Whispers Through Cosmic Stillness',
    body: 'Before stepping onto any floating realm, look inward. Krishna plays the melody that harmonizes memory, emotion, focus, logic, and imagination.',
  },
  {
    id: 'elements',
    numeral: '02',
    eyebrow: 'Chapter II · Panch Tatva',
    title: 'Five Living Islands Above the Cloud Sea',
    body: 'Prithvi roots memory, Jal nurtures empathy, Agni sharpens logic, Vayu clarifies attention, and Akash sets creativity soaring—anchored by the golden Kalpavriksha.',
  },
  {
    id: 'portal',
    numeral: '03',
    eyebrow: 'Chapter III · The Kalpavriksha Gate',
    title: 'Stepping Into the Living 3D Universe',
    body: 'Every game you complete lights an elemental crystal on the wish-fulfilling tree. Keep scrolling—or cross the gate now—to enter the interactive world.',
  },
] as const;

interface IslandPlacement {
  slug: IslandSlug;
  image: string;
  title: string;
  element: string;
  skill: string;
  accentHex: string;
  className: string;
  delay: number;
}

const ISLAND_CLUSTER: IslandPlacement[] = [
  {
    slug: 'prithvi',
    image: '/images/islands/prithvi.webp',
    title: 'Prithvi',
    element: 'Earth',
    skill: 'Memory & Roots',
    accentHex: '#4ADE80',
    className: 'top-[10%] left-[0%] z-30 w-[25%] sm:left-[0%] sm:w-[25.5%]',
    delay: 1.45,
  },
  {
    slug: 'vayu',
    image: '/images/islands/vayu.webp',
    title: 'Vayu',
    element: 'Air',
    skill: 'Focus & Breath',
    accentHex: '#7DD3FC',
    className: 'top-[13%] right-[1%] z-30 w-[25.5%] sm:right-[0%] sm:w-[26%]',
    delay: 1.62,
  },
  {
    slug: 'jal',
    image: '/images/islands/jal.webp',
    title: 'Jal',
    element: 'Water',
    skill: 'Empathy & Flow',
    accentHex: '#38BDF8',
    className: 'top-[51%] left-[6%] z-20 w-[26.5%] sm:left-[5%] sm:w-[27%]',
    delay: 1.78,
  },
  {
    slug: 'agni',
    image: '/images/islands/agni.webp',
    title: 'Agni',
    element: 'Fire',
    skill: 'Logic & Clarity',
    accentHex: '#FB923C',
    className: 'top-[60%] left-[37%] z-20 w-[26%] sm:top-[61%] sm:left-[36.5%] sm:w-[26.5%]',
    delay: 1.94,
  },
  {
    slug: 'akash',
    image: '/images/islands/akash.webp',
    title: 'Akash',
    element: 'Space',
    skill: 'Imagination',
    accentHex: '#C084FC',
    className: 'top-[49%] right-[2%] z-20 w-[27%] sm:right-[1%] sm:w-[27.5%]',
    delay: 2.1,
  },
];

function ElementGlyph({ slug }: { slug: IslandSlug }) {
  switch (slug) {
    case 'prithvi':
      return <Leaf className="h-3 w-3 text-[#4ADE80]" aria-hidden="true" />;
    case 'jal':
      return <Droplets className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />;
    case 'agni':
      return <Flame className="h-3 w-3 text-[#FB923C]" aria-hidden="true" />;
    case 'vayu':
      return <Wind className="h-3 w-3 text-[#7DD3FC]" aria-hidden="true" />;
    case 'akash':
      return <Sparkles className="h-3 w-3 text-[#C084FC]" aria-hidden="true" />;
  }
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function lerpRange(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function mapSegment(v: number, inMin: number, inMax: number) {
  return clamp01((v - inMin) / (inMax - inMin));
}

export function StoryExperience() {
  const { navigateWithFlow, handleFlowLinkClick } = useRouteFlow();
  const hydrated = useHydrated();
  const crystals = useAppStore((s) => s.crystals);
  const streakDays = useAppStore((s) => s.streakDays);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const storedReducedMotion = useAppStore((s) => s.settings.reducedMotion);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const reducedMotion = hydrated ? storedReducedMotion : false;

  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const krishnaRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const narrativeDeckRef = useRef<HTMLDivElement>(null);
  const islandsStageRef = useRef<HTMLDivElement>(null);
  const portalVeilRef = useRef<HTMLDivElement>(null);

  const smoothProgressRef = useRef(0);
  const navigatedRef = useRef(false);

  const [activeChapter, setActiveChapter] = useState(0);
  const [highlightedSlug, setHighlightedSlug] = useState<IslandSlug | null>(null);
  const [manualSlug, setManualSlug] = useState<IslandSlug | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    syncCosmicPad(hydrated && soundEnabled);
    return () => syncCosmicPad(false);
  }, [hydrated, soundEnabled]);

  // Incursion-style rAF smoothed scroll choreography engine
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let prevChapter = -1;
    let prevSlug: IslandSlug | null = null;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const el = containerRef.current;
      let target = 0;
      if (el) {
        const maxScroll = Math.max(1, el.scrollHeight - window.innerHeight);
        target = clamp01(window.scrollY / maxScroll);
      }

      const alpha = reducedMotion ? 1 : 1 - Math.exp(-8.5 * dt);
      const p =
        smoothProgressRef.current + (target - smoothProgressRef.current) * alpha;
      smoothProgressRef.current = Math.abs(target - p) < 0.0004 ? target : p;

      // 1. Update spotlight radial mask coordinates & progress bar smoothly via DOM/CSS vars
      if (stageRef.current) {
        const spotX = lerpRange(28, 56, mapSegment(p, 0, 0.65));
        const spotY = lerpRange(44, 48, mapSegment(p, 0, 0.7));
        const spotR =
          p < 0.7
            ? lerpRange(42, 62, mapSegment(p, 0, 0.65))
            : lerpRange(62, 92, mapSegment(p, 0.7, 1));
        stageRef.current.style.setProperty('--spot-x', `${spotX.toFixed(1)}%`);
        stageRef.current.style.setProperty('--spot-y', `${spotY.toFixed(1)}%`);
        stageRef.current.style.setProperty('--spot-r', `${spotR.toFixed(1)}%`);
      }

      if (progressBarRef.current) {
        const sx = Math.max(0.04, p);
        progressBarRef.current.style.transform = `scaleX(${sx})`;
      }

      // 2. Backdrop continuous zoom + subtle cosmic luminance increase
      if (backdropRef.current && !reducedMotion) {
        const bgScale = lerpRange(1.02, 1.24, p);
        const bgBright = lerpRange(0.84, 1.06, mapSegment(p, 0.1, 0.85));
        backdropRef.current.style.transform = `scale3d(${bgScale}, ${bgScale}, 1)`;
        backdropRef.current.style.filter = `brightness(${bgBright.toFixed(3)})`;
      }

      // 3. Krishna & Title Hero smoothly lift & soften out (0% -> 34%)
      if (krishnaRef.current) {
        const kFade = 1 - mapSegment(p, 0.08, 0.44) * 0.78;
        const kY = reducedMotion ? 0 : lerpRange(0, -34, mapSegment(p, 0, 0.55));
        krishnaRef.current.style.opacity = `${kFade}`;
        krishnaRef.current.style.transform = `translate3d(0, ${kY}px, 0)`;
      }

      if (heroTextRef.current) {
        const hFade = 1 - mapSegment(p, 0.04, 0.22);
        const hY = reducedMotion ? 0 : lerpRange(0, -28, mapSegment(p, 0.03, 0.24));
        heroTextRef.current.style.opacity = `${hFade}`;
        heroTextRef.current.style.transform = `translate3d(0, ${hY}px, 0)`;
        heroTextRef.current.style.pointerEvents = hFade < 0.2 ? 'none' : 'auto';
      }

      // 4. Narrative Deck glides smoothly into place (16% -> 88%) with crisp full opacity during Chapters II–III
      if (narrativeDeckRef.current) {
        const inAlpha = mapSegment(p, 0.16, 0.25);
        const outAlpha = 1 - mapSegment(p, 0.84, 0.94);
        const deckOpacity = clamp01(inAlpha * outAlpha);
        const deckY = reducedMotion ? 0 : lerpRange(24, 0, inAlpha);
        narrativeDeckRef.current.style.opacity = `${deckOpacity}`;
        narrativeDeckRef.current.style.transform = `translate3d(0, ${deckY}px, 0)`;
        narrativeDeckRef.current.style.pointerEvents =
          deckOpacity > 0.25 ? 'auto' : 'none';
      }

      // 5. Floating Island Archipelago smoothly pushes toward center stage as deck exits
      if (islandsStageRef.current && !reducedMotion) {
        const iScale =
          p < 0.72
            ? lerpRange(1.0, 1.1, mapSegment(p, 0, 0.72))
            : lerpRange(1.1, 1.46, mapSegment(p, 0.72, 1));
        const isDesktop = window.innerWidth >= 1024;
        const iTx = isDesktop
          ? p < 0.72
            ? lerpRange(0, -1.5, mapSegment(p, 0.15, 0.72))
            : lerpRange(-1.5, -14, mapSegment(p, 0.72, 0.98))
          : 0;
        islandsStageRef.current.style.transform = `translate3d(${iTx}%, 0, 0) scale(${iScale})`;
      }

      // 6. Luminous Portal Threshold expanding into /world (76% -> 100%)
      if (portalVeilRef.current) {
        const vAlpha = mapSegment(p, 0.78, 0.98);
        portalVeilRef.current.style.opacity = `${vAlpha}`;
      }

      // Threshold discrete state updates only when crossing boundaries
      const nextChapter = p < 0.3 ? 0 : p < 0.72 ? 1 : 2;
      if (nextChapter !== prevChapter) {
        prevChapter = nextChapter;
        setActiveChapter(nextChapter);
      }

      let nextSlug: IslandSlug | null = null;
      if (p >= 0.32 && p < 0.72) {
        const band = (p - 0.32) / 0.4;
        const idx = Math.min(ISLANDS.length - 1, Math.floor(band * ISLANDS.length));
        nextSlug = ISLANDS[idx]?.slug ?? null;
      }
      if (nextSlug !== prevSlug) {
        prevSlug = nextSlug;
        setHighlightedSlug(nextSlug);
      }

      if (p >= 0.96 && !navigatedRef.current) {
        navigatedRef.current = true;
        navigateWithFlow('/world', { label: 'Entering Panchabhoomi' });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [navigateWithFlow, reducedMotion]);

  function scrollToSectionFraction(fraction: number) {
    const el = containerRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollHeight - window.innerHeight);
    window.scrollTo({
      top: Math.round(maxScroll * fraction),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }

  function handleEnterWorldClick() {
    if (navigatedRef.current) return;
    navigatedRef.current = true;
    navigateWithFlow('/world', { label: 'Entering Panchabhoomi' });
  }

  const chapter = STORY_CHAPTERS[activeChapter] ?? STORY_CHAPTERS[0];
  const activeSlug = manualSlug ?? highlightedSlug;
  const activeSpotlightInfo = activeSlug
    ? ISLAND_CLUSTER.find((item) => item.slug === activeSlug)
    : undefined;

  return (
    <div
      ref={containerRef}
      className="relative h-[350vh] w-full bg-[#090B1E] text-slate-100"
    >
      {/* Fixed 100dvh Scrollytelling Stage */}
      <div
        ref={stageRef}
        className="sticky top-0 h-dvh min-h-[600px] w-full overflow-hidden"
        style={
          {
            '--spot-x': '28%',
            '--spot-y': '44%',
            '--spot-r': '42%',
          } as React.CSSProperties
        }
      >
        {/* Scroll Progress Accent Hairline */}
        <div
          ref={progressBarRef}
          aria-hidden="true"
          className="fixed top-0 right-0 left-0 z-50 h-0.5 origin-left bg-gradient-to-r from-[#D8B978] via-[#38BDF8] to-[#C084FC]"
          style={{ transform: 'scaleX(0.04)' }}
        />

        {/* Scrubbed Parallax Dusk Sky & Cloud Sea Backdrop */}
        <div
          ref={backdropRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 will-change-transform"
        >
          <Image
            src="/images/islands/world-backdrop.webp"
            alt=""
            fill
            priority
            className="object-cover object-center opacity-85"
          />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#08091C] via-[#171238]/65 to-transparent" />
        </div>

        {/* Dynamic Radial Spotlight Vignette (scrubbed via CSS variables) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              'radial-gradient(circle var(--spot-r) at var(--spot-x) var(--spot-y), rgba(30,27,75,0.08) 0%, rgba(7,9,26,0.52) 62%, rgba(4,6,18,0.88) 100%)',
          }}
        />

        {/* Bespoke Connected Storybook Navigation Bar */}
        <header className="relative z-30 mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 pt-4 sm:px-8 sm:pt-5">
          <Link
            href="/"
            onClick={(e) =>
              handleFlowLinkClick(e, '/', { label: 'Returning to Cosmic Core' })
            }
            className="group inline-flex items-center gap-2.5 rounded-full"
          >
            <Image
              src="/images/yukti-emblem.webp"
              alt="Yukti crest"
              width={64}
              height={39}
              className="h-8 w-auto drop-shadow-[0_0_12px_rgba(216,185,120,0.45)] transition group-hover:scale-105"
            />
            <span className="hidden flex-col leading-none sm:flex">
              <span className="text-sm font-bold tracking-[0.26em] text-[#EFE4C8] [font-family:var(--font-display),Georgia,serif]">
                YUKTI
              </span>
              <span className="mt-0.5 text-[8px] uppercase tracking-[0.28em] text-[#D8B978]/85">
                The Universe Within You
              </span>
            </span>
          </Link>

          <nav
            aria-label="Story navigation"
            className="hidden items-center gap-1 rounded-full border border-[#9386B8]/30 bg-[#090B1A]/65 px-2 py-1 backdrop-blur-md md:flex"
          >
            <Link
              href="/"
              onClick={(e) =>
                handleFlowLinkClick(e, '/', { label: 'Returning to Cosmic Core' })
              }
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              Home
            </Link>
            <span className="text-slate-600" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              onClick={() => scrollToSectionFraction(0.46)}
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-[#EFE4C8] transition hover:bg-white/10"
            >
              The Five Elements
            </button>
            <span className="text-slate-600" aria-hidden="true">
              |
            </span>
            <Link
              href="/shanti"
              onClick={(e) =>
                handleFlowLinkClick(e, '/shanti', {
                  label: 'Entering Shanti Sthal',
                  accentHex: '#2DD4BF',
                })
              }
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              Shanti Sthal
            </Link>
            <span className="text-slate-600" aria-hidden="true">
              |
            </span>
            <Link
              href="/dashboard"
              onClick={(e) =>
                handleFlowLinkClick(e, '/dashboard', {
                  label: 'Opening Your Journey',
                })
              }
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              Dashboard
            </Link>
            <span className="text-slate-600" aria-hidden="true">
              |
            </span>
            <Link
              href="/profile"
              onClick={(e) =>
                handleFlowLinkClick(e, '/profile', {
                  label: 'Sanctuary Settings',
                })
              }
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              Profile
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            {hydrated ? (
              <div className="flex items-center gap-1.5">
                <Link
                  href="/dashboard"
                  onClick={(e) =>
                    handleFlowLinkClick(e, '/dashboard', {
                      label: 'Opening Your Journey',
                    })
                  }
                  aria-label={`${crystals} crystals collected`}
                  className="hidden items-center gap-1 rounded-full border border-sky-400/30 bg-[#090B1A]/70 px-2.5 py-1.5 text-xs font-semibold text-sky-200 backdrop-blur sm:inline-flex"
                >
                  <Gem className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                  {crystals}
                </Link>
                <span
                  aria-label={`${streakDays} day streak`}
                  className="hidden items-center gap-1 rounded-full border border-amber-400/30 bg-[#090B1A]/70 px-2.5 py-1.5 text-xs font-semibold text-amber-200 backdrop-blur md:inline-flex"
                >
                  <Flame className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                  {streakDays}d
                </span>
                <button
                  type="button"
                  onClick={() => updateSettings({ soundEnabled: !soundEnabled })}
                  aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                  aria-pressed={soundEnabled}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#090B1A]/70 text-slate-300 backdrop-blur transition hover:bg-white/10 hover:text-white"
                >
                  {soundEnabled ? (
                    <Volume2 className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            ) : null}

            <button
              type="button"
              onClick={handleEnterWorldClick}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#D8B978]/65 bg-[#090B1A]/75 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#EFE4C8] shadow-[0_0_20px_rgba(216,185,120,0.22)] backdrop-blur-md transition hover:border-[#FDE68A] hover:bg-[#1C183D] hover:text-white sm:min-h-10 sm:px-5"
            >
              <span className="sm:hidden">Skip to World</span>
              <span className="hidden sm:inline">Skip Intro → World Map</span>
              <ChevronRight className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Main Story Stage: Left (Krishna + Typography / Narrative Deck) & Right (5 Islands) */}
        <div className="relative z-20 mx-auto grid h-[calc(100dvh-5.5rem)] max-w-7xl grid-cols-1 items-center gap-2 px-4 pb-24 sm:gap-4 sm:px-8 sm:pb-20 lg:grid-cols-12">
          {/* LEFT STAGE */}
          <div className="relative flex flex-col justify-center pt-1 sm:pt-4 lg:col-span-5 lg:pt-8">
            {/* Beat 2 (0.72s): Krishna Silhouette */}
            <div
              ref={krishnaRef}
              className="pointer-events-none relative mx-auto -mb-10 w-[168px] will-change-transform sm:-mb-16 sm:w-[290px] lg:mx-0 lg:-mt-8 lg:-mb-20 lg:w-[340px]"
            >
              <motion.div
                initial={
                  reducedMotion ? false : { opacity: 0, y: 24, scale: 0.94 }
                }
                animate={{ opacity: 0.94, y: 0, scale: 1 }}
                transition={{
                  duration: reducedMotion ? 0 : 1.0,
                  delay: reducedMotion ? 0 : 0.72,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.28)_0%,rgba(216,185,120,0.16)_45%,transparent_72%)] blur-xl"
                />
                <Image
                  src="/images/krishna-silhouette.webp"
                  alt="Krishna playing the flute beneath cosmic starlight"
                  width={929}
                  height={750}
                  priority
                  className="relative h-auto w-full mix-blend-screen drop-shadow-[0_0_24px_rgba(96,165,250,0.3)]"
                />
              </motion.div>
            </div>

            {/* Beat 1 (0.08s): "THE UNIVERSE WITHIN YOU" Hero Headline */}
            <div
              ref={heroTextRef}
              className="relative z-10 text-center will-change-transform lg:text-left"
            >
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.75,
                  delay: reducedMotion ? 0 : 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative inline-block"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 520 190"
                  className="pointer-events-none absolute -inset-x-6 -inset-y-4 h-[calc(100%+2rem)] w-[calc(100%+3rem)] opacity-75"
                >
                  <ellipse
                    cx="260"
                    cy="96"
                    rx="238"
                    ry="72"
                    transform="rotate(-9 260 96)"
                    fill="none"
                    stroke="url(#storyGoldArc)"
                    strokeWidth="1.8"
                  />
                  <defs>
                    <linearGradient id="storyGoldArc" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="rgba(216,185,120,0.1)" />
                      <stop offset="30%" stopColor="rgba(253,230,138,0.85)" />
                      <stop offset="70%" stopColor="rgba(216,185,120,0.75)" />
                      <stop offset="100%" stopColor="rgba(216,185,120,0.08)" />
                    </linearGradient>
                  </defs>
                </svg>

                <h1 className="relative bg-gradient-to-b from-[#FFF6DC] via-[#E5C682] to-[#B0843F] bg-clip-text text-3xl leading-[1.06] font-bold uppercase tracking-[0.06em] text-transparent drop-shadow-[0_6px_28px_rgba(216,185,120,0.28)] sm:text-5xl">
                  The Universe
                  <br />
                  Within You
                </h1>
              </motion.div>

              <motion.p
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.65,
                  delay: reducedMotion ? 0 : 0.34,
                }}
                className="mt-4 font-serif text-base italic text-[#EFE4C8] sm:text-xl"
              >
                Explore your mind. Discover your potential.
              </motion.p>

              <motion.p
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.65,
                  delay: reducedMotion ? 0 : 0.48,
                }}
                className="mx-auto mt-2.5 max-w-md text-xs leading-relaxed text-slate-200/90 sm:text-sm lg:mx-0"
              >
                Journey through five elemental worlds, playful brain challenges and
                mindful moments.
              </motion.p>

              {/* Beat 4 (2.3s): Dual CTA */}
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.6,
                  delay: reducedMotion ? 0 : 2.3,
                }}
                className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start"
              >
                <button
                  type="button"
                  onClick={handleEnterWorldClick}
                  className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#F3D792] via-[#E5BE6C] to-[#C89B48] px-6 py-2.5 text-xs font-bold tracking-wide text-[#090B1A] shadow-[0_0_28px_rgba(216,185,120,0.45)] transition hover:scale-[1.03] sm:text-sm"
                >
                  <span>Begin Your Journey</span>
                  <ChevronRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  onClick={handleEnterWorldClick}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#D8B978]/45 bg-[#0A0D24]/70 px-5 py-2.5 text-xs font-semibold text-[#EFE4C8] backdrop-blur-md transition hover:border-[#FDE68A]/75 hover:bg-[#1A163A] sm:text-sm"
                >
                  <Compass className="h-4 w-4 text-[#D8B978]" aria-hidden="true" />
                  <span>Explore the World</span>
                </button>
              </motion.div>
            </div>

            {/* Connected Narrative Deck with Sacred Architectural L-Brackets */}
            <div
              ref={narrativeDeckRef}
              className="pointer-events-none absolute inset-x-0 bottom-0 z-20 mx-auto max-w-md opacity-0 will-change-transform lg:inset-x-auto lg:bottom-8 lg:left-0 lg:max-w-[390px]"
            >
              <div className="yukti-hud-frame rounded-3xl border border-[#D8B978]/45 bg-[#07091D]/92 p-5 shadow-[0_24px_64px_rgba(3,5,18,0.92)] backdrop-blur-xl sm:p-6">
                <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
                <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
                <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
                <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSpotlightInfo ? activeSpotlightInfo.slug : chapter.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.28 }}
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#D8B978]">
                      {activeSpotlightInfo
                        ? `${activeSpotlightInfo.element} · ${activeSpotlightInfo.skill}`
                        : `${chapter.numeral} · ${chapter.eyebrow}`}
                    </p>
                    <h2 className="mt-2 text-xl font-semibold text-white sm:text-2xl">
                      {activeSpotlightInfo
                        ? `${activeSpotlightInfo.title} — ${activeSpotlightInfo.element} Realm`
                        : chapter.title}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-slate-200 sm:text-sm">
                      {activeSpotlightInfo
                        ? ISLANDS.find((i) => i.slug === activeSpotlightInfo.slug)
                            ?.description ?? chapter.body
                        : chapter.body}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={handleEnterWorldClick}
                        className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#D8B978] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A] transition hover:bg-[#EFE4C8]"
                      >
                        Enter World Map
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      {activeSpotlightInfo ? (
                        <Link
                          href={`/island/${activeSpotlightInfo.slug}`}
                          onClick={(e) =>
                            handleFlowLinkClick(
                              e,
                              `/island/${activeSpotlightInfo.slug}`,
                              {
                                label: `Approaching ${activeSpotlightInfo.title}`,
                                accentHex: activeSpotlightInfo.accentHex,
                              }
                            )
                          }
                          className="text-xs font-semibold text-[#EFE4C8] underline-offset-4 hover:underline"
                        >
                          Open {activeSpotlightInfo.title} directly →
                        </Link>
                      ) : null}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* RIGHT STAGE: Beat 3 (1.3s -> 2.2s) Kalpavriksha + 5 Islands + 3-Layer Serpentine Energy Circuit */}
          <div
            ref={islandsStageRef}
            className="relative mx-auto h-[225px] w-full max-w-[680px] will-change-transform sm:h-[420px] lg:col-span-7 lg:h-[540px]"
          >
            {/* 3-Layer Serpentine SVG Ley Circuit (adapted from incursion.tech roadmap laser) */}
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 600 480"
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 0.88 }}
              transition={{ duration: 0.85, delay: reducedMotion ? 0 : 2.15 }}
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <defs>
                <linearGradient id="storySerpentineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4ADE80" />
                  <stop offset="32%" stopColor="#38BDF8" />
                  <stop offset="65%" stopColor="#FDE68A" />
                  <stop offset="100%" stopColor="#C084FC" />
                </linearGradient>
              </defs>

              {/* Layer 1: Wide cosmic glow */}
              <path
                d="M 85 170 C 45 270, 95 340, 155 365 C 235 398, 285 405, 315 395 C 375 375, 455 395, 515 335 C 555 290, 540 175, 485 145 C 405 100, 185 105, 85 170 Z"
                fill="none"
                stroke="#D8B978"
                strokeWidth="16"
                opacity="0.11"
              />
              {/* Layer 2: Dashed starlight orbit track */}
              <path
                d="M 85 170 C 45 270, 95 340, 155 365 C 235 398, 285 405, 315 395 C 375 375, 455 395, 515 335 C 555 290, 540 175, 485 145 C 405 100, 185 105, 85 170 Z"
                fill="none"
                stroke="#F3D792"
                strokeWidth="1.2"
                strokeDasharray="6 10"
                opacity="0.55"
              />
              {/* Layer 3: Flowing animated gradient energy pulse */}
              <path
                d="M 85 170 C 45 270, 95 340, 155 365 C 235 398, 285 405, 315 395 C 375 375, 455 395, 515 335 C 555 290, 540 175, 485 145 C 405 100, 185 105, 85 170 Z"
                fill="none"
                stroke="url(#storySerpentineGrad)"
                strokeWidth="2.4"
                strokeDasharray="34 86"
                strokeLinecap="round"
                className="yukti-laser-pulse"
              />
            </motion.svg>

            {/* Centerpiece Kalpavriksha Tree Island */}
            <motion.div
              initial={
                reducedMotion ? false : { opacity: 0, y: 28, scale: 0.88 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: reducedMotion ? 0 : 0.8,
                delay: reducedMotion ? 0 : 1.3,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="absolute top-[-1%] left-[28%] w-[45%] sm:top-[-2%] sm:left-[28%] sm:w-[44%]"
            >
              <div
                aria-hidden="true"
                className="absolute inset-x-[24%] -top-8 bottom-[30%] bg-gradient-to-b from-[#FFF3C4]/35 via-[#D8B978]/15 to-transparent blur-xl"
              />
              <Image
                src="/images/islands/kalpavriksha.webp"
                alt="Kalpavriksha golden tree floating island"
                width={512}
                height={512}
                priority
                className="relative h-auto w-full drop-shadow-[0_12px_28px_rgba(216,185,120,0.35)]"
              />
            </motion.div>

            {/* 5 Elemental Floating Islands emerging in staggered cadence */}
            {ISLAND_CLUSTER.map((item) => {
              const isSpotlight = activeSlug === item.slug;
              const dimmed = activeSlug !== null && activeSlug !== item.slug;

              return (
                <motion.div
                  key={item.slug}
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, y: 24, scale: 0.86 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.7,
                    delay: reducedMotion ? 0 : item.delay,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`absolute ${item.className}`}
                >
                  <motion.button
                    type="button"
                    onClick={handleEnterWorldClick}
                    onMouseEnter={() => setManualSlug(item.slug)}
                    onMouseLeave={() => setManualSlug(null)}
                    aria-label={`${item.title} — ${item.element} realm`}
                    animate={{
                      opacity: dimmed ? 0.52 : 1,
                      y: isSpotlight ? -10 : 0,
                      scale: isSpotlight ? 1.1 : 1,
                    }}
                    transition={{ duration: 0.32, ease: 'easeOut' }}
                    className="group relative block w-full cursor-pointer"
                  >
                    {/* Pulsing Waypoint Halo when highlighted */}
                    {isSpotlight ? (
                      <span
                        aria-hidden="true"
                        className="yukti-waypoint-ring pointer-events-none absolute inset-4 rounded-full border-2"
                        style={{ borderColor: item.accentHex }}
                      />
                    ) : null}

                    <Image
                      src={item.image}
                      alt={`${item.title} (${item.element}) floating island`}
                      width={480}
                      height={480}
                      className="h-auto w-full drop-shadow-[0_14px_24px_rgba(3,5,20,0.75)] transition-transform duration-300 group-hover:scale-105"
                    />
                    <span
                      className="relative z-30 mx-auto -mt-5 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#080A1A]/90 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white shadow-lg backdrop-blur-md sm:-mt-7 sm:px-3 sm:text-[11px]"
                      style={{
                        borderColor: isSpotlight
                          ? item.accentHex
                          : 'rgba(255,255,255,0.2)',
                      }}
                    >
                      <ElementGlyph slug={item.slug} />
                      <span>{item.title}</span>
                      <span className="hidden text-slate-400 sm:inline">
                        · {item.element}
                      </span>
                    </span>
                  </motion.button>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Bottom Element Dock & Scroll-to-World Cue */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reducedMotion ? 0 : 0.6,
            delay: reducedMotion ? 0 : 2.35,
          }}
          className="pointer-events-none fixed inset-x-0 bottom-2.5 z-30 flex flex-col items-center gap-1.5 px-4 sm:bottom-4 sm:gap-2"
        >
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 rounded-full border border-[#D8B978]/35 bg-[#090B1A]/78 px-4 py-1.5 text-xs shadow-xl backdrop-blur-md sm:gap-5 sm:px-6 sm:py-2">
            {ISLANDS.map((island, idx) => {
              const active = activeSlug === island.slug;
              return (
                <button
                  key={island.slug}
                  type="button"
                  onClick={() => {
                    setManualSlug(island.slug);
                    scrollToSectionFraction(0.34 + idx * 0.08);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-1.5 py-0.5 transition ${
                    active
                      ? 'bg-white/10 font-semibold text-white'
                      : 'text-slate-200 hover:text-white'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: island.accentHex }}
                    aria-hidden="true"
                  />
                  <span>{island.name}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollToSectionFraction(activeChapter === 2 ? 0.98 : 0.46)}
            className="pointer-events-auto inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.24em] text-[#EFE4C8]/80 transition hover:text-white"
          >
            <span>
              {activeChapter === 2
                ? 'Entering the Five Realms'
                : 'Scroll to unfold the story & enter the world'}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[#D8B978] ${
                reducedMotion ? '' : 'animate-bounce'
              }`}
              aria-hidden="true"
            />
          </button>
        </motion.div>

        {/* Right Edge Story Chapter Rail */}
        <aside
          aria-label="Story chapters"
          className="fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col gap-3 sm:flex"
        >
          {STORY_CHAPTERS.map((item, idx) => {
            const active = activeChapter === idx;
            const targetFrac = idx === 0 ? 0 : idx === 1 ? 0.48 : 0.84;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setManualSlug(null);
                  scrollToSectionFraction(targetFrac);
                }}
                aria-label={item.title}
                title={item.title}
                className={`h-2.5 w-2.5 rounded-full border transition ${
                  active
                    ? 'scale-125 border-[#FDE68A] bg-[#D8B978] shadow-[0_0_12px_rgba(216,185,120,0.8)]'
                    : 'border-white/30 bg-white/15 hover:bg-white/40'
                }`}
              />
            );
          })}
        </aside>

        {/* Scrubbed Golden Portal Threshold Overlay before /world handoff */}
        <div
          ref={portalVeilRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center opacity-0"
          style={{
            background:
              'radial-gradient(circle at center, rgba(245,213,138,0.28) 0%, rgba(28,22,66,0.72) 44%, rgba(6,8,22,0.96) 78%)',
          }}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.34em] text-[#EFE4C8] [font-family:var(--font-display),Georgia,serif] sm:text-sm">
            Entering Panchabhoomi
          </p>
        </div>
      </div>
    </div>
  );
}
