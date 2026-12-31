'use client';

import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Gamepad2,
  Play,
  SkipForward,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

export interface GuideStep {
  icon: string;
  heading: string;
  caption: string;
}

export interface GameGuideSpec {
  title: string;
  goal: string;
  controls: string;
  steps: [GuideStep, GuideStep, GuideStep];
}

const GAME_GUIDES: Record<string, GameGuideSpec> = {
  'memory-garden': {
    title: 'Memory Garden',
    goal: 'Recall the glowing sequence in Part 1, then pair all botanical tiles in Part 2.',
    controls: 'Mouse tap or Arrow keys + Enter',
    steps: [
      {
        icon: '🌸 ➔ 🌿 ➔ 🌻',
        heading: '1. Watch the glowing order',
        caption: 'First notice the 3–6 botanical symbols shown one by one.',
      },
      {
        icon: '✨ ➔ 🌱🌱',
        heading: '2. Repeat & flip matching pairs',
        caption: 'Tap the recalled order, then match every hidden garden pair cleanly.',
      },
      {
        icon: '💎 +20 XP',
        heading: '3. Accuracy unlocks the crystal',
        caption: 'Reach 55%+ accuracy with steady memory to awaken Prithvi’s crystal.',
      },
    ],
  },
  'emotion-match': {
    title: 'Emotion Match',
    goal: 'Read everyday student situations and pick the most grounded, empathetic response.',
    controls: 'Tap / click or Tab + Enter',
    steps: [
      {
        icon: '📖',
        heading: '1. Read the everyday moment',
        caption: 'Notice what feelings might show up for you or a friend.',
      },
      {
        icon: '🪷',
        heading: '2. Pick a balanced response',
        caption: 'Choose the reply that pauses calmly before reacting hastily.',
      },
      {
        icon: '💧 +20 XP',
        heading: '3. Read the reflection note',
        caption: 'Earn steady points for thoughtful perspectives and unlock Jal’s crystal.',
      },
    ],
  },
  'logic-forge': {
    title: 'Logic Forge',
    goal: 'Spot number rules, visual patterns, and clean deductions without rushing.',
    controls: 'Tap any option · Untimed Mode supported',
    steps: [
      {
        icon: '🔢 2, 4, 8, ?',
        heading: '1. Check what changes each step',
        caption: 'Look for differences, ratios, or shared clues in order.',
      },
      {
        icon: '🔥',
        heading: '2. Select the matching deduction',
        caption: 'Pick one option to see immediate rule feedback and reasoning.',
      },
      {
        icon: '🔶 +20 XP',
        heading: '3. Complete all puzzles calmly',
        caption: 'Accuracy and average puzzle time guide adaptive difficulty later.',
      },
    ],
  },
  'focus-finder': {
    title: 'Focus Finder',
    goal: 'Select all matching target wind sigils across the grid while avoiding distractors.',
    controls: 'Click / tap or Arrow keys + Enter',
    steps: [
      {
        icon: '✦ Target',
        heading: '1. Check the top-right target sigil',
        caption: 'Lock onto the exact star or prism shape before scanning the grid.',
      },
      {
        icon: '👀',
        heading: '2. Scan row by row steadily',
        caption: 'Avoid guessing — extra misses lower accuracy on busy grids.',
      },
      {
        icon: '🌬️ +20 XP',
        heading: '3. Clear all current waves',
        caption: 'Tracks hit accuracy and average reaction pace in milliseconds.',
      },
    ],
  },
  'cosmic-shapes': {
    title: 'Cosmic Shapes',
    goal: 'Rotate your constellation prism until its golden apex aligns with the target angle.',
    controls: 'Rotate buttons or Left / Right Arrow keys + Enter',
    steps: [
      {
        icon: '🟡 Apex Dot',
        heading: '1. Track the golden apex dot',
        caption: 'Compare where the gold point sits on Target vs Your Constellation.',
      },
      {
        icon: '↺ ↻ Rotate',
        heading: '2. Rotate to match angle',
        caption: 'Use the rotate buttons or Left/Right arrow keys on keyboard.',
      },
      {
        icon: '🌌 +20 XP',
        heading: '3. Press Align Star cleanly',
        caption: 'Exact first-try alignments boost spatial accuracy and awaken Akash’s crystal.',
      },
    ],
  },
  'vrindavan-echoes': {
    title: 'Vrindavan Echoes (Glowing Lanterns)',
    goal: 'Watch the glowing lanterns light up one by one, then echo them back in exact order.',
    controls: 'Click or Tab + Enter on lanterns',
    steps: [
      {
        icon: '🏮 ✨ 🏮',
        heading: '1. Watch & listen to the lanterns',
        caption: 'Wait until the full glowing lantern sequence finishes lighting up.',
      },
      {
        icon: '👆 1 ➔ 2 ➔ 3',
        heading: '2. Tap lanterns in matching order',
        caption: 'Recreate the sequence patiently across 6 rounds.',
      },
      {
        icon: '🌿 +20 XP',
        heading: '3. Level adapts naturally',
        caption: 'Streaks gently grow length while misses ease pace down.',
      },
    ],
  },
  'kurukshetra-path': {
    title: 'Kurukshetra Path',
    goal: 'Observe the glowing chariot path across the tiles and retrace it from memory.',
    controls: 'Tap / click tiles in order',
    steps: [
      {
        icon: '☸️',
        heading: '1. Watch the illuminated stepping stones',
        caption: 'Picture the path shape across the grid before it fades.',
      },
      {
        icon: '🧩',
        heading: '2. Tap the remembered route',
        caption: 'Trace each tile in sequence without skipping.',
      },
      {
        icon: '🌱 +20 XP',
        heading: '3. Practice spatial pattern recall',
        caption: 'Builds visuospatial familiarity over 6 quick turns.',
      },
    ],
  },
  'decision-lab': {
    title: 'Decision Lab',
    goal: 'Weigh immediate relief against long-term consequences across realistic dilemmas.',
    controls: 'Select a choice, inspect trade-offs & optionally note why',
    steps: [
      {
        icon: '⚖️',
        heading: '1. Compare short vs long-term impact',
        caption: 'Each option previews both immediate effort and downstream result.',
      },
      {
        icon: '💭',
        heading: '2. Pick the clearest course of action',
        caption: 'Add a quick 1-line note explaining your reasoning if helpful.',
      },
      {
        icon: '🔥 +20 XP',
        heading: '3. Review all 3 cases cleanly',
        caption: 'Saves decision clarity practice straight to your Agni log.',
      },
    ],
  },
  'rule-switch': {
    title: 'Rule Switch Challenge',
    goal: 'Sort cards by Colour first, then immediately adapt when the rule switches to Shape!',
    controls: 'Click / tap matching Colour or Shape button',
    steps: [
      {
        icon: '🟡 🔵 🟢',
        heading: '1. Block 1 (Trials 1–6): Match COLOUR',
        caption: 'Respond to Amber, Cyan, or Emerald regardless of shape.',
      },
      {
        icon: '🔴 ▲ ◼️',
        heading: '2. Rule Switch (Trials 7–12): Match SHAPE',
        caption: 'Stop following colour! Switch fast to Circle, Triangle, or Square.',
      },
      {
        icon: '⏱️ +20 XP',
        heading: '3. Measure your Rule Switch Delta',
        caption: 'See pre-switch vs post-switch accuracy and response shift (ms).',
      },
    ],
  },
  'monsoon-ferryman': {
    title: 'Monsoon Ferryman (Load Balancing)',
    goal: 'Load real responsibilities onto the ferry without sinking below the trim line.',
    controls: 'Toggle boarding cards -> Steer Ferry Across',
    steps: [
      {
        icon: '📦 Real Duty vs Noise',
        heading: '1. Read weight & urgency tags',
        caption: 'Real deadlines & urgent help matter; pointless arguments are dead weight.',
      },
      {
        icon: '⛵ Trim Gauge',
        heading: '2. Keep total weight ≤ Trim Limit',
        caption: 'Watch the green dashed trim line—overloading turns red and swamps the boat!',
      },
      {
        icon: '🌊 +20 XP',
        heading: '3. Leave excess baggage on shore',
        caption: 'Complete 4 crossings cleanly to build practical prioritization habits.',
      },
    ],
  },
  'creative-thinking-studio': {
    title: 'Creative Thinking Studio',
    goal: 'Propose multiple varied ideas to open-ended prompts without worrying about one right answer.',
    controls: 'Type ideas or tap starter sparks, pick an Angle tag, then submit',
    steps: [
      {
        icon: '💡',
        heading: '1. Read the open-ended prompt',
        caption: 'Imagine playful, practical, calm, or community angles.',
      },
      {
        icon: '🎨 + Idea',
        heading: '2. Add 1–4 distinct ideas',
        caption: 'Mix different angle tags to stretch lateral thinking.',
      },
      {
        icon: '✨ +20 XP',
        heading: '3. View idea fluency & variety',
        caption: 'Celebrates creative range without pretending to measure IQ.',
      },
    ],
  },
  'mental-rehearsal': {
    title: 'Mental Rehearsal',
    goal: 'Visualize walking through an upcoming challenge steadily step by step.',
    controls: 'Rate steadiness, step through 4 visualization prompts & save',
    steps: [
      {
        icon: '🧘',
        heading: '1. Name your upcoming moment',
        caption: 'Rate current steadiness (1–5) before visualizing.',
      },
      {
        icon: '🎬',
        heading: '2. Walk through each calm step',
        caption: 'Picture your opening line and pausing smoothly if interrupted.',
      },
      {
        icon: '💜 +20 XP',
        heading: '3. Record steadiness afterward',
        caption: 'Compare before vs after readiness calmly.',
      },
    ],
  },
  'flutes-stillness': {
    title: 'Flute’s Stillness (Lantern Breath)',
    goal: 'Breathe gently with the glowing lantern and tap when it expands to peak fullness.',
    controls: 'Tap / click at peak lantern glow',
    steps: [
      {
        icon: '🏮',
        heading: '1. Watch the breathing lantern grow',
        caption: 'Follow the steady rhythmic expansion calmly.',
      },
      {
        icon: '👆 Peak Glow',
        heading: '2. Tap right at fullest glow',
        caption: 'Trains unhurried visual timing and sustained attention.',
      },
      {
        icon: '🌬️ +20 XP',
        heading: '3. Finish 6 calm rounds',
        caption: 'Logs focus endurance straight to your Dashboard.',
      },
    ],
  },
  'chariots-reins': {
    title: 'The Chariot’s Reins',
    goal: 'Spot the calm lotus amidst drifting distractions without impulse clicks.',
    controls: 'Click / tap the true lotus only',
    steps: [
      {
        icon: '🪷',
        heading: '1. Focus on the lotus target',
        caption: 'Ignore flashing visual decoys around it.',
      },
      {
        icon: '✋ Hold Back',
        heading: '2. Resist false impulses',
        caption: 'Wait patiently until your eyes confirm the match.',
      },
      {
        icon: '🌬️ +20 XP',
        heading: '3. Strengthen distraction control',
        caption: 'Records accuracy across 6 progressive levels.',
      },
    ],
  },
};

function getGuideSpec(gameId: string, fallbackTitle?: string): GameGuideSpec {
  if (gameId in GAME_GUIDES) {
    return GAME_GUIDES[gameId];
  }
  return {
    title: fallbackTitle || 'Island Practice Challenge',
    goal: 'Observe each prompt calmly, apply what fits best, and complete the round at your own pace.',
    controls: 'Mouse / touch or Tab + Enter',
    steps: [
      {
        icon: '👀',
        heading: '1. Observe the prompt clearly',
        caption: 'Take a second to read the pattern, clue, or scenario carefully.',
      },
      {
        icon: '✨',
        heading: '2. Choose or respond mindfully',
        caption: 'Pick the balanced option or follow the glowing guide.',
      },
      {
        icon: '🏆 +20 XP',
        heading: '3. Track steady progress',
        caption: 'Every completed session updates your realm restoration and Dashboard.',
      },
    ],
  };
}

export function PreGameQuickGuide({
  gameId,
  title,
  onStart,
  startLabel = 'Got It — Start Now',
  compact = false,
}: {
  gameId: string;
  title?: string;
  onStart?: () => void;
  startLabel?: string;
  compact?: boolean;
}) {
  const reducedMotion = useAppStore((s) => s.settings.reducedMotion);
  const spec = getGuideSpec(gameId, title);

  const [secondsLeft, setSecondsLeft] = useState(30);
  const [stepIdx, setStepIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reducedMotion || paused) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setStepIdx(0);
          return 30;
        }
        const next = prev - 1;
        // Advance through 3 visual guide cards across the 30-second loop (10s each)
        const elapsed = 30 - next;
        setStepIdx(Math.min(2, Math.floor(elapsed / 10)));
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [reducedMotion, paused]);

  function handleSpeakGuide() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const text = `${spec.title}. ${spec.goal} Step 1: ${spec.steps[0].heading}. ${spec.steps[0].caption} Step 2: ${spec.steps[1].heading}. ${spec.steps[1].caption} Step 3: ${spec.steps[2].heading}. ${spec.steps[2].caption}`;
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.96;
      window.speechSynthesis.speak(utter);
    } catch {}
  }

  return (
    <section
      aria-label={`30-second how to play guide for ${spec.title}`}
      className={`rounded-2xl border border-[#D8B978]/35 bg-[#070A1C]/90 ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      } space-y-4`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8B978]/45 bg-[#D8B978]/15 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#EFE4C8]">
            <Clock className="h-3 w-3 text-[#D8B978]" aria-hidden="true" />
            30-Second How to Play
          </span>
          {!reducedMotion ? (
            <span className="font-mono text-[11px] text-slate-400">
              {secondsLeft}s preview
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSpeakGuide}
            className="inline-flex min-h-8 items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-slate-200 hover:bg-white/10"
          >
            <Volume2 className="h-3 w-3 text-[#D8B978]" aria-hidden="true" />
            Listen
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex min-h-8 items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[11px] text-slate-300 hover:bg-white/10"
          >
            {paused ? <Play className="h-3 w-3" aria-hidden="true" /> : null}
            {paused ? 'Resume' : 'Pause'}
          </button>
        </div>
      </div>

      <div>
        <p className="text-xs leading-relaxed text-slate-200">
          <strong className="text-[#EFE4C8]">Goal:</strong> {spec.goal}
        </p>
        <p className="mt-0.5 text-[11px] text-slate-400">
          <strong className="text-slate-300">Controls:</strong> {spec.controls}
        </p>
      </div>

      {/* 3 Visual Steps Strip */}
      <div className="grid gap-2.5 sm:grid-cols-3">
        {spec.steps.map((st, idx) => {
          const active = idx === stepIdx;
          return (
            <button
              key={st.heading}
              type="button"
              onClick={() => {
                setPaused(true);
                setStepIdx(idx);
              }}
              className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                active
                  ? 'border-[#D8B978] bg-[#D8B978]/15 shadow-[0_0_18px_rgba(216,185,120,0.2)]'
                  : 'border-white/10 bg-[#0B0F26]/70 hover:border-white/25'
              }`}
            >
              <span className="text-lg leading-none" aria-hidden="true">
                {st.icon}
              </span>
              <p className="mt-2 text-xs font-semibold text-white">
                {st.heading}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                {st.caption}
              </p>
            </button>
          );
        })}
      </div>

      {/* Progress & Instant Start CTA */}
      <div className="space-y-2.5">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#D8B978] transition-all duration-500"
            style={{ width: `${((stepIdx + 1) / 3) * 100}%` }}
          />
        </div>

        {onStart ? (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-200/90">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
              No need to wait — jump in whenever you are ready!
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onStart}
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#D8B978] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A] shadow-[0_0_20px_rgba(216,185,120,0.3)] hover:bg-[#EFE4C8]"
              >
                <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                {startLabel}
              </button>
              <button
                type="button"
                onClick={onStart}
                aria-label="Skip 30-second guide"
                className="inline-flex min-h-10 items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10"
              >
                <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                Skip
              </button>
            </div>
          </div>
        ) : (
          <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <Sparkles className="h-3 w-3 text-[#D8B978]" aria-hidden="true" />
            Click any step card to inspect it, or press Start below when ready.
          </p>
        )}
      </div>
    </section>
  );
}
