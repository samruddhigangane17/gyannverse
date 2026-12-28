'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Eye,
  Flower2,
  Music2,
  Pause,
  Play,
  Sparkles,
  Timer,
  Volume2,
  VolumeX,
  Waves,
  Wind,
} from 'lucide-react';
import type { ShantiActivityId } from '@/types';
import { useHydrated } from '@/components/games/useHydrated';
import { FlowLink } from '@/components/layout/FlowLink';
import { useAppStore } from '@/store/useAppStore';
import { AmbientNatureEngine, playRippleSound } from '@/lib/audio/soundEffects';

const ShantiPondScene = dynamic(
  () => import('@/components/three/ShantiPondScene'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#060919] text-sm text-slate-300">
        Opening Shanti Sthal sanctuary…
      </div>
    ),
  }
);

const ACTIVITIES: { id: ShantiActivityId; label: string; summary: string }[] = [
  {
    id: 'breathe-lotus',
    label: 'Breathe with Lotus',
    summary:
      'Follow the expanding and resting 3D lotus for calm, unhurried breathing.',
  },
  {
    id: 'ripple-meditation',
    label: 'Ripple Meditation',
    summary:
      'Tap the pond or press Send Gentle Ripple to watch rings settle across still water.',
  },
  {
    id: 'sound-nature',
    label: 'Sound of Nature',
    summary:
      'Optional ambient stream, rain, or chimes—always silent until you start them.',
  },
  {
    id: 'mindful-observation',
    label: 'Mindful Observation',
    summary:
      'Gently notice four calm details in the sanctuary without judging or rushing.',
  },
  {
    id: 'one-minute-pause',
    label: 'One-Minute Pause',
    summary:
      'Sixty quiet seconds to step back. Stop or complete whenever you wish.',
  },
];

const OBSERVATION_STEPS = [
  'Notice the silver-blue moonlight resting across the circular lotus pond.',
  'Follow one golden firefly drifting slowly past the white-gold pavilion.',
  'Let your shoulders drop as you notice the gentle rise and fall of one breath.',
  'Imagine the steady, unhurried cadence of the twin waterfalls into the cloud sea.',
];

function ActivityTabIcon({ id }: { id: ShantiActivityId }) {
  switch (id) {
    case 'breathe-lotus':
      return <Flower2 className="h-3.5 w-3.5" aria-hidden="true" />;
    case 'ripple-meditation':
      return <Waves className="h-3.5 w-3.5" aria-hidden="true" />;
    case 'sound-nature':
      return <Music2 className="h-3.5 w-3.5" aria-hidden="true" />;
    case 'mindful-observation':
      return <Eye className="h-3.5 w-3.5" aria-hidden="true" />;
    case 'one-minute-pause':
      return <Timer className="h-3.5 w-3.5" aria-hidden="true" />;
  }
}

export function ShantiSanctuary() {
  const hydrated = useHydrated();
  const storedReducedMotion = useAppStore((s) => s.settings.reducedMotion);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const recordShantiSession = useAppStore((s) => s.recordShantiSession);
  const reducedMotion = hydrated ? storedReducedMotion : false;

  const [activity, setActivity] = useState<ShantiActivityId>('breathe-lotus');
  const [breathRunning, setBreathRunning] = useState(true);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [rippleKey, setRippleKey] = useState(1);
  const [natureMode, setNatureMode] = useState<'off' | 'stream' | 'rain' | 'chimes'>('off');
  const [observationIdx, setObservationIdx] = useState(0);
  const [pauseSecondsLeft, setPauseSecondsLeft] = useState(60);
  const [pauseRunning, setPauseRunning] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const audioEngineRef = useRef<AmbientNatureEngine | null>(null);

  useEffect(() => {
    if (!breathRunning || activity !== 'breathe-lotus') return;
    let step = 0;
    const sequence: { phase: 'inhale' | 'hold' | 'exhale'; ms: number }[] = [
      { phase: 'inhale', ms: 4000 },
      { phase: 'hold', ms: 3500 },
      { phase: 'exhale', ms: 5500 },
    ];
    let timer = 0;

    const advance = () => {
      setBreathPhase(sequence[step].phase);
      timer = window.setTimeout(() => {
        step = (step + 1) % sequence.length;
        advance();
      }, sequence[step].ms);
    };
    advance();

    return () => window.clearTimeout(timer);
  }, [breathRunning, activity]);

  useEffect(() => {
    if (!pauseRunning) return;
    const id = window.setInterval(() => {
      setPauseSecondsLeft((prev) => {
        if (prev <= 1) {
          setPauseRunning(false);
          recordShantiSession(60);
          setStatusMessage('One-Minute Pause completed. Mindful Pause progress saved.');
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [pauseRunning, recordShantiSession]);

  useEffect(() => {
    return () => {
      audioEngineRef.current?.stop();
    };
  }, []);

  function triggerRipple() {
    setRippleKey((k) => k + 1);
    playRippleSound(soundEnabled);
  }

  function handleNatureSelect(mode: 'off' | 'stream' | 'rain' | 'chimes') {
    setNatureMode(mode);
    if (!audioEngineRef.current) {
      audioEngineRef.current = new AmbientNatureEngine();
    }
    if (mode === 'off') {
      audioEngineRef.current.stop();
      setStatusMessage('Ambient nature audio stopped.');
    } else {
      audioEngineRef.current.start(mode);
      setStatusMessage(`Playing gentle ${mode} soundscape.`);
    }
  }

  function handleStopEverything() {
    setBreathRunning(false);
    setPauseRunning(false);
    setPauseSecondsLeft(60);
    audioEngineRef.current?.stop();
    setNatureMode('off');
    setStatusMessage('All Shanti Sthal timers and audio stopped.');
  }

  function handleCompletePauseEarly() {
    const elapsed = Math.max(5, 60 - pauseSecondsLeft);
    setPauseRunning(false);
    setPauseSecondsLeft(60);
    recordShantiSession(elapsed);
    setStatusMessage('Mindful moment saved. Return whenever you like.');
  }

  const activeMeta = ACTIVITIES.find((a) => a.id === activity) ?? ACTIVITIES[0];

  const breathCueText =
    activity === 'breathe-lotus'
      ? !breathRunning
        ? 'Breathing paused — rest comfortably'
        : breathPhase === 'inhale'
        ? 'Breathe In Softly…'
        : breathPhase === 'hold'
        ? 'Hold Gently…'
        : 'Exhale Slowly…'
      : 'Click pond water to send a gentle ripple';

  return (
    <section
      aria-label="Shanti Sthal Mindfulness Sanctuary"
      className="relative flex min-h-dvh w-full flex-col justify-between overflow-x-clip bg-[#060919] lg:h-dvh lg:overflow-hidden"
    >
      {/* Full-Bleed Interactive Moonlight Lotus Pond WebGL Canvas */}
      <div className="fixed inset-0 z-0">
        <ShantiPondScene
          breathPhase={breathPhase}
          rippleKey={rippleKey}
          reducedMotion={reducedMotion}
          onPondClick={triggerRipple}
        />
        {/* Subtle readability gradient on upper-left title & right panel region */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(6,8,24,0.62)_0%,transparent_26%,transparent_75%,rgba(6,8,24,0.68)_100%)]"
        />
      </div>

      {/* Top Overlay Header matching Reference Sanctuary Composition */}
      <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-start justify-between gap-4 px-4 pt-36 sm:px-6 sm:pt-28 md:pt-20">
        <div className="pointer-events-auto">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#EFE4C8]/85">
            Shanti Sthal · Mindfulness Sanctuary
          </p>
          <h1 className="mt-1 bg-gradient-to-b from-[#FFF6DC] via-[#E5C682] to-[#B0843F] bg-clip-text text-3xl font-semibold uppercase tracking-[0.06em] text-transparent drop-shadow-[0_4px_24px_rgba(6,8,24,0.85)] sm:text-4xl">
            Moonlight Lotus Pond
          </h1>
          <div className="mt-2 flex items-center gap-2 text-[#D8B978]/75" aria-hidden="true">
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#D8B978]/65" />
            <Flower2 className="h-3.5 w-3.5 text-[#D8B978]" />
            <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#D8B978]/65" />
          </div>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleStopEverything}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#D8B978]/65 bg-[#090B1A]/75 px-4 py-1.5 text-xs font-semibold text-[#EFE4C8] shadow-[0_0_20px_rgba(216,185,120,0.22)] backdrop-blur-md transition hover:border-[#FDE68A] hover:bg-[#191638]"
          >
            <Flower2 className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
            Stop All &amp; Silence
          </button>
          <FlowLink
            href="/world"
            flowLabel="Entering Panchabhoomi"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/25 bg-[#090B1A]/70 px-4 py-1.5 text-xs font-semibold text-slate-100 backdrop-blur-md transition hover:border-[#D8B978]/50 hover:bg-[#181636]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Return to World Map
          </FlowLink>
        </div>
      </div>

      {/* Main Content Stage: Pond Window (left open) + Floating Glass Control Card (right) */}
      <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-end justify-between gap-6 px-4 pb-6 pt-48 sm:px-6 sm:pt-56 lg:items-center lg:pt-4 lg:pb-8">
        {/* Bottom-left Live Breathing / Pond Whisper Pill (desktop) */}
        <button
          type="button"
          onClick={triggerRipple}
          className="pointer-events-auto hidden self-end rounded-full border border-white/20 bg-[#090B1A]/75 px-4 py-2 text-xs font-medium text-[#EFE4C8] shadow-lg backdrop-blur-md transition hover:border-[#D8B978]/55 lg:inline-flex lg:items-center lg:gap-2"
        >
          <Wind className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
          <span>{breathCueText}</span>
        </button>

        {/* Floating Right Translucent Glass Card matching Reference */}
        <section
          aria-label="Mindfulness controls"
          className="pointer-events-auto yukti-hud-frame w-full rounded-3xl border border-[#D8B978]/35 bg-[#0E112B]/72 p-5 shadow-[0_24px_64px_rgba(4,6,20,0.72)] backdrop-blur-xl sm:p-6 lg:ml-auto lg:max-w-[475px]"
        >
          <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />

          {/* 5 Pill Tabs */}
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Mindfulness activities"
          >
            {ACTIVITIES.map((item) => {
              const selected = activity === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActivity(item.id)}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    selected
                      ? 'border-[#FDE68A]/80 bg-gradient-to-r from-[#D8B978] to-[#B7893D] text-[#090B1A] shadow-[0_0_18px_rgba(216,185,120,0.38)]'
                      : 'border-white/15 bg-[#080B20]/60 text-slate-200 hover:border-white/30 hover:bg-white/10'
                  }`}
                >
                  <ActivityTabIcon id={item.id} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Ornamental Lotus Divider */}
          <div className="my-4 flex items-center gap-2 text-[#D8B978]/65" aria-hidden="true">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#D8B978]/40" />
            <Flower2 className="h-3.5 w-3.5" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#D8B978]/40" />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activity}
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.24 }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <h2 className="text-xl font-semibold uppercase tracking-wide text-[#EFE4C8]">
                  {activeMeta.label}
                </h2>
                <p className="text-sm leading-relaxed text-slate-300">
                  {activeMeta.summary}
                </p>
              </div>

              {activity === 'breathe-lotus' && (
                <div className="space-y-3.5 rounded-2xl border border-white/10 bg-[#080B20]/65 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Wind className="h-5 w-5 text-pink-300" aria-hidden="true" />
                      <span className="text-base font-semibold capitalize text-white">
                        {breathRunning ? breathPhase : 'Paused'}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">
                      {breathPhase === 'inhale'
                        ? '4s expand'
                        : breathPhase === 'hold'
                        ? '3.5s still'
                        : '5.5s release'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBreathRunning((b) => !b)}
                    className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#F3D792] to-[#C89B48] px-5 py-2 text-xs font-bold text-[#090B1A] shadow-[0_0_20px_rgba(216,185,120,0.3)] transition hover:scale-[1.02]"
                  >
                    {breathRunning ? (
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {breathRunning ? 'Pause Breathing' : 'Resume Breathing'}
                  </button>
                </div>
              )}

              {activity === 'ripple-meditation' && (
                <div className="space-y-3.5 rounded-2xl border border-sky-400/20 bg-[#080B20]/65 p-4 sm:p-5">
                  <p className="text-xs text-slate-300">
                    Ripples sent this visit:{' '}
                    <strong className="text-sky-300">{rippleKey - 1}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={triggerRipple}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#F3D792] to-[#C89B48] px-5 py-2 text-xs font-bold text-[#090B1A] shadow-[0_0_20px_rgba(56,189,248,0.28)] transition hover:scale-[1.02]"
                  >
                    <Waves className="h-4 w-4" aria-hidden="true" />
                    Send Gentle Ripple
                  </button>
                </div>
              )}

              {activity === 'sound-nature' && (
                <div className="space-y-3.5 rounded-2xl border border-white/10 bg-[#080B20]/65 p-4 sm:p-5">
                  <p className="text-xs text-slate-300">
                    Synthesized calm soundscape (muted by default):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(['off', 'stream', 'rain', 'chimes'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        aria-pressed={natureMode === mode}
                        onClick={() => handleNatureSelect(mode)}
                        className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                          natureMode === mode
                            ? 'border-[#D8B978] bg-[#D8B978]/25 text-[#EFE4C8]'
                            : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {mode === 'off' ? (
                          <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activity === 'mindful-observation' && (
                <div className="space-y-3.5 rounded-2xl border border-amber-300/20 bg-[#080B20]/65 p-4 sm:p-5">
                  <div className="flex items-start gap-2.5">
                    <Eye className="mt-0.5 h-4 w-4 shrink-0 text-[#D8B978]" aria-hidden="true" />
                    <p className="text-sm leading-relaxed text-slate-100">
                      {OBSERVATION_STEPS[observationIdx]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setObservationIdx((i) => (i + 1) % OBSERVATION_STEPS.length)
                    }
                    className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#D8B978]/50 bg-[#D8B978]/15 px-4 py-1.5 text-xs font-semibold text-[#EFE4C8] transition hover:bg-[#D8B978]/25"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Next Observation ({observationIdx + 1}/{OBSERVATION_STEPS.length})
                  </button>
                </div>
              )}

              {activity === 'one-minute-pause' && (
                <div className="space-y-3.5 rounded-2xl border border-purple-400/25 bg-[#080B20]/65 p-4 sm:p-5">
                  <div className="flex items-center gap-3">
                    <Timer className="h-5 w-5 text-purple-300" aria-hidden="true" />
                    <span className="font-mono text-2xl font-bold text-white">
                      {pauseSecondsLeft}s
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setPauseRunning((r) => !r)}
                      className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#F3D792] to-[#C89B48] px-4 py-2 text-xs font-bold text-[#090B1A]"
                    >
                      {pauseRunning ? 'Pause Timer' : 'Start One-Minute Pause'}
                    </button>
                    <button
                      type="button"
                      onClick={handleCompletePauseEarly}
                      className="inline-flex min-h-10 items-center rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
                    >
                      Finish &amp; Save Moment
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Bottom Lotus Accent & Live Accessibility Status */}
          <div className="mt-4 flex flex-col items-center gap-1.5">
            <div className="flex w-full items-center gap-2 text-[#D8B978]/65" aria-hidden="true">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#D8B978]/40" />
              <Flower2 className="h-3.5 w-3.5" />
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#D8B978]/40" />
            </div>
            <p aria-live="polite" className="min-h-4 text-center text-xs text-teal-200">
              {statusMessage}
            </p>
          </div>
        </section>
      </div>
    </section>
  );
}
