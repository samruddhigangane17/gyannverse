'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  Compass,
  Droplets,
  Flame,
  Leaf,
  Sparkles,
  Wind,
} from 'lucide-react';
import { ISLANDS } from '@/lib/data/islands';
import { useHydrated } from '@/components/games/useHydrated';
import { useAppStore } from '@/store/useAppStore';
import { playCrystalChime } from '@/lib/audio/soundEffects';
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
    eyebrow: 'Chapter II · The Five Panch Tatva Realms',
    title: 'Five Living Islands Suspended Above the Cloud Sea',
    body: 'Prithvi roots memory, Jal nurtures empathy, Agni sharpens logic, Vayu clarifies attention, and Akash sets creativity soaring—anchored by the golden Kalpavriksha.',
  },
  {
    id: 'portal',
    numeral: '03',
    eyebrow: 'Chapter III · The Kalpavriksha Gate',
    title: 'Crossing Into the Living 3D Universe',
    body: 'Every game you complete lights an elemental crystal on the wish-fulfilling tree. Keep scrolling—or step through the portal below—to explore the world map.',
  },
] as const;

interface IslandPlacement {
  slug: IslandSlug;
  image: string;
  title: string;
  element: string;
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
    accentHex: '#4ADE80',
    className: 'top-[10%] left-[0%] z-30 w-[25%] sm:left-[0%] sm:w-[25.5%]',
    delay: 1.55,
  },
  {
    slug: 'vayu',
    image: '/images/islands/vayu.webp',
    title: 'Vayu',
    element: 'Air',
    accentHex: '#7DD3FC',
    className: 'top-[13%] right-[1%] z-30 w-[25.5%] sm:right-[0%] sm:w-[26%]',
    delay: 1.72,
  },
  {
    slug: 'jal',
    image: '/images/islands/jal.webp',
    title: 'Jal',
    element: 'Water',
    accentHex: '#38BDF8',
    className: 'top-[51%] left-[6%] z-20 w-[26.5%] sm:left-[5%] sm:w-[27%]',
    delay: 1.9,
  },
  {
    slug: 'agni',
    image: '/images/islands/agni.webp',
    title: 'Agni',
    element: 'Fire',
    accentHex: '#FB923C',
    className: 'top-[56%] left-[37%] z-20 w-[28%] sm:left-[36%] sm:w-[28.5%]',
    delay: 2.08,
  },
  {
    slug: 'akash',
    image: '/images/islands/akash.webp',
    title: 'Akash',
    element: 'Space',
    accentHex: '#C084FC',
    className: 'top-[49%] right-[2%] z-20 w-[27%] sm:right-[1%] sm:w-[27.5%]',
    delay: 2.24,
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

export function StoryExperience() {
  const router = useRouter();
  const hydrated = useHydrated();
  const storedReducedMotion = useAppStore((s) => s.settings.reducedMotion);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const reducedMotion = hydrated ? storedReducedMotion : false;

  const containerRef = useRef<HTMLDivElement>(null);
  const navigatedRef = useRef(false);

  const [activeChapter, setActiveChapter] = useState(0);
  const [highlightedSlug, setHighlightedSlug] = useState<IslandSlug | null>(null);
  const [enteringWorld, setEnteringWorld] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Scrollytelling transforms driven directly by scrollYProgress on compositor
  const backdropScale = useTransform(
    scrollYProgress,
    [0, 0.65, 1],
    reducedMotion ? [1, 1, 1] : [1.02, 1.1, 1.24]
  );
  const krishnaOpacity = useTransform(scrollYProgress, [0, 0.28, 0.52], [1, 0.85, 0.25]);
  const krishnaY = useTransform(
    scrollYProgress,
    [0, 0.55],
    reducedMotion ? [0, 0] : [0, -34]
  );
  const heroTextOpacity = useTransform(scrollYProgress, [0, 0.2, 0.36], [1, 0.8, 0]);
  const heroTextY = useTransform(
    scrollYProgress,
    [0, 0.35],
    reducedMotion ? [0, 0] : [0, -30]
  );
  const storyDeckOpacity = useTransform(scrollYProgress, [0.24, 0.38, 0.9, 1], [0, 1, 1, 0.3]);
  const storyDeckY = useTransform(
    scrollYProgress,
    [0.24, 0.42],
    reducedMotion ? [0, 0] : [24, 0]
  );
  const islandsScale = useTransform(
    scrollYProgress,
    [0, 0.55, 1],
    reducedMotion ? [1, 1, 1] : [1, 1.12, 1.38]
  );
  const islandsX = useTransform(
    scrollYProgress,
    [0, 0.65, 1],
    reducedMotion ? ['0%', '0%', '0%'] : ['0%', '-4%', '-10%']
  );
  const portalVeilOpacity = useTransform(scrollYProgress, [0.78, 0.96, 1], [0, 0.55, 0.95]);
  const progressBarScaleX = useTransform(scrollYProgress, [0, 1], [0.06, 1]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  function navigateToWorld() {
    if (navigatedRef.current) return;
    navigatedRef.current = true;
    playCrystalChime(soundEnabled);
    setEnteringWorld(true);
    window.setTimeout(
      () => {
        router.push('/world');
      },
      reducedMotion ? 80 : 620
    );
  }

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (latest < 0.32) {
      setActiveChapter(0);
      setHighlightedSlug(null);
    } else if (latest < 0.72) {
      setActiveChapter(1);
      // Cycle spotlight gently across the 5 elements while scrolling Chapter II
      const band = (latest - 0.32) / 0.4;
      const idx = Math.min(ISLANDS.length - 1, Math.floor(band * ISLANDS.length));
      setHighlightedSlug(ISLANDS[idx]?.slug ?? null);
    } else {
      setActiveChapter(2);
      setHighlightedSlug(null);
    }

    if (latest >= 0.96 && !navigatedRef.current) {
      navigateToWorld();
    }
  });

  function scrollToSectionFraction(fraction: number) {
    const el = containerRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollHeight - window.innerHeight);
    window.scrollTo({
      top: Math.round(maxScroll * fraction),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }

  const chapter = STORY_CHAPTERS[activeChapter] ?? STORY_CHAPTERS[0];

  return (
    <div
      ref={containerRef}
      className="relative h-[320vh] w-full bg-[#090B1E] text-slate-100"
    >
      {/* Fixed 100dvh Scrollytelling Viewport */}
      <div className="sticky top-0 h-dvh min-h-[600px] w-full overflow-hidden">
        {/* Scroll Progress Accent Hairline */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: progressBarScaleX }}
          className="fixed top-0 right-0 left-0 z-50 h-0.5 origin-left bg-gradient-to-r from-[#D8B978] via-[#38BDF8] to-[#C084FC]"
        />

        {/* Parallax Dusk Sky & Cloud Sea Backdrop */}
        <motion.div
          aria-hidden="true"
          style={{ scale: backdropScale }}
          className="pointer-events-none absolute inset-0"
        >
          <Image
            src="/images/islands/world-backdrop.webp"
            alt=""
            fill
            priority
            className="object-cover object-center opacity-80"
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_24%_28%,rgba(30,27,75,0.28)_0%,rgba(6,8,24,0.82)_82%)]" />
          <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#08091C] via-[#171238]/65 to-transparent" />
        </motion.div>

        {/* Bespoke Storybook Navigation Bar */}
        <header className="relative z-30 mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 pt-4 sm:px-8 sm:pt-5">
          <Link
            href="/"
            className="group inline-flex items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-[#D8B978]"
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
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              Home
            </Link>
            <span className="text-slate-600" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              onClick={() => scrollToSectionFraction(0.45)}
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-[#EFE4C8] transition hover:bg-white/10"
            >
              The Five Elements
            </button>
            <span className="text-slate-600" aria-hidden="true">
              |
            </span>
            <Link
              href="/shanti"
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              Shanti Sthal
            </Link>
            <span className="text-slate-600" aria-hidden="true">
              |
            </span>
            <Link
              href="/dashboard"
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              Dashboard
            </Link>
          </nav>

          <button
            type="button"
            onClick={navigateToWorld}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#D8B978]/65 bg-[#090B1A]/65 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#EFE4C8] shadow-[0_0_20px_rgba(216,185,120,0.22)] backdrop-blur-md transition hover:border-[#FDE68A] hover:bg-[#1C183D] hover:text-white sm:px-5"
          >
            <span>Begin Your Journey</span>
            <ChevronRight className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
          </button>
        </header>

        {/* Main Story Stage: Left (Krishna + Typography / Chapters) & Right (Floating Islands) */}
        <div className="relative z-20 mx-auto grid h-[calc(100dvh-5.5rem)] max-w-7xl grid-cols-1 items-center gap-2 px-4 pb-24 sm:gap-4 sm:px-8 sm:pb-20 lg:grid-cols-12">
          {/* LEFT STAGE: Krishna Silhouette + Staged Hero Title + Scroll Story Deck */}
          <div className="relative flex flex-col justify-center pt-1 sm:pt-4 lg:col-span-5 lg:pt-8">
            {/* Beat 2 (0.75s): Krishna Silhouette playing the flute behind the headline halo */}
            <motion.div
              style={{ opacity: krishnaOpacity, y: krishnaY }}
              className="pointer-events-none relative mx-auto -mb-10 w-[168px] sm:-mb-16 sm:w-[290px] lg:mx-0 lg:-mt-8 lg:-mb-20 lg:w-[340px]"
            >
              <motion.div
                initial={
                  reducedMotion ? false : { opacity: 0, y: 24, scale: 0.94 }
                }
                animate={{ opacity: 0.92, y: 0, scale: 1 }}
                transition={{
                  duration: reducedMotion ? 0 : 1.05,
                  delay: reducedMotion ? 0 : 0.75,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.26)_0%,rgba(216,185,120,0.16)_45%,transparent_72%)] blur-xl"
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
            </motion.div>

            {/* Beat 1 (0.05s -> 0.75s): "THE UNIVERSE WITHIN YOU" pops in first */}
            <motion.div
              style={{ opacity: heroTextOpacity, y: heroTextY }}
              className="relative z-10 text-center lg:text-left"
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
                {/* Delicate Golden Orbital Ring framing the headline */}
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
                  delay: reducedMotion ? 0 : 0.35,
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
                  delay: reducedMotion ? 0 : 0.5,
                }}
                className="mx-auto mt-2.5 max-w-md text-xs leading-relaxed text-slate-200/90 sm:text-sm lg:mx-0"
              >
                Journey through five elemental worlds, playful brain challenges and
                mindful moments.
              </motion.p>

              {/* Beat 4 (2.45s): Action Buttons reveal once scene finishes forming */}
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.6,
                  delay: reducedMotion ? 0 : 2.45,
                }}
                className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start"
              >
                <button
                  type="button"
                  onClick={navigateToWorld}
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
                  onClick={navigateToWorld}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#D8B978]/45 bg-[#0A0D24]/70 px-5 py-2.5 text-xs font-semibold text-[#EFE4C8] backdrop-blur-md transition hover:border-[#FDE68A]/75 hover:bg-[#1A163A] sm:text-sm"
                >
                  <Compass className="h-4 w-4 text-[#D8B978]" aria-hidden="true" />
                  <span>Explore the World</span>
                </button>
              </motion.div>
            </motion.div>

            {/* Incursion-style Narrative Chapter Overlay (appears smoothly as user scrolls) */}
            <motion.div
              style={{ opacity: storyDeckOpacity, y: storyDeckY }}
              className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 mx-auto max-w-md lg:inset-x-auto lg:bottom-8 lg:left-0 ${
                activeChapter === 0 ? 'pointer-events-none' : 'pointer-events-auto'
              }`}
            >
              <AnimatePresence mode="wait">
                {activeChapter > 0 ? (
                  <motion.div
                    key={chapter.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.35 }}
                    className="yukti-glass rounded-3xl p-5 shadow-2xl sm:p-6"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#D8B978]">
                      {chapter.numeral} · {chapter.eyebrow}
                    </p>
                    <h2 className="mt-2 text-xl font-semibold text-white sm:text-2xl">
                      {chapter.title}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-slate-200 sm:text-sm">
                      {chapter.body}
                    </p>
                    {activeChapter === 2 ? (
                      <button
                        type="button"
                        onClick={navigateToWorld}
                        className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-full bg-[#D8B978] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A] transition hover:bg-[#EFE4C8]"
                      >
                        Enter World Map
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    ) : null}
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </motion.div>
          </div>

          {/* RIGHT STAGE: Beat 3 (1.4s -> 2.4s) Kalpavriksha & 5 Floating Islands */}
          <motion.div
            style={{ scale: islandsScale, x: islandsX }}
            className="relative mx-auto h-[225px] w-full max-w-[680px] sm:h-[420px] lg:col-span-7 lg:h-[540px]"
          >
            {/* Luminous Golden Ley Rings connecting all 5 islands */}
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 600 480"
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 0.72 }}
              transition={{ duration: 0.8, delay: reducedMotion ? 0 : 2.3 }}
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <ellipse
                cx="315"
                cy="290"
                rx="215"
                ry="112"
                fill="none"
                stroke="#F3D792"
                strokeWidth="1.2"
                strokeDasharray="4 6"
                opacity="0.55"
              />
              <ellipse
                cx="315"
                cy="285"
                rx="165"
                ry="85"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="0.9"
                opacity="0.32"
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
                delay: reducedMotion ? 0 : 1.35,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="absolute top-[2%] left-[25%] w-[52%] sm:top-[0%] sm:left-[26%] sm:w-[49%]"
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
              const isSpotlight = highlightedSlug === item.slug;
              const dimmed =
                highlightedSlug !== null && highlightedSlug !== item.slug;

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
                    onClick={navigateToWorld}
                    aria-label={`${item.title} — ${item.element} realm`}
                    animate={{
                      opacity: dimmed ? 0.56 : 1,
                      y: isSpotlight ? -8 : 0,
                      scale: isSpotlight ? 1.09 : 1,
                    }}
                    transition={{ duration: 0.32, ease: 'easeOut' }}
                    className="group block w-full cursor-pointer"
                  >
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
          </motion.div>
        </div>

        {/* Bottom Element Dock & Scroll-to-World Cue */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reducedMotion ? 0 : 0.6,
            delay: reducedMotion ? 0 : 2.5,
          }}
          className="pointer-events-none fixed inset-x-0 bottom-2.5 z-30 flex flex-col items-center gap-1.5 px-4 sm:bottom-4 sm:gap-2"
        >
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 rounded-full border border-[#D8B978]/35 bg-[#090B1A]/78 px-4 py-1.5 text-xs shadow-xl backdrop-blur-md sm:gap-5 sm:px-6 sm:py-2">
            {ISLANDS.map((island) => {
              const active = highlightedSlug === island.slug;
              return (
                <button
                  key={island.slug}
                  type="button"
                  onClick={() => {
                    setHighlightedSlug(island.slug);
                    scrollToSectionFraction(0.48);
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
            onClick={() => scrollToSectionFraction(0.5)}
            className="pointer-events-auto inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.24em] text-[#EFE4C8]/80 transition hover:text-white"
          >
            <span>
              {activeChapter === 2
                ? 'Scroll to enter World Map'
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

        {/* Right Edge Story Chapter Rail (incursion.tech inspired) */}
        <aside
          aria-label="Story chapters"
          className="fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col gap-3 sm:flex"
        >
          {STORY_CHAPTERS.map((item, idx) => {
            const active = activeChapter === idx;
            const targetFrac = idx === 0 ? 0 : idx === 1 ? 0.5 : 0.85;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSectionFraction(targetFrac)}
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

        {/* Luminous Portal Veil on Final Scroll / Transition */}
        <motion.div
          aria-hidden="true"
          style={{
            opacity: enteringWorld ? 1 : portalVeilOpacity,
          }}
          className="pointer-events-none fixed inset-0 z-40 bg-[radial-gradient(circle_at_center,rgba(245,213,138,0.22)_0%,rgba(9,11,26,0.96)_68%)]"
        />
      </div>
    </div>
  );
}
