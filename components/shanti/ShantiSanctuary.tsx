'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  Brain,
  ChevronDown,
  CloudRain,
  Eye,
  Flame,
  Flower2,
  HeartHandshake,
  Music2,
  Pause,
  Play,
  Smile,
  Sparkles,
  Sun,
  Timer,
  Volume2,
  VolumeX,
  Waves,
  Wind,
} from 'lucide-react';
import type { ShantiActivityId } from '@/types';
import { useHydrated } from '@/components/games/useHydrated';
import { FlowLink } from '@/components/layout/FlowLink';
import {
  DEFAULT_SAAR,
  MOOD_GUIDANCE,
  type ShantiMoodId,
} from '@/lib/data/mahabharatSaar';
import { MIN_MINDFULNESS_SECONDS, useAppStore } from '@/store/useAppStore';
import {
  LayeredShantiMixer,
  playCrystalChime,
  playRippleSound,
  speakBreathCue,
  stopSpeechCues,
  type MixerChannelId,
} from '@/lib/audio/soundEffects';
import { KrishnaMentorDrawer } from '@/components/krishna/KrishnaMentorDrawer';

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
      'Gently notice four calm details in the sanctuary or write an unsaved gratitude note.',
  },
  {
    id: 'one-minute-pause',
    label: 'Calm Pause (1–5m)',
    summary:
      'Step back for 1, 2, or 5 quiet minutes—anchoring gently to your breath.',
  },
  {
    id: 'meta-awareness',
    label: 'Meta-Awareness Drill',
    summary:
      '30-minute deep study or reading block with a gentle check-in chime every 5 minutes: "Was my mind wandering?"',
  },
];

const PRIMARY_SHANTI_TABS: ShantiActivityId[] = [
  'breathe-lotus',
  'one-minute-pause',
  'sound-nature',
];

const MORE_SHANTI_TABS: ShantiActivityId[] = [
  'ripple-meditation',
  'mindful-observation',
  'meta-awareness',
];

const OBSERVATION_STEPS = [
  'Notice the silver-blue moonlight resting across the circular lotus pond.',
  'Follow one golden firefly drifting slowly past the white-gold pavilion.',
  'Let your shoulders drop as you notice the gentle rise and fall of one breath.',
  'Imagine stillness spreading outward from the twin waterfalls into the cloud sea.',
];

const BOTTOM_DOCK_CARDS: {
  id: ShantiActivityId;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'breathe-lotus',
    title: 'Breathing Exercises',
    subtitle: 'Lotus pond pace',
  },
  {
    id: 'ripple-meditation',
    title: 'Mindful Meditation',
    subtitle: 'Ripples & Pause',
  },
  {
    id: 'sound-nature',
    title: 'Peaceful Sounds',
    subtitle: 'Nature audio',
  },
  {
    id: 'mindful-observation',
    title: 'Gratitude & Reflection',
    subtitle: 'Quiet awareness',
  },
];

function MoodIcon({ id, color }: { id: ShantiMoodId; color: string }) {
  const props = { className: 'h-5 w-5', style: { color }, 'aria-hidden': true as const };
  switch (id) {
    case 'happy':
      return <Sun {...props} />;
    case 'calm':
      return <Smile {...props} />;
    case 'anxious':
      return <Wind {...props} />;
    case 'sad':
      return <CloudRain {...props} />;
    case 'angry':
      return <Flame {...props} />;
    case 'stressed':
      return <HeartHandshake {...props} />;
  }
}

function DockIcon({ id }: { id: ShantiActivityId }) {
  switch (id) {
    case 'breathe-lotus':
      return <Flower2 className="h-4 w-4 text-[#F3D792]" aria-hidden="true" />;
    case 'ripple-meditation':
      return <Waves className="h-4 w-4 text-sky-300" aria-hidden="true" />;
    case 'sound-nature':
      return <Music2 className="h-4 w-4 text-amber-200" aria-hidden="true" />;
    case 'mindful-observation':
      return <BookOpen className="h-4 w-4 text-pink-200" aria-hidden="true" />;
    case 'one-minute-pause':
      return <Timer className="h-4 w-4 text-purple-300" aria-hidden="true" />;
    case 'meta-awareness':
      return <Brain className="h-4 w-4 text-[#D8B978]" aria-hidden="true" />;
  }
}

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
    case 'meta-awareness':
      return <Brain className="h-3.5 w-3.5" aria-hidden="true" />;
  }
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function ShantiSanctuary() {
  const searchParams = useSearchParams();
  const reqActivity = searchParams.get('activity') as ShantiActivityId | null;
  const hasValidActivity = Boolean(
    reqActivity && ACTIVITIES.some((item) => item.id === reqActivity)
  );
  const reqMins = Number(searchParams.get('mins'));
  const initialPauseSecs =
    reqMins === 1 || reqMins === 2 || reqMins === 5 ? reqMins * 60 : 60;

  const hydrated = useHydrated();
  const storedReducedMotion = useAppStore((s) => s.settings.reducedMotion);
  const untimedMode = useAppStore((s) => s.settings.untimedMode);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const recordShantiSession = useAppStore((s) => s.recordShantiSession);
  const reducedMotion = hydrated ? storedReducedMotion : false;
  const isUntimed = hydrated && untimedMode;

  const [view, setView] = useState<'krishna' | 'pond'>(() =>
    hasValidActivity ? 'pond' : 'krishna'
  );
  const [selectedMood, setSelectedMood] = useState<ShantiMoodId | null>(null);
  const [activity, setActivity] = useState<ShantiActivityId>(() =>
    hasValidActivity && reqActivity ? reqActivity : 'breathe-lotus'
  );
  const [breathRunning, setBreathRunning] = useState(true);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [rippleKey, setRippleKey] = useState(1);
  const [mixerLevels, setMixerLevels] = useState<Record<MixerChannelId, number>>({
    stream: 0,
    rain: 0,
    chimes: 0,
    bansuri: 0,
    ambientPad: 0,
    forestBirds: 0,
    celestialChoir: 0,
    deepDrift: 0,
  });
  const [voiceCuesOn, setVoiceCuesOn] = useState(false);
  const [rippleAudioOn, setRippleAudioOn] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [practiceSeconds, setPracticeSeconds] = useState(0);
  const [mentorOpen, setMentorOpen] = useState(false);
  const [observationIdx, setObservationIdx] = useState(0);
  const [reflectionNote, setReflectionNote] = useState('');
  const [pausePresetSeconds, setPausePresetSeconds] = useState(
    () => initialPauseSecs
  );
  const [pauseSecondsLeft, setPauseSecondsLeft] = useState(
    () => initialPauseSecs
  );
  const [openPauseSeconds, setOpenPauseSeconds] = useState(0);
  const [pauseRunning, setPauseRunning] = useState(false);
  const [metaRunning, setMetaRunning] = useState(false);
  const [metaElapsedSeconds, setMetaElapsedSeconds] = useState(0);
  const [metaPromptOpen, setMetaPromptOpen] = useState(false);
  const [metaCheckIns, setMetaCheckIns] = useState(0);
  const [metaRedirects, setMetaRedirects] = useState(0);
  const [naturalFlowNoHold, setNaturalFlowNoHold] = useState(true);
  const [beforeCalmness, setBeforeCalmness] = useState<number | null>(3);
  const [afterCalmness, setAfterCalmness] = useState<number | null>(4);
  const [statusMessage, setStatusMessage] = useState('');

  const mixerRef = useRef<LayeredShantiMixer | null>(null);

  useEffect(() => {
    if (!breathRunning || view !== 'pond' || activity !== 'breathe-lotus') {
      stopSpeechCues();
      return;
    }
    let step = 0;
    const sequence: {
      phase: 'inhale' | 'hold' | 'exhale';
      ms: number;
      cue: string;
    }[] = naturalFlowNoHold
      ? [
          { phase: 'inhale', ms: 4200, cue: 'Breathe in comfortably' },
          { phase: 'exhale', ms: 5400, cue: 'Exhale gently without straining' },
        ]
      : [
          { phase: 'inhale', ms: 4000, cue: 'Breathe in softly' },
          { phase: 'hold', ms: 3500, cue: 'Hold gently' },
          { phase: 'exhale', ms: 5500, cue: 'Exhale slowly' },
        ];
    let timer = 0;

    const advance = () => {
      const current = sequence[step];
      setBreathPhase(current.phase);
      speakBreathCue(current.cue, voiceCuesOn);
      timer = window.setTimeout(() => {
        step = (step + 1) % sequence.length;
        advance();
      }, current.ms);
    };
    advance();

    return () => {
      window.clearTimeout(timer);
      stopSpeechCues();
    };
  }, [breathRunning, view, activity, voiceCuesOn, naturalFlowNoHold]);

  useEffect(() => {
    if (!pauseRunning) return;
    const id = window.setInterval(() => {
      if (isUntimed) {
        setOpenPauseSeconds((prev) => prev + 1);
        return;
      }
      setPauseSecondsLeft((prev) => {
        if (prev <= 1) {
          setPauseRunning(false);
          recordShantiSession(pausePresetSeconds, {
            activityId: 'one-minute-pause',
            activityTitle: 'One-Minute Pause',
            beforeCalmness,
            afterCalmness,
          });
          playCrystalChime(soundEnabled);
          setStatusMessage('Calm pause completed and saved to your journey.');
          return pausePresetSeconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [
    pauseRunning,
    isUntimed,
    pausePresetSeconds,
    soundEnabled,
    recordShantiSession,
    beforeCalmness,
    afterCalmness,
  ]);

  useEffect(() => {
    if (!metaRunning) return;
    const id = window.setInterval(() => {
      setMetaElapsedSeconds((prev) => {
        const next = prev + 1;
        if (next % 300 === 0) {
          playCrystalChime(true);
          setMetaPromptOpen(true);
          setStatusMessage(
            '5-minute check-in chime: Notice where your attention is resting.'
          );
        }
        if (!isUntimed && next >= 1800) {
          setMetaRunning(false);
          recordShantiSession(1800, {
            activityId: 'meta-awareness',
            activityTitle: 'Meta-Awareness Drill',
            beforeCalmness,
            afterCalmness,
          });
          playCrystalChime(true);
          setStatusMessage(
            '30-minute Meta-Awareness block completed and saved to your journey.'
          );
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [metaRunning, isUntimed, recordShantiSession, beforeCalmness, afterCalmness]);

  useEffect(() => {
    if (view !== 'pond') return;
    const id = window.setInterval(() => {
      setPracticeSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [view]);

  useEffect(() => {
    return () => {
      mixerRef.current?.stopAll();
      stopSpeechCues();
    };
  }, []);

  function selectActivity(nextId: ShantiActivityId) {
    setActivity(nextId);
    setPracticeSeconds(0);
    setMoreOpen(false);
    setStatusMessage('');
  }

  function triggerRipple(forceRippleSound = false) {
    setRippleKey((k) => k + 1);
    playRippleSound(soundEnabled || rippleAudioOn || forceRippleSound);
  }

  function enterLotusPond(targetActivity: ShantiActivityId) {
    setActivity(targetActivity);
    setPracticeSeconds(0);
    setMoreOpen(false);
    setView('pond');
    if (targetActivity === 'breathe-lotus') {
      setBreathRunning(true);
    }
    triggerRipple();
  }

  function handleMixerChannel(channel: MixerChannelId, level: number) {
    if (!mixerRef.current) {
      mixerRef.current = new LayeredShantiMixer();
    }
    mixerRef.current.setChannel(channel, level);
    setMixerLevels((prev) => ({ ...prev, [channel]: level }));
    const labelMap: Record<MixerChannelId, string> = {
      stream: 'Mountain Stream',
      rain: 'Night Rain',
      chimes: 'Temple Chimes',
      bansuri: 'Bansuri Flute Meditation',
      ambientPad: 'Cosmic Calm Pad',
      forestBirds: 'Forest Birdsong Dawn',
      celestialChoir: 'Celestial Choir & Harp',
      deepDrift: 'Deep Cosmic Drift',
    };
    setStatusMessage(
      level > 0.02
        ? `${labelMap[channel]} active (${Math.round(level * 100)}%).`
        : `${labelMap[channel]} muted.`
    );
  }

  function handleStopEverything() {
    setBreathRunning(false);
    setPauseRunning(false);
    setMetaRunning(false);
    setMetaPromptOpen(false);
    setVoiceCuesOn(false);
    setRippleAudioOn(false);
    setPracticeSeconds(0);
    setPauseSecondsLeft(pausePresetSeconds);
    setOpenPauseSeconds(0);
    mixerRef.current?.stopAll();
    stopSpeechCues();
    setMixerLevels({
      stream: 0,
      rain: 0,
      chimes: 0,
      bansuri: 0,
      ambientPad: 0,
      forestBirds: 0,
      celestialChoir: 0,
      deepDrift: 0,
    });
    setStatusMessage('All Shanti Sthal timers and audio stopped.');
  }

  function handleCompletePauseEarly() {
    const elapsed = isUntimed
      ? openPauseSeconds
      : pausePresetSeconds - pauseSecondsLeft;
    const { logged, xpEarned } = recordShantiSession(elapsed, {
      activityId: activity,
      activityTitle: activeMeta.label,
      beforeCalmness,
      afterCalmness,
    });
    if (!logged) {
      const remaining = Math.max(1, MIN_MINDFULNESS_SECONDS - elapsed);
      setStatusMessage(
        `Pause quietly for at least ${MIN_MINDFULNESS_SECONDS}s before saving (${remaining}s left).`
      );
      return;
    }
    setPauseRunning(false);
    setPauseSecondsLeft(pausePresetSeconds);
    setOpenPauseSeconds(0);
    setPracticeSeconds(0);
    playCrystalChime(soundEnabled);
    setStatusMessage(`Mindful moment saved (+${xpEarned} XP). Return whenever you like.`);
  }

  const activeMoodMeta = selectedMood
    ? MOOD_GUIDANCE.find((m) => m.id === selectedMood) ?? null
    : null;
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
      {/* Shared Interactive Sanctuary WebGL Canvas (Krishna Stage <-> Moonlight Lotus Pond Stage) */}
      <div className="fixed inset-0 z-0">
        <ShantiPondScene
          sceneMode={view}
          breathPhase={breathPhase}
          rippleKey={rippleKey}
          reducedMotion={reducedMotion}
          onPondClick={() => triggerRipple()}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(6,8,24,0.12)_0%,rgba(6,8,24,0.28)_45%,rgba(8,10,28,0.68)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#06081A]/85 via-[#090C24]/40 to-transparent"
        />
      </div>

      <AnimatePresence mode="wait">
        {view === 'krishna' ? (
          /* ================= STAGE 1: KRISHNA'S GUIDANCE & MAHABHARAT SAAR ================= */
          <motion.div
            key="shanti-krishna-view"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between gap-3.5 px-4 pt-32 pb-3 sm:px-6 sm:pt-24 md:pt-16"
          >
            <div className="grid flex-1 items-center gap-4 lg:grid-cols-12">
              {/* LEFT STAGE: Open Krishna Sanctuary & Bottom-Left Quote Pill */}
              <div className="flex flex-col justify-end self-end pt-48 sm:pt-56 lg:col-span-6 lg:h-full lg:pt-0 lg:pb-4">
                <AnimatePresence mode="wait">
                  <motion.blockquote
                    key={activeMoodMeta ? activeMoodMeta.id : 'default-quote'}
                    initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.3 }}
                    className="max-w-md rounded-2xl border border-[#D8B978]/40 bg-[#0A0C22]/75 px-5 py-4 shadow-[0_14px_40px_rgba(4,6,20,0.65)] backdrop-blur-md"
                  >
                    <p className="font-serif text-sm leading-relaxed italic text-[#FFF6DC] sm:text-base">
                      &ldquo;
                      {activeMoodMeta
                        ? activeMoodMeta.quoteWhisper
                        : DEFAULT_SAAR.quoteWhisper}
                      &rdquo;
                    </p>
                    <footer className="mt-2 flex items-center justify-between text-xs text-[#D8B978]">
                      <span className="flex items-center gap-1.5">
                        <Flower2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Krishna · Mahabharat Counsel</span>
                      </span>
                      {activeMoodMeta ? (
                        <span className="text-[11px] text-slate-300">
                          {activeMoodMeta.label} Mood
                        </span>
                      ) : null}
                    </footer>
                  </motion.blockquote>
                </AnimatePresence>
              </div>

              {/* RIGHT STAGE: Shanti Sthal Title + Mood Card + Krishna's Guidance & Mahabharat Saar */}
              <div className="space-y-3 lg:col-span-6">
                <div className="text-center">
                  <div className="mb-0.5 flex items-center justify-center gap-2.5 text-[#D8B978]">
                    <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#D8B978]/70" />
                    <Flower2 className="h-3.5 w-3.5 text-[#F3D792]" aria-hidden="true" />
                    <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#D8B978]/70" />
                  </div>
                  <h1 className="bg-gradient-to-b from-[#FFF7DF] via-[#E5C682] to-[#B0843F] bg-clip-text text-3xl font-semibold tracking-wide text-transparent drop-shadow-[0_4px_24px_rgba(6,8,24,0.85)] sm:text-4xl">
                    Shanti Sthal
                  </h1>
                  <p className="mt-0.5 font-serif text-sm italic text-[#EFE4C8]/90">
                    Pause. Breathe. Let Krishna guide you.
                  </p>
                </div>

                {/* Mood Check-in Card */}
                <section
                  aria-label="Mood check-in with Krishna"
                  className="yukti-hud-frame rounded-3xl border border-[#D8B978]/40 bg-[#0D102A]/72 p-3.5 shadow-[0_20px_50px_rgba(4,6,20,0.68)] backdrop-blur-xl sm:p-4"
                >
                  <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
                  <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
                  <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
                  <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />

                  <div className="flex flex-wrap items-center justify-between gap-2 text-center sm:text-left">
                    <div className="flex-1 text-center">
                      <h2 className="text-lg font-semibold text-white sm:text-xl">
                        How are you feeling today?
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-300">
                        Share your mood (optional, not saved) to receive Krishna&apos;s{' '}
                        <span className="text-[#EFE4C8]">Mahabharat Saar</span>.
                      </p>
                    </div>
                    {selectedMood ? (
                      <button
                        type="button"
                        onClick={() => setSelectedMood(null)}
                        className="rounded-full border border-white/15 px-3 py-1 text-[11px] font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                      >
                        Clear
                      </button>
                    ) : null}
                  </div>

                  <div
                    className="mt-3.5 grid grid-cols-3 gap-2 sm:grid-cols-6"
                    role="radiogroup"
                    aria-label="Select current mood"
                  >
                    {MOOD_GUIDANCE.map((mood) => {
                      const active = selectedMood === mood.id;
                      return (
                        <button
                          key={mood.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => {
                            setSelectedMood(mood.id);
                            triggerRipple();
                          }}
                          className={`group flex flex-col items-center gap-1.5 rounded-2xl border px-2 py-2 transition ${
                            active
                              ? 'border-[#FDE68A]/80 bg-[#1B1842]/90 shadow-[0_0_22px_rgba(216,185,120,0.28)]'
                              : 'border-white/15 bg-[#090B1E]/60 hover:border-white/35 hover:bg-white/10'
                          }`}
                        >
                          <span
                            className={`flex h-9 w-9 items-center justify-center rounded-full border bg-gradient-to-b ${mood.glowGradient} transition-transform group-hover:scale-105`}
                            style={{
                              borderColor: active
                                ? mood.accentHex
                                : 'rgba(255,255,255,0.22)',
                              boxShadow: active
                                ? `0 0 18px ${mood.accentHex}70`
                                : 'none',
                            }}
                          >
                            <MoodIcon id={mood.id} color={mood.accentHex} />
                          </span>
                          <span
                            className={`text-xs font-medium ${
                              active ? 'text-[#EFE4C8]' : 'text-slate-200'
                            }`}
                          >
                            {mood.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Krishna's Guidance & Mahabharat Saar Card */}
                <section
                  aria-live="polite"
                  aria-label="Krishna's Guidance and Mahabharat Saar"
                  className="yukti-hud-frame relative overflow-hidden rounded-3xl border border-[#D8B978]/45 bg-[#0E112C]/76 p-4 shadow-[0_22px_56px_rgba(4,6,20,0.7)] backdrop-blur-xl sm:p-5"
                >
                  <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
                  <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
                  <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
                  <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-2 bottom-2 hidden w-24 opacity-85 sm:block"
                  >
                    <Image
                      src="/images/shanti/lotus-center.webp"
                      alt=""
                      width={220}
                      height={164}
                      className="h-auto w-full drop-shadow-[0_0_24px_rgba(244,114,182,0.45)]"
                    />
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeMoodMeta ? activeMoodMeta.id : 'default-saar'}
                      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.28 }}
                      className="relative z-10 space-y-2.5 sm:pr-24"
                    >
                      <div className="flex items-center gap-2">
                        <Sparkles
                          className="h-4 w-4 text-[#D8B978]"
                          aria-hidden="true"
                        />
                        <h2 className="text-lg font-semibold text-[#FFF6DC] sm:text-xl">
                          Krishna&apos;s Guidance for You
                        </h2>
                      </div>

                      <p className="font-serif text-sm leading-relaxed italic text-slate-100 sm:text-base">
                        {activeMoodMeta
                          ? activeMoodMeta.krishnaOpening
                          : DEFAULT_SAAR.krishnaOpening}
                      </p>

                      {activeMoodMeta ? (
                        <div className="rounded-2xl border border-[#D8B978]/35 bg-[#080A1E]/75 p-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p
                              className="text-xs font-bold uppercase tracking-wider"
                              style={{ color: activeMoodMeta.accentHex }}
                            >
                              {activeMoodMeta.saarTitle}
                            </p>
                            <span className="text-[11px] text-slate-400">
                              {activeMoodMeta.saarSource}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-200 sm:text-sm">
                            {activeMoodMeta.mahabharatSaar}
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs leading-relaxed text-slate-300">
                          {DEFAULT_SAAR.saarNote}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            enterLotusPond(
                              activeMoodMeta?.recommendedActivity ?? 'breathe-lotus'
                            )
                          }
                          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#F3D792] via-[#E5BE6C] to-[#C89B48] px-5 py-2 text-xs font-bold text-[#090B1A] shadow-[0_0_24px_rgba(216,185,120,0.38)] transition hover:scale-[1.02]"
                        >
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          {activeMoodMeta
                            ? activeMoodMeta.ctaLabel
                            : "Let's Meditate Together"}
                        </button>

                        <button
                          type="button"
                          onClick={() => setMentorOpen(true)}
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#D8B978]/45 bg-[#D8B978]/12 px-4 py-1.5 text-xs font-semibold text-[#EFE4C8] transition hover:bg-[#D8B978]/25"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
                          Ask Krishna · Gita Wisdom
                        </button>

                        <FlowLink
                          href="/world"
                          flowLabel="Entering Panchabhoomi"
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-[#D8B978]/50 hover:bg-white/10"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                          World Map
                        </FlowLink>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </section>
              </div>
            </div>

            {/* Bottom 4 Sanctuary Dock Cards -> Enter Full-Bleed Moonlight Lotus Pond */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              {BOTTOM_DOCK_CARDS.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => enterLotusPond(card.id)}
                  className="inline-flex min-h-11 items-center gap-2.5 rounded-2xl border border-white/20 bg-[#0A0C22]/75 px-4 py-2 text-left backdrop-blur-xl transition hover:border-[#D8B978]/55 hover:bg-[#141738]/85"
                >
                  <DockIcon id={card.id} />
                  <div>
                    <p className="text-xs font-semibold text-white sm:text-sm">
                      {card.title}
                    </p>
                    <p className="text-[10px] text-slate-400">{card.subtitle}</p>
                  </div>
                </button>
              ))}

              <button
                type="button"
                onClick={handleStopEverything}
                className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-rose-300/35 bg-rose-950/35 px-4 py-2 text-xs font-semibold text-rose-100 backdrop-blur-xl transition hover:bg-rose-950/60"
              >
                <VolumeX className="h-4 w-4" aria-hidden="true" />
                Stop All &amp; Silence
              </button>
            </div>
          </motion.div>
        ) : (
          /* ================= STAGE 2: FULL-BLEED MOONLIGHT LOTUS POND EXPERIENCE ================= */
          <motion.div
            key="shanti-pond-view"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between"
          >
            {/* Top Overlay Header matching Reference Sanctuary Composition */}
            <div className="pointer-events-none flex flex-wrap items-start justify-between gap-4 px-4 pt-36 sm:px-6 sm:pt-28 md:pt-20">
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
                  onClick={() => setView('krishna')}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#D8B978]/60 bg-[#090B1A]/75 px-4 py-1.5 text-xs font-semibold text-[#EFE4C8] backdrop-blur-md transition hover:border-[#FDE68A] hover:bg-[#191638]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Krishna&apos;s Guidance
                </button>
                <button
                  type="button"
                  onClick={handleStopEverything}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-rose-300/40 bg-[#090B1A]/75 px-4 py-1.5 text-xs font-semibold text-rose-100 backdrop-blur-md transition hover:bg-rose-950/60"
                >
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  Stop All &amp; Silence
                </button>
                <FlowLink
                  href="/world"
                  flowLabel="Entering Panchabhoomi"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/25 bg-[#090B1A]/70 px-4 py-1.5 text-xs font-semibold text-slate-100 backdrop-blur-md transition hover:border-[#D8B978]/50 hover:bg-[#181636]"
                >
                  World Map
                </FlowLink>
              </div>
            </div>

            {/* Bottom Stage: Breath Whisper (left) + Floating 5-Tab Glass Control Panel (right) */}
            <div className="pointer-events-none flex w-full flex-1 items-end justify-between gap-6 px-4 pb-6 pt-48 sm:px-6 sm:pt-56 lg:items-end lg:pt-2 lg:pb-6">
              <button
                type="button"
                onClick={() => triggerRipple()}
                className="pointer-events-auto hidden self-end rounded-full border border-white/20 bg-[#090B1A]/75 px-4 py-2 text-xs font-medium text-[#EFE4C8] shadow-lg backdrop-blur-md transition hover:border-[#D8B978]/55 lg:inline-flex lg:items-center lg:gap-2"
              >
                <Wind className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
                <span>{breathCueText}</span>
              </button>

              <section
                aria-label="Mindfulness controls"
                className="pointer-events-auto yukti-hud-frame w-full rounded-3xl border border-[#D8B978]/35 bg-[#0E112B]/72 p-5 shadow-[0_24px_64px_rgba(4,6,20,0.72)] backdrop-blur-xl sm:p-6 lg:ml-auto lg:max-w-[475px]"
              >
                <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
                <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
                <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
                <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />

                <div className="space-y-2">
                  <div
                    className="flex flex-wrap items-center gap-2"
                    role="tablist"
                    aria-label="Mindfulness activities"
                  >
                    {PRIMARY_SHANTI_TABS.map((tabId) => {
                      const item = ACTIVITIES.find((a) => a.id === tabId)!;
                      const selected = activity === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          onClick={() => selectActivity(item.id)}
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

                    <button
                      type="button"
                      aria-expanded={moreOpen}
                      onClick={() => setMoreOpen((o) => !o)}
                      className={`inline-flex min-h-9 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                        MORE_SHANTI_TABS.includes(activity)
                          ? 'border-[#D8B978]/80 bg-[#D8B978]/20 text-[#EFE4C8]'
                          : 'border-white/15 bg-[#080B20]/60 text-slate-200 hover:border-white/30 hover:bg-white/10'
                      }`}
                    >
                      <span>
                        {MORE_SHANTI_TABS.includes(activity)
                          ? `More · ${activeMeta.label}`
                          : 'More'}
                      </span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${
                          moreOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {moreOpen ? (
                    <div
                      className="flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-[#070918]/80 p-2"
                      role="tablist"
                      aria-label="More mindfulness practices"
                    >
                      {MORE_SHANTI_TABS.map((tabId) => {
                        const item = ACTIVITIES.find((a) => a.id === tabId)!;
                        const selected = activity === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="tab"
                            aria-selected={selected}
                            onClick={() => selectActivity(item.id)}
                            className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                              selected
                                ? 'border-[#FDE68A]/80 bg-gradient-to-r from-[#D8B978] to-[#B7893D] text-[#090B1A]'
                                : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                            }`}
                          >
                            <ActivityTabIcon id={item.id} />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>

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
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <Wind className="h-5 w-5 text-pink-300" aria-hidden="true" />
                            <span className="text-base font-semibold capitalize text-white">
                              {breathRunning ? breathPhase : 'Paused'}
                            </span>
                          </div>
                          <button
                            type="button"
                            aria-pressed={naturalFlowNoHold}
                            onClick={() => setNaturalFlowNoHold((n) => !n)}
                            className="rounded-full border border-teal-300/35 bg-teal-400/10 px-3 py-1 text-[11px] font-semibold text-teal-100 hover:bg-teal-400/20"
                          >
                            {naturalFlowNoHold
                              ? 'Natural Flow (No Breath Hold)'
                              : 'Gentle 4-3.5-5 Rhythm'}
                          </button>
                        </div>

                        <div className="grid gap-2 rounded-xl border border-white/10 bg-[#050714]/65 p-2.5 text-[11px] sm:grid-cols-2">
                          <div>
                            <span className="text-slate-300">Before calmness (1–5):</span>
                            <div className="mt-1 flex gap-1">
                              {[1, 2, 3, 4, 5].map((n) => (
                                <button
                                  key={`b-${n}`}
                                  type="button"
                                  aria-pressed={beforeCalmness === n}
                                  onClick={() => setBeforeCalmness(n)}
                                  className={`h-7 flex-1 rounded-lg border font-semibold ${
                                    beforeCalmness === n
                                      ? 'border-[#D8B978] bg-[#D8B978]/25 text-[#EFE4C8]'
                                      : 'border-white/10 text-slate-300'
                                  }`}
                                >
                                  {n}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div>
                            <span className="text-slate-300">After calmness (1–5):</span>
                            <div className="mt-1 flex gap-1">
                              {[1, 2, 3, 4, 5].map((n) => (
                                <button
                                  key={`a-${n}`}
                                  type="button"
                                  aria-pressed={afterCalmness === n}
                                  onClick={() => setAfterCalmness(n)}
                                  className={`h-7 flex-1 rounded-lg border font-semibold ${
                                    afterCalmness === n
                                      ? 'border-emerald-300 bg-emerald-400/25 text-emerald-100'
                                      : 'border-white/10 text-slate-300'
                                  }`}
                                >
                                  {n}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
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
                          <button
                            type="button"
                            onClick={() => {
                              const { logged, xpEarned } = recordShantiSession(practiceSeconds, {
                                activityId: 'breathe-lotus',
                                activityTitle: 'Breathe with Lotus',
                                beforeCalmness,
                                afterCalmness,
                              });
                              if (!logged) {
                                const left = Math.max(1, MIN_MINDFULNESS_SECONDS - practiceSeconds);
                                setStatusMessage(
                                  `Breathe gently for at least ${MIN_MINDFULNESS_SECONDS}s before saving (${left}s left).`
                                );
                                return;
                              }
                              setPracticeSeconds(0);
                              playCrystalChime(soundEnabled);
                              setStatusMessage(
                                `Lotus breathing logged (+${xpEarned} XP · Calmness ${beforeCalmness ?? '—'}→${afterCalmness ?? '—'}).`
                              );
                            }}
                            className="inline-flex min-h-10 items-center rounded-full border border-emerald-300/45 bg-emerald-400/15 px-4 py-2 text-xs font-semibold text-emerald-100 hover:bg-emerald-400/25"
                          >
                            Save Session
                          </button>
                          <button
                            type="button"
                            aria-pressed={voiceCuesOn}
                            onClick={() => setVoiceCuesOn((v) => !v)}
                            className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                              voiceCuesOn
                                ? 'border-[#D8B978] bg-[#D8B978]/20 text-[#EFE4C8]'
                                : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                            }`}
                          >
                            {voiceCuesOn ? (
                              <Volume2 className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
                            ) : (
                              <VolumeX className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                            )}
                            {voiceCuesOn ? 'Voice Cues On' : 'Voice Cues'}
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                          <span className="text-[11px] font-medium text-slate-400">
                            Meditation audio:
                          </span>
                          <button
                            type="button"
                            aria-pressed={mixerLevels.bansuri > 0.02}
                            onClick={() =>
                              handleMixerChannel(
                                'bansuri',
                                mixerLevels.bansuri > 0.02 ? 0 : 0.7
                              )
                            }
                            className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                              mixerLevels.bansuri > 0.02
                                ? 'border-[#D8B978] bg-[#D8B978]/20 text-[#EFE4C8]'
                                : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                            }`}
                          >
                            <Music2 className="h-3 w-3 text-[#D8B978]" aria-hidden="true" />
                            Bansuri Flute
                          </button>
                          <button
                            type="button"
                            aria-pressed={mixerLevels.ambientPad > 0.02}
                            onClick={() =>
                              handleMixerChannel(
                                'ambientPad',
                                mixerLevels.ambientPad > 0.02 ? 0 : 0.7
                              )
                            }
                            className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                              mixerLevels.ambientPad > 0.02
                                ? 'border-sky-300/70 bg-sky-400/15 text-sky-100'
                                : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                            }`}
                          >
                            <Sparkles className="h-3 w-3 text-sky-300" aria-hidden="true" />
                            Calm Pad
                          </button>
                        </div>
                      </div>
                    )}

                    {activity === 'ripple-meditation' && (
                      <div className="space-y-3.5 rounded-2xl border border-sky-400/20 bg-[#080B20]/65 p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs text-slate-300">
                            Ripples sent this visit:{' '}
                            <strong className="text-sky-300">{rippleKey - 1}</strong>
                          </p>
                          <button
                            type="button"
                            aria-pressed={rippleAudioOn}
                            onClick={() => setRippleAudioOn((r) => !r)}
                            className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                              rippleAudioOn
                                ? 'border-sky-300/70 bg-sky-400/15 text-sky-100'
                                : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                            }`}
                          >
                            {rippleAudioOn ? (
                              <Volume2 className="h-3 w-3 text-sky-300" aria-hidden="true" />
                            ) : (
                              <VolumeX className="h-3 w-3 text-slate-400" aria-hidden="true" />
                            )}
                            {rippleAudioOn ? 'Ripple Sound On' : 'Ripple Sound'}
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => triggerRipple(rippleAudioOn)}
                            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#F3D792] to-[#C89B48] px-5 py-2 text-xs font-bold text-[#090B1A] shadow-[0_0_20px_rgba(56,189,248,0.28)] transition hover:scale-[1.02]"
                          >
                            <Waves className="h-4 w-4" aria-hidden="true" />
                            Send Gentle Ripple
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const { logged } = recordShantiSession(practiceSeconds);
                              if (!logged) {
                                const left = Math.max(
                                  1,
                                  MIN_MINDFULNESS_SECONDS - practiceSeconds
                                );
                                setStatusMessage(
                                  `Stay with ripple practice for at least ${MIN_MINDFULNESS_SECONDS}s before saving (${left}s left).`
                                );
                                return;
                              }
                              setPracticeSeconds(0);
                              playCrystalChime(soundEnabled);
                              setStatusMessage('Ripple meditation logged to your journey.');
                            }}
                            className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
                          >
                            Finish &amp; Save Moment
                          </button>
                        </div>
                      </div>
                    )}

                    {activity === 'sound-nature' && (
                      <div className="space-y-3 rounded-2xl border border-white/10 bg-[#080B20]/65 p-4">
                        <p className="text-xs text-slate-300">
                          Bansuri, Calm Pad &amp; Nature Mixer (muted until you adjust a layer):
                        </p>
                        <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                          {(
                            [
                              { id: 'bansuri', label: 'Bansuri Flute Meditation (6:06)' },
                              { id: 'ambientPad', label: 'Cosmic Calm Pad (0:53)' },
                              { id: 'forestBirds', label: 'Forest Birdsong Dawn (2:23)' },
                              { id: 'celestialChoir', label: 'Celestial Choir & Harp (3:46)' },
                              { id: 'deepDrift', label: 'Deep Cosmic Drift (2:24)' },
                              { id: 'stream', label: 'Mountain Stream' },
                              { id: 'rain', label: 'Night Rain' },
                              { id: 'chimes', label: 'Temple Chimes' },
                            ] as const
                          ).map((ch) => {
                            const val = mixerLevels[ch.id];
                            const active = val > 0.02;
                            return (
                              <div
                                key={ch.id}
                                className="rounded-xl border border-white/10 bg-[#050714]/70 px-3 py-2"
                              >
                                <div className="flex items-center justify-between gap-2 text-xs">
                                  <button
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() =>
                                      handleMixerChannel(ch.id, active ? 0 : 0.65)
                                    }
                                    className={`inline-flex items-center gap-1.5 font-semibold transition ${
                                      active ? 'text-[#EFE4C8]' : 'text-slate-300'
                                    }`}
                                  >
                                    {active ? (
                                      <Volume2 className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
                                    ) : (
                                      <VolumeX className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                    )}
                                    {ch.label}
                                  </button>
                                  <span className="font-mono text-[11px] text-slate-400">
                                    {Math.round(val * 100)}%
                                  </span>
                                </div>
                                <input
                                  type="range"
                                  min={0}
                                  max={100}
                                  step={5}
                                  value={Math.round(val * 100)}
                                  onChange={(e) =>
                                    handleMixerChannel(
                                      ch.id,
                                      Number(e.target.value) / 100
                                    )
                                  }
                                  aria-label={`${ch.label} volume`}
                                  className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#D8B978]"
                                />
                              </div>
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const { logged } = recordShantiSession(practiceSeconds);
                            if (!logged) {
                              const left = Math.max(
                                1,
                                MIN_MINDFULNESS_SECONDS - practiceSeconds
                              );
                              setStatusMessage(
                                `Listen mindfully for at least ${MIN_MINDFULNESS_SECONDS}s before logging (${left}s left).`
                              );
                              return;
                            }
                            setPracticeSeconds(0);
                            playCrystalChime(soundEnabled);
                            setStatusMessage('Soundscape pause logged to your journey.');
                          }}
                          className="inline-flex min-h-10 items-center rounded-full border border-[#D8B978]/45 bg-[#D8B978]/12 px-4 py-1.5 text-xs font-semibold text-[#EFE4C8] transition hover:bg-[#D8B978]/22"
                        >
                          Log Mindful Session
                        </button>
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
                        <div className="border-t border-white/10 pt-3">
                          <label
                            htmlFor="shanti-pond-gratitude"
                            className="block text-xs font-medium text-slate-300"
                          >
                            Optional gratitude note (local only, not saved):
                          </label>
                          <textarea
                            id="shanti-pond-gratitude"
                            rows={2}
                            value={reflectionNote}
                            onChange={(e) => setReflectionNote(e.target.value)}
                            placeholder="Something small you feel grateful for right now…"
                            className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#060816] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500"
                          />
                        </div>
                      </div>
                    )}

                    {activity === 'one-minute-pause' && (
                      <div className="space-y-3.5 rounded-2xl border border-purple-400/25 bg-[#080B20]/65 p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <Timer className="h-5 w-5 text-purple-300" aria-hidden="true" />
                            <span className="font-mono text-2xl font-bold text-white">
                              {isUntimed
                                ? formatClock(openPauseSeconds)
                                : formatClock(pauseSecondsLeft)}
                            </span>
                          </div>
                          {isUntimed ? (
                            <span className="rounded-full border border-[#D8B978]/45 bg-[#D8B978]/12 px-2.5 py-0.5 text-[11px] font-medium text-[#EFE4C8]">
                              Untimed Calm Pause
                            </span>
                          ) : (
                            <div className="flex items-center gap-1">
                              {[60, 120, 300].map((secs) => {
                                const active = pausePresetSeconds === secs;
                                return (
                                  <button
                                    key={secs}
                                    type="button"
                                    onClick={() => {
                                      setPauseRunning(false);
                                      setPausePresetSeconds(secs);
                                      setPauseSecondsLeft(secs);
                                    }}
                                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                                      active
                                        ? 'bg-[#D8B978] text-[#090B1A]'
                                        : 'border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                                    }`}
                                  >
                                    {secs / 60}m
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setPauseRunning((r) => !r)}
                            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#F3D792] to-[#C89B48] px-4 py-2 text-xs font-bold text-[#090B1A]"
                          >
                            {pauseRunning
                              ? 'Pause Timer'
                              : isUntimed
                              ? 'Start Open Pause'
                              : `Start ${pausePresetSeconds / 60}-Minute Pause`}
                          </button>
                          <button
                            type="button"
                            onClick={handleCompletePauseEarly}
                            className="inline-flex min-h-10 items-center rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
                          >
                            Finish &amp; Save Moment
                          </button>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                          <span className="text-[11px] font-medium text-slate-400">
                            Pause audio:
                          </span>
                          <button
                            type="button"
                            aria-pressed={mixerLevels.ambientPad > 0.02}
                            onClick={() =>
                              handleMixerChannel(
                                'ambientPad',
                                mixerLevels.ambientPad > 0.02 ? 0 : 0.7
                              )
                            }
                            className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                              mixerLevels.ambientPad > 0.02
                                ? 'border-[#D8B978] bg-[#D8B978]/20 text-[#EFE4C8]'
                                : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                            }`}
                          >
                            <Music2 className="h-3 w-3 text-[#D8B978]" aria-hidden="true" />
                            Calm Pad (0:53)
                          </button>
                          <button
                            type="button"
                            aria-pressed={mixerLevels.bansuri > 0.02}
                            onClick={() =>
                              handleMixerChannel(
                                'bansuri',
                                mixerLevels.bansuri > 0.02 ? 0 : 0.7
                              )
                            }
                            className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                              mixerLevels.bansuri > 0.02
                                ? 'border-[#D8B978] bg-[#D8B978]/20 text-[#EFE4C8]'
                                : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                            }`}
                          >
                            <Music2 className="h-3 w-3 text-[#D8B978]" aria-hidden="true" />
                            Bansuri Flute
                          </button>
                        </div>
                      </div>
                    )}

                    {activity === 'meta-awareness' && (
                      <div className="space-y-3 rounded-2xl border border-[#D8B978]/30 bg-[#080B20]/70 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <Brain className="h-5 w-5 text-[#D8B978]" aria-hidden="true" />
                            <div>
                              <p className="font-mono text-xl font-bold text-white">
                                {isUntimed
                                  ? formatClock(metaElapsedSeconds)
                                  : formatClock(Math.max(0, 1800 - metaElapsedSeconds))}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                Next 5m chime in {formatClock(300 - (metaElapsedSeconds % 300))}
                              </p>
                            </div>
                          </div>
                          <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] text-[#EFE4C8]">
                            {metaRedirects} redirects · {metaCheckIns} check-ins
                          </span>
                        </div>

                        {metaPromptOpen ? (
                          <div className="space-y-2 rounded-xl border border-[#D8B978]/45 bg-[#121536]/85 p-3">
                            <p className="text-xs font-semibold text-[#FFF6DC]">
                              5-Min Check-In: Was your mind wandering?
                            </p>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setMetaCheckIns((c) => c + 1);
                                  setMetaPromptOpen(false);
                                  setStatusMessage('Steady presence noticed—continue reading.');
                                }}
                                className="rounded-full border border-emerald-400/45 bg-emerald-950/50 px-3 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-900/50"
                              >
                                Focused on Text
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setMetaCheckIns((c) => c + 1);
                                  setMetaRedirects((r) => r + 1);
                                  setMetaPromptOpen(false);
                                  setStatusMessage('Mind drift caught cleanly—attention redirected.');
                                }}
                                className="rounded-full border border-[#D8B978]/55 bg-[#D8B978]/20 px-3 py-1 text-[11px] font-semibold text-[#EFE4C8] hover:bg-[#D8B978]/30"
                              >
                                Mind Wandered → Gently Redirected
                              </button>
                            </div>
                          </div>
                        ) : null}

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setMetaRunning((r) => !r)}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#F3D792] to-[#C89B48] px-4 py-1.5 text-xs font-bold text-[#090B1A]"
                          >
                            {metaRunning ? 'Pause Focus Block' : 'Start 30m Drill'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              playCrystalChime(true);
                              setMetaPromptOpen(true);
                            }}
                            className="inline-flex min-h-9 items-center rounded-full border border-[#D8B978]/45 bg-[#D8B978]/10 px-3.5 py-1.5 text-xs font-semibold text-[#EFE4C8] hover:bg-[#D8B978]/20"
                          >
                            5m Check-In Prompt
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const { logged } = recordShantiSession(metaElapsedSeconds);
                              if (!logged) {
                                const left = Math.max(
                                  1,
                                  MIN_MINDFULNESS_SECONDS - metaElapsedSeconds
                                );
                                setStatusMessage(
                                  `Focus for at least ${MIN_MINDFULNESS_SECONDS}s before saving your block (${left}s left).`
                                );
                                return;
                              }
                              setMetaRunning(false);
                              setMetaElapsedSeconds(0);
                              setMetaPromptOpen(false);
                              setPracticeSeconds(0);
                              playCrystalChime(soundEnabled);
                              setStatusMessage('Deep focus block logged to your journey.');
                            }}
                            className="inline-flex min-h-9 items-center rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
                          >
                            Save Block
                          </button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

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
          </motion.div>
        )}
      </AnimatePresence>

      <KrishnaMentorDrawer open={mentorOpen} onClose={() => setMentorOpen(false)} />
    </section>
  );
}
