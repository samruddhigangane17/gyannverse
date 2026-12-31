'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Play,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { DEMO_USER_ID, GUEST_USER_ID } from '@/lib/auth/seekerAccounts';
import { useAppStore } from '@/store/useAppStore';

export interface TourStep {
  id: string;
  route: string;
  badge: string;
  title: string;
  description: string;
}

export const YUKTI_TOUR_STEPS: TourStep[] = [
  {
    id: 'world-map',
    route: '/world',
    badge: 'Five Realms Map',
    title: 'Explore the Panch Tatva Universe',
    description:
      'Hover or click any floating island — Prithvi (Memory), Jal (Emotion), Agni (Logic), Vayu (Focus), and Akash (Creativity) — to zoom in and launch its crystal game or lantern labs.',
  },
  {
    id: 'assessment',
    route: '/assessment',
    badge: 'Baseline Check-In',
    title: '5-Part Starting Snapshot',
    description:
      'Take a quick 2-minute baseline across Memory, Focus, and Logic alongside optional, skippable Emotion and Calmness self-reports (+25 XP).',
  },
  {
    id: 'prithvi-realms',
    route: '/island/prithvi',
    badge: 'Prithvi · 30s Game Guides',
    title: 'Realm Games & Lantern Recall',
    description:
      'Inside each island sanctuary, every activity lists its skill, objective, duration, and a 30-second visual How-to-Play guide—including Memory Garden and Vrindavan Echoes glowing lanterns.',
  },
  {
    id: 'emotion-ocean',
    route: '/emotion-ocean',
    badge: 'Jal · Emotion Ocean',
    title: 'Identify Feelings & Reflect Safely',
    description:
      'Explore mixed everyday emotions, test grounded responses to youth challenges without rigid judgment, and save private reflections.',
  },
  {
    id: 'agni-flexibility',
    route: '/island/agni/rule-switch',
    badge: 'Agni · Flexibility Lab',
    title: 'Rule Switch & Decision Labs',
    description:
      'Adapt when sorting rules shift from Colour to Shape mid-run while measuring pre- vs post-switch reaction time, or compare consequences in Decision Lab.',
  },
  {
    id: 'shanti-sthal',
    route: '/shanti',
    badge: 'Shanti Sthal',
    title: 'Moonlight Lotus Pond & Calmness',
    description:
      'Follow natural no-hold Lotus breathing, layer 8 soothing soundscapes, receive Krishna’s guidance, and track before- vs after-session calmness.',
  },
  {
    id: 'dashboard',
    route: '/dashboard',
    badge: 'Journey Dashboard',
    title: 'Track Real Growth Over Time',
    description:
      'Watch your XP, Levels, Kalpavriksha tree, Realm Restoration meters, and Baseline vs Latest assessment charts update live per signed-in user.',
  },
  {
    id: 'science',
    route: '/science',
    badge: 'Evidence & Boundaries',
    title: 'The Science Behind YUKTI',
    description:
      'Inspect the cognitive principles behind every game, foundational citations, and transparent measurement boundaries—no clinical overclaims.',
  },
];

interface TourContextValue {
  welcomeOpen: boolean;
  tourActive: boolean;
  stepIndex: number;
  readAloud: boolean;
  isDemoMode: boolean;
  openWelcome: () => void;
  closeWelcome: () => void;
  startGuidedTour: (withDemoSample?: boolean) => void;
  stopTour: () => void;
  setStepIndex: (idx: number) => void;
  setReadAloud: (val: boolean) => void;
  enterDemoAndStay: () => void;
  exitDemoMode: () => void;
}

const TourContext = createContext<TourContextValue | null>(null);

export function useYuktiTour() {
  const ctx = useContext(TourContext);
  if (!ctx) {
    throw new Error('useYuktiTour must be used inside YuktiTourProvider');
  }
  return ctx;
}

function speakText(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.96;
    window.speechSynthesis.speak(utter);
  } catch {}
}

function stopSpeech() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {}
}

export function YuktiTourProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const activeUserId = useAppStore((s) => s.activeUserId);
  const enterDemoSandbox = useAppStore((s) => s.enterDemoSandbox);
  const switchSeekerAccount = useAppStore((s) => s.switchSeekerAccount);

  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [readAloud, setReadAloud] = useState(false);
  const [loadSampleOnStart, setLoadSampleOnStart] = useState(true);

  const isDemoMode = activeUserId === DEMO_USER_ID;
  const activeStep = YUKTI_TOUR_STEPS[stepIndex] ?? YUKTI_TOUR_STEPS[0];
  const nextStep = YUKTI_TOUR_STEPS[stepIndex + 1] ?? null;

  const goToStep = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(YUKTI_TOUR_STEPS.length - 1, nextIdx));
      setStepIndex(clamped);
      const target = YUKTI_TOUR_STEPS[clamped];
      if (target && pathname !== target.route) {
        router.push(target.route);
      }
    },
    [pathname, router]
  );

  const startGuidedTour = useCallback(
    (withDemoSample?: boolean) => {
      const useDemo = withDemoSample ?? loadSampleOnStart;
      if (useDemo) {
        enterDemoSandbox();
      }
      setWelcomeOpen(false);
      setTourActive(true);
      setStepIndex(0);
      if (pathname !== YUKTI_TOUR_STEPS[0].route) {
        router.push(YUKTI_TOUR_STEPS[0].route);
      }
    },
    [enterDemoSandbox, loadSampleOnStart, pathname, router]
  );

  const stopTour = useCallback(() => {
    setTourActive(false);
    stopSpeech();
  }, []);

  const enterDemoAndStay = useCallback(() => {
    enterDemoSandbox();
    setWelcomeOpen(false);
    router.push('/dashboard');
  }, [enterDemoSandbox, router]);

  const exitDemoMode = useCallback(() => {
    stopSpeech();
    setTourActive(false);
    switchSeekerAccount(GUEST_USER_ID, '');
  }, [switchSeekerAccount]);

  useEffect(() => {
    if (!tourActive || !readAloud) {
      stopSpeech();
      return;
    }
    speakText(`${activeStep.title}. ${activeStep.description}`);
    return () => stopSpeech();
  }, [tourActive, readAloud, activeStep]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (welcomeOpen) setWelcomeOpen(false);
        else if (tourActive) stopTour();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [welcomeOpen, tourActive, stopTour]);

  return (
    <TourContext.Provider
      value={{
        welcomeOpen,
        tourActive,
        stepIndex,
        readAloud,
        isDemoMode,
        openWelcome: () => setWelcomeOpen(true),
        closeWelcome: () => setWelcomeOpen(false),
        startGuidedTour,
        stopTour,
        setStepIndex: goToStep,
        setReadAloud,
        enterDemoAndStay,
        exitDemoMode,
      }}
    >
      {children}

      {/* Demo Mode Top-Center Ribbon when Sandbox Explorer is active (avoids bottom-left HUDs) */}
      {isDemoMode ? (
        <div
          className={`pointer-events-none fixed left-1/2 z-30 -translate-x-1/2 ${
            pathname === '/' || pathname === '/story'
              ? 'top-3'
              : 'top-16 sm:top-[68px]'
          }`}
        >
          <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-cyan-300/45 bg-[#061224]/92 px-3.5 py-1 text-[11px] whitespace-nowrap text-cyan-100 shadow-lg backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-cyan-300" aria-hidden="true" />
            <span>
              <strong>Demo Mode:</strong> Sample Progress Active
            </span>
            <button
              type="button"
              onClick={exitDemoMode}
              className="rounded-full border border-white/20 px-2.5 py-0.5 text-[10px] font-semibold text-white hover:bg-white/10"
            >
              Exit Demo
            </button>
          </div>
        </div>
      ) : null}

      {/* Welcome Tour Modal (Unnati-inspired, YUKTI themed) */}
      {welcomeOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040614]/78 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="yukti-welcome-tour-title"
        >
          <div className="yukti-hud-frame yukti-glass relative w-full max-w-lg rounded-3xl border border-[#D8B978]/50 bg-[#090C22]/96 p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setWelcomeOpen(false)}
              aria-label="Close Welcome Tour"
              className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8B978]/45 bg-[#D8B978]/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#EFE4C8]">
              <Compass className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
              Interactive Demo · 8 Steps
            </span>

            <h2
              id="yukti-welcome-tour-title"
              className="mt-3 text-2xl font-semibold text-white"
            >
              Welcome to YUKTI!
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
              Take an 8-step guided tour across the Five Realms, Baseline Assessment,
              Emotion Ocean, Cognitive Flexibility Labs, and Dashboard—or test with
              pre-filled Demo Explorer sample progress.
            </p>

            <div className="mt-4 space-y-2 rounded-2xl border border-white/10 bg-[#060818]/80 p-3.5 text-xs text-slate-200">
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={loadSampleOnStart}
                  onChange={(e) => setLoadSampleOnStart(e.target.checked)}
                  className="accent-[#D8B978]"
                />
                <span>
                  Load <strong>Demo Explorer</strong> sample data (keeps your personal
                  account separate)
                </span>
              </label>
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={readAloud}
                  onChange={(e) => setReadAloud(e.target.checked)}
                  className="accent-[#D8B978]"
                />
                <span>Read tour steps aloud automatically</span>
              </label>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => startGuidedTour()}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F3D792] via-[#D8B978] to-[#C29547] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A] shadow-[0_0_24px_rgba(216,185,120,0.3)]"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                Start Guided Tour
              </button>
              <Link
                href="/tour"
                onClick={() => setWelcomeOpen(false)}
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-cyan-300/45 bg-cyan-400/12 px-4 py-2 text-xs font-semibold text-cyan-100 hover:bg-cyan-400/20"
              >
                Open Visual Journey
              </Link>
              <button
                type="button"
                onClick={enterDemoAndStay}
                className="inline-flex min-h-10 items-center justify-center rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
              >
                Preview Demo Dashboard →
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Cross-Route Floating Guided Tour Overlay (never collides with header) */}
      {tourActive ? (
        <aside
          aria-label="YUKTI Guided Tour"
          className="fixed right-4 bottom-4 z-50 w-[calc(100vw-2rem)] max-w-sm rounded-3xl border border-[#D8B978]/55 bg-[#090C22]/96 p-5 shadow-[0_24px_70px_rgba(2,4,16,0.9)] backdrop-blur-xl"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-[#D8B978] px-3 py-0.5 text-[11px] font-bold text-[#090B1A]">
              {stepIndex + 1} / {YUKTI_TOUR_STEPS.length} · {activeStep.badge}
            </span>
            <button
              type="button"
              onClick={stopTour}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-0.5 text-[11px] text-slate-300 hover:bg-white/10 hover:text-white"
            >
              Skip
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>

          <h3 className="mt-3 text-base font-semibold text-white">
            {activeStep.title}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">
            {activeStep.description}
          </p>

          <button
            type="button"
            onClick={() => speakText(`${activeStep.title}. ${activeStep.description}`)}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[#EFE4C8] transition hover:bg-white/10"
          >
            <Volume2 className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
            Listen to This Step
          </button>

          {nextStep ? (
            <div className="mt-3 flex items-center gap-2 rounded-2xl border border-white/10 bg-[#060818]/80 px-3 py-2 text-[11px] text-slate-300">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#D8B978]" aria-hidden="true" />
              <span className="truncate">
                Next: <strong className="text-white">{nextStep.title}</strong>
              </span>
            </div>
          ) : null}

          <div className="mt-4 flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => goToStep(stepIndex - 1)}
              className="inline-flex min-h-9 items-center gap-1 rounded-full border border-white/15 px-3.5 py-1 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back
            </button>

            {stepIndex + 1 < YUKTI_TOUR_STEPS.length ? (
              <button
                type="button"
                onClick={() => goToStep(stepIndex + 1)}
                className="inline-flex min-h-9 items-center gap-1 rounded-full bg-[#D8B978] px-4 py-1 text-xs font-bold text-[#090B1A] hover:bg-[#EFE4C8]"
              >
                Next
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={stopTour}
                className="inline-flex min-h-9 items-center gap-1 rounded-full bg-emerald-400 px-4 py-1 text-xs font-bold text-[#04101D] hover:bg-emerald-300"
              >
                Done ✓
              </button>
            )}
          </div>
        </aside>
      ) : !welcomeOpen && pathname !== '/' ? (
        <button
          type="button"
          onClick={() => setWelcomeOpen(true)}
          aria-label="Open YUKTI Demo Tour Guide"
          className="fixed right-4 bottom-4 z-40 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#D8B978]/50 bg-[#090B1E]/90 px-3.5 py-1.5 text-xs font-semibold text-[#EFE4C8] shadow-lg backdrop-blur-md transition hover:border-[#D8B978] hover:bg-[#191638]"
        >
          <Compass className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
          <span>Demo Guide</span>
        </button>
      ) : null}
    </TourContext.Provider>
  );
}
