'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Flower2, Sparkles, TreePine } from 'lucide-react';
import { ISLANDS } from '@/lib/data/islands';
import { useAppStore } from '@/store/useAppStore';
import { playCrystalChime } from '@/lib/audio/soundEffects';

const LandingUniverseScene = dynamic(
  () => import('@/components/three/LandingUniverseScene'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#070918]">
        <div className="h-24 w-24 animate-pulse rounded-full border border-[#D8B978]/40 bg-[#181636]/70" />
      </div>
    ),
  }
);

export function CinematicLanding() {
  const router = useRouter();
  const reducedMotion = useAppStore((s) => s.settings.reducedMotion);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);

  const [introProgress, setIntroProgress] = useState(0.25);
  const [skipped, setSkipped] = useState(false);
  const [warping, setWarping] = useState(false);

  const effectiveProgress = reducedMotion || skipped ? 1 : introProgress;
  const introReady = effectiveProgress >= 1;

  useEffect(() => {
    if (reducedMotion || skipped) return;

    const start = performance.now();
    const duration = 1800;
    let frame = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setIntroProgress(p);
      if (p < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [reducedMotion, skipped]);

  function handleSkipIntro() {
    setSkipped(true);
  }

  function handleEnterYukti() {
    playCrystalChime(soundEnabled);
    if (reducedMotion) {
      router.push('/world');
      return;
    }
    setWarping(true);
    window.setTimeout(() => {
      router.push('/world');
    }, 850);
  }

  return (
    <div className="w-full">
      <section
        aria-label="Yukti 3D Cosmic Introduction"
        className="relative h-dvh min-h-[580px] w-full overflow-hidden"
      >
        <div className="absolute inset-0">
          <LandingUniverseScene
            introProgress={effectiveProgress}
            warping={warping}
            reducedMotion={reducedMotion}
          />
        </div>

        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
            warping
              ? 'bg-[#090B1A]/90 opacity-100'
              : 'bg-[radial-gradient(circle_at_center,rgba(9,11,26,0.18)_0%,rgba(9,11,26,0.78)_80%)] opacity-100'
          }`}
        />

        {!introReady && !warping ? (
          <button
            type="button"
            onClick={handleSkipIntro}
            className="absolute top-5 right-5 z-20 inline-flex min-h-10 items-center rounded-full border border-white/25 bg-[#090B1A]/75 px-4 py-1.5 text-xs font-medium tracking-wider text-slate-200 backdrop-blur hover:bg-white/10"
          >
            Skip Intro
          </button>
        ) : null}

        <div className="relative z-10 mx-auto flex h-full max-w-5xl flex-col items-center justify-center px-4 text-center">
          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: introReady ? 1 : 0.7, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#D8B978]/35 bg-[#181636]/75 px-4 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-[#D8B978] backdrop-blur"
          >
            <Sparkles className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
            Panch Tatva Cognitive Sanctuary
          </motion.p>

          <motion.h1
            initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85 }}
            className="bg-gradient-to-b from-[#FFF7DF] via-[#D8B978] to-[#9E783B] bg-clip-text text-6xl font-bold tracking-[0.24em] text-transparent drop-shadow-[0_0_32px_rgba(216,185,120,0.35)] sm:text-7xl md:text-8xl"
          >
            YUKTI
          </motion.h1>

          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: introReady ? 1 : 0.85, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="mt-4 text-sm font-semibold uppercase tracking-[0.38em] text-sky-200 sm:text-base"
          >
            THE UNIVERSE WITHIN YOU
          </motion.p>

          <motion.p
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: introReady ? 1 : 0.75 }}
            transition={{ duration: 0.8, delay: 0.25 }}
            className="mt-5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base"
          >
            Explore five floating elemental worlds crafted for memory, focus, logic,
            empathy, and imagination—guided gently by Krishna.
          </motion.p>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: introReady ? 1 : 0.85, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-4"
          >
            <button
              type="button"
              onClick={handleEnterYukti}
              className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-gradient-to-r from-[#D8B978] via-[#EFE4C8] to-[#D8B978] px-8 py-3.5 text-sm font-bold uppercase tracking-[0.2em] text-[#090B1A] shadow-[0_0_36px_rgba(216,185,120,0.45)] transition hover:scale-[1.03]"
            >
              ENTER YUKTI
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>

            <Link
              href="/shanti"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#9386B8]/50 bg-[#181636]/75 px-6 py-3.5 text-sm font-medium text-slate-100 backdrop-blur transition hover:border-[#D8B978]/60 hover:bg-[#25224D]"
            >
              <Flower2 className="h-4 w-4 text-teal-300" aria-hidden="true" />
              Visit Shanti Sthal
            </Link>
          </motion.div>

          <p className="mt-8 text-xs uppercase tracking-[0.24em] text-slate-400">
            Move pointer to orbit · Scroll to discover the five realms
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-12 px-4 py-16 sm:px-6">
        <div className="space-y-3 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#D8B978]">
            Panch Tatva · Five Elements of Mastery
          </p>
          <h2 className="text-3xl font-semibold text-white sm:text-4xl">
            Five Floating Islands Above the Cloud Sea
          </h2>
          <p className="mx-auto max-w-2xl text-sm text-slate-300 sm:text-base">
            Each island awakens a distinct cognitive and emotional skill, rewarding
            every completed journey with an elemental crystal.
          </p>
        </div>

        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ISLANDS.map((island, idx) => (
            <motion.li
              key={island.slug}
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
            >
              <Link
                href={`/island/${island.slug}`}
                className="yukti-glass group flex h-full flex-col justify-between rounded-2xl p-6 transition hover:-translate-y-1 hover:border-[#D8B978]/50"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span
                      className="rounded-full px-3 py-0.5 text-xs font-semibold text-[#090B1A]"
                      style={{ backgroundColor: island.accentHex }}
                    >
                      {island.elementLabel}
                    </span>
                    <span className="text-xs uppercase tracking-wider text-slate-400">
                      {island.skillDomain}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-white">
                    {island.name} — {island.subtitle}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-300">
                    {island.description}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D8B978]">
                  Enter {island.name}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </motion.li>
          ))}
        </ul>

        <div className="grid gap-5 md:grid-cols-3">
          <div className="yukti-glass rounded-2xl p-6 space-y-2">
            <Compass className="h-6 w-6 text-sky-300" aria-hidden="true" />
            <h3 className="text-lg font-semibold text-white">Krishna Companion</h3>
            <p className="text-sm text-slate-300">
              Thoughtful guidance, optional emotional check-ins, and calm hints
              integrated seamlessly across your journey.
            </p>
          </div>
          <div className="yukti-glass rounded-2xl p-6 space-y-2">
            <Flower2 className="h-6 w-6 text-teal-300" aria-hidden="true" />
            <h3 className="text-lg font-semibold text-white">Shanti Sthal</h3>
            <p className="text-sm text-slate-300">
              A moonlight lotus pond sanctuary for guided breathing, water ripples,
              ambient soundscapes, and one-minute pauses.
            </p>
          </div>
          <div className="yukti-glass rounded-2xl p-6 space-y-2">
            <TreePine className="h-6 w-6 text-[#D8B978]" aria-hidden="true" />
            <h3 className="text-lg font-semibold text-white">Kalpavriksha Growth</h3>
            <p className="text-sm text-slate-300">
              Watch your wish-fulfilling cosmic tree blossom as you collect element
              crystals and build gentle daily streaks.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
