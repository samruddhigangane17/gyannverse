'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  Eye,
  Flower2,
  Pause,
  Play,
  Sparkles,
  Timer,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';
import type { ShantiActivityId } from '@/types';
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
    summary: 'Follow the expanding and resting 3D lotus for calm, unhurried breathing.',
  },
  {
    id: 'ripple-meditation',
    label: 'Ripple Meditation',
    summary: 'Tap the pond or press Send Ripple to watch rings settle across still water.',
  },
  {
    id: 'sound-nature',
    label: 'Sound of Nature',
    summary: 'Optional ambient stream, rain, or chimes—always silent until you start them.',
  },
  {
    id: 'mindful-observation',
    label: 'Mindful Observation',
    summary: 'Gently notice four calm details in the sanctuary without judging or rushing.',
  },
  {
    id: 'one-minute-pause',
    label: 'One-Minute Pause',
    summary: 'Sixty quiet seconds to step back. Stop or complete whenever you wish.',
  },
];

const OBSERVATION_STEPS = [
  'Notice the silver-blue light resting on the lotus pond.',
  'Follow one golden firefly drifting slowly across the night air.',
  'Let your shoulders drop as you notice the rise and fall of one breath.',
  'Hear or imagine the steady, unhurried flow of the distant waterfall.',
];

export function ShantiSanctuary() {
  const reducedMotion = useAppStore((s) => s.settings.reducedMotion);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const recordShantiSession = useAppStore((s) => s.recordShantiSession);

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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-teal-300">
            Shanti Sthal · Mindfulness Sanctuary
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-white">
            Moonlight Lotus Pond
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleStopEverything}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-rose-300/35 bg-rose-950/30 px-4 py-1.5 text-xs font-semibold text-rose-100 hover:bg-rose-950/55"
          >
            Stop All &amp; Silence
          </button>
          <Link
            href="/world"
            className="inline-flex min-h-10 items-center rounded-full border border-white/20 px-4 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
          >
            Return to World Map
          </Link>
        </div>
      </div>

      {/* 3D Pond + Activity Controls */}
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="relative h-80 overflow-hidden rounded-3xl border border-teal-300/25 bg-[#060919] shadow-2xl sm:h-[420px]">
          <ShantiPondScene
            breathPhase={breathPhase}
            rippleKey={rippleKey}
            reducedMotion={reducedMotion}
            onPondClick={triggerRipple}
          />
          <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between">
            <span className="rounded-full border border-white/15 bg-[#060919]/80 px-3 py-1 text-xs text-teal-200 backdrop-blur">
              {activity === 'breathe-lotus'
                ? breathPhase === 'inhale'
                  ? 'Breathe In Softly…'
                  : breathPhase === 'hold'
                  ? 'Hold Gently…'
                  : 'Exhale Slowly…'
                : 'Click pond to send a water ripple'}
            </span>
          </div>
        </div>

        <section className="yukti-glass flex flex-col justify-between gap-5 rounded-3xl p-6">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Mindfulness activities">
              {ACTIVITIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={activity === item.id}
                  onClick={() => setActivity(item.id)}
                  className={`min-h-9 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    activity === item.id
                      ? 'border-[#D8B978] bg-[#D8B978]/20 text-[#EFE4C8]'
                      : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="space-y-2 border-t border-white/10 pt-4">
              <h2 className="text-xl font-semibold text-white">{activeMeta.label}</h2>
              <p className="text-sm text-slate-300">{activeMeta.summary}</p>
            </div>

            {activity === 'breathe-lotus' && (
              <div className="space-y-3 rounded-2xl border border-teal-400/20 bg-[#090B1A]/60 p-4">
                <div className="flex items-center gap-3">
                  <Flower2 className="h-5 w-5 text-pink-300" aria-hidden="true" />
                  <span className="text-base font-semibold capitalize text-white">
                    {breathRunning ? breathPhase : 'Paused'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setBreathRunning((b) => !b)}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full bg-teal-400/20 border border-teal-300/40 px-4 py-2 text-xs font-semibold text-teal-100 hover:bg-teal-400/30"
                >
                  {breathRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {breathRunning ? 'Pause Breathing' : 'Resume Breathing'}
                </button>
              </div>
            )}

            {activity === 'ripple-meditation' && (
              <div className="space-y-3 rounded-2xl border border-sky-400/20 bg-[#090B1A]/60 p-4">
                <p className="text-xs text-slate-300">
                  Ripples sent this visit: <strong className="text-sky-300">{rippleKey - 1}</strong>
                </p>
                <button
                  type="button"
                  onClick={triggerRipple}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-sky-400/20 border border-sky-300/40 px-5 py-2 text-xs font-semibold text-sky-100 hover:bg-sky-400/30"
                >
                  <Waves className="h-4 w-4" aria-hidden="true" />
                  Send Gentle Ripple
                </button>
              </div>
            )}

            {activity === 'sound-nature' && (
              <div className="space-y-3 rounded-2xl border border-white/10 bg-[#090B1A]/60 p-4">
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
                      className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize ${
                        natureMode === mode
                          ? 'border-[#D8B978] bg-[#D8B978]/20 text-[#EFE4C8]'
                          : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {mode === 'off' ? (
                        <VolumeX className="h-3.5 w-3.5" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" />
                      )}
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activity === 'mindful-observation' && (
              <div className="space-y-3 rounded-2xl border border-amber-300/20 bg-[#090B1A]/60 p-4">
                <div className="flex items-start gap-2.5">
                  <Eye className="mt-0.5 h-4 w-4 shrink-0 text-[#D8B978]" aria-hidden="true" />
                  <p className="text-sm text-slate-100">
                    {OBSERVATION_STEPS[observationIdx]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setObservationIdx((i) => (i + 1) % OBSERVATION_STEPS.length)
                  }
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#D8B978]/40 bg-[#D8B978]/15 px-4 py-1.5 text-xs font-semibold text-[#EFE4C8]"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Next Observation ({observationIdx + 1}/{OBSERVATION_STEPS.length})
                </button>
              </div>
            )}

            {activity === 'one-minute-pause' && (
              <div className="space-y-3 rounded-2xl border border-purple-400/25 bg-[#090B1A]/60 p-4">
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
                    className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#D8B978] px-4 py-2 text-xs font-bold text-[#090B1A]"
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
          </div>

          <p aria-live="polite" className="min-h-5 text-xs text-teal-200">
            {statusMessage}
          </p>
        </section>
      </div>
    </div>
  );
}
