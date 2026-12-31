'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Droplets,
  HeartHandshake,
  Lock,
  MessageSquareHeart,
  Sparkles,
} from 'lucide-react';
import { FlowLink } from '@/components/layout/FlowLink';
import { playCrystalChime, playRippleSound } from '@/lib/audio/soundEffects';
import { useAppStore } from '@/store/useAppStore';

type EmotionOceanTab = 'identify' | 'respond' | 'reflect';

interface IdentificationPrompt {
  id: string;
  situation: string;
  emotions: string[];
  validEmotions: string[];
  insight: string;
}

const IDENTIFICATION_PROMPTS: IdentificationPrompt[] = [
  {
    id: 'results-evening',
    situation:
      'Your exam grades are being released in ten minutes while your group chat keeps buzzing with guesses.',
    emotions: ['Anticipation', 'Nervousness', 'Alertness', 'Calm', 'Irritation'],
    validEmotions: ['Anticipation', 'Nervousness', 'Alertness', 'Irritation'],
    insight:
      'Mixed feelings can coexist naturally: caring about an outcome often brings both anticipation and jittery nerves at the same time.',
  },
  {
    id: 'unanswered-help',
    situation:
      'You stayed late to help a classmate with slides, and the next morning they barely glance up to say thanks.',
    emotions: ['Disappointment', 'Hurt', 'Tiredness', 'Pride', 'Surprise'],
    validEmotions: ['Disappointment', 'Hurt', 'Tiredness', 'Surprise'],
    insight:
      'Naming disappointment separately from anger keeps the mind clearer—it reveals a wish to feel appreciated rather than assuming malice.',
  },
  {
    id: 'quiet-evening-rain',
    situation:
      'A packed week ends, heavy monsoon rain begins outside, and there is finally nothing due tonight.',
    emotions: ['Relief', 'Serenity', 'Exhaustion', 'Nostalgia', 'Restlessness'],
    validEmotions: ['Relief', 'Serenity', 'Exhaustion', 'Nostalgia'],
    insight:
      'Sometimes physical tiredness surfaces right when busy momentum stops. Noticing relief alongside fatigue helps you rest instead of pushing harder.',
  },
];

interface ResponseScenario {
  id: string;
  topic: string;
  prompt: string;
  options: {
    id: string;
    label: string;
    reflection: string;
  }[];
}

const YOUTH_RESPONSE_SCENARIOS: ResponseScenario[] = [
  {
    id: 'academic-pressure',
    topic: 'Academic pressure',
    prompt:
      'Three assignment deadlines fall in the same week and your mind keeps looping over everything not started yet.',
    options: [
      {
        id: 'chunk-step',
        label: 'Pause, pick the smallest 15-minute sub-task, and tell a teammate honestly what fits today.',
        reflection:
          'Breaking frozen overwhelm into one small physical start lowers friction and restores momentum without pretending the workload disappeared.',
      },
      {
        id: 'all-nighter',
        label: 'Force yourself to cram everything at once without taking a break.',
        reflection:
          'High urgency can feel productive briefly, yet skipped rest often increases careless mistakes. Watch how sustainable your energy feels tomorrow.',
      },
      {
        id: 'ask-clarity',
        label: 'Message your instructor or study partner early to clarify expectations before rushing.',
        reflection:
          'Seeking clarity early prevents wasted effort on the wrong details and eases silent pressure.',
      },
    ],
  },
  {
    id: 'friend-disagreement',
    topic: 'Disagreement with friends',
    prompt:
      'A close friend snaps at you in front of others over a misunderstanding about weekend plans.',
    options: [
      {
        id: 'private-chat',
        label: 'Wait until tempers cool, then speak one-on-one using "I felt caught off guard" instead of accusing.',
        reflection:
          'Choosing a private moment protects both dignity and honesty, making it easier to hear what actually stressed your friend.',
      },
      {
        id: 'snap-back',
        label: 'Defend yourself immediately in the group so nobody thinks you were wrong.',
        reflection:
          'Quick public defense can protect pride in the moment, though it often escalates heat over the real issue.',
      },
      {
        id: 'cool-pause',
        label: 'Take two slow breaths, say "Let us sort this calmly after class," and step back.',
        reflection:
          'Setting a brief pause buys time for nervous tension to drop before deciding what needs to be said.',
      },
    ],
  },
  {
    id: 'negative-feedback',
    topic: 'Receiving negative feedback',
    prompt:
      'You worked hard on a project draft, and a mentor marks several parts that still miss the mark.',
    options: [
      {
        id: 'separate-worth',
        label: 'Give yourself five minutes to feel the sting, then circle two concrete fixes to try first.',
        reflection:
          'Separating "this draft needs work" from "I am bad at this" lets you use useful notes without shutting down.',
      },
      {
        id: 'hide-draft',
        label: 'Put the feedback away for days because reading it feels discouraging.',
        reflection:
          'Stepping away briefly is totally human when sore—setting a gentle time to revisit just one note keeps avoidance from growing.',
      },
      {
        id: 'ask-example',
        label: 'Ask for one specific example of what "stronger structure" looks like.',
        reflection:
          'Specific examples turn vague criticism into practical steps you can act on calmly.',
      },
    ],
  },
  {
    id: 'difficult-challenge',
    topic: 'Facing a difficult challenge',
    prompt:
      'You are stepping up to speak or present in a room where everyone seems more experienced than you.',
    options: [
      {
        id: 'anchor-focus',
        label: 'Anchor attention on sharing one helpful point clearly rather than performing flawlessly.',
        reflection:
          'Shifting attention from self-judgment toward service or clarity steady-lines nerves while keeping your voice grounded.',
      },
      {
        id: 'quiet-prep',
        label: 'Do a 30-second exhale cadence and review your opening sentence quietly beforehand.',
        reflection:
          'Knowing your very first sentence removes opening hesitation and lets rhythm settle naturally.',
      },
    ],
  },
  {
    id: 'feeling-overwhelmed',
    topic: 'Feeling overwhelmed',
    prompt:
      'Notifications, chores, expectations, and comparison noise all hit at once on a tiring evening.',
    options: [
      {
        id: 'mute-reset',
        label: 'Silence non-urgent alerts for 20 minutes, drink water, and choose only tomorrow’s top 2 priorities.',
        reflection:
          'Reducing sensory input first lets prefrontal clarity return before trying to organize every obligation.',
      },
      {
        id: 'share-load',
        label: 'Let one trusted person know your plate is full tonight instead of masking it.',
        reflection:
          'Letting someone in eases isolation—not every weight has to be carried quietly alone.',
      },
    ],
  },
];

const REFLECTION_STATES = [
  'Calm',
  'Hopeful',
  'Overwhelmed',
  'Frustrated',
  'Anxious',
  'Tired',
  'Mixed / Unsure',
] as const;

const AFTER_STATES = [
  'Lighter & Clearer',
  'Slightly Calmer',
  'About the Same (Still Processing)',
  'Ready for a Next Step',
] as const;

export function EmotionOceanHub() {
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const emotionalCheckins = useAppStore((s) => s.emotionalCheckins);
  const recordEmotionalReflection = useAppStore(
    (s) => s.recordEmotionalReflection
  );

  const [tab, setTab] = useState<EmotionOceanTab>('identify');

  // Tab A state
  const [promptIdx, setPromptIdx] = useState(0);
  const [pickedEmotions, setPickedEmotions] = useState<string[]>([]);
  const [revealedIdentify, setRevealedIdentify] = useState(false);

  // Tab B state
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [chosenOptionId, setChosenOptionId] = useState<string | null>(null);

  // Tab C state
  const [currentEmotion, setCurrentEmotion] = useState<string>('Calm');
  const [intensity, setIntensity] = useState<number>(3);
  const [triggerNote, setTriggerNote] = useState('');
  const [chosenResponse, setChosenResponse] = useState(
    'Pause, take a slow breath, and pick one gentle step'
  );
  const [afterEmotion, setAfterEmotion] = useState<string>('Lighter & Clearer');
  const [reflectionSavedMsg, setReflectionSavedMsg] = useState('');

  const activeIdentify = IDENTIFICATION_PROMPTS[promptIdx];
  const activeScenario = YOUTH_RESPONSE_SCENARIOS[scenarioIdx];
  const activeOption = activeScenario.options.find(
    (o) => o.id === chosenOptionId
  );

  function toggleEmotionTag(emo: string) {
    if (revealedIdentify) return;
    playRippleSound(soundEnabled);
    setPickedEmotions((prev) =>
      prev.includes(emo) ? prev.filter((item) => item !== emo) : [...prev, emo]
    );
  }

  function handleSaveReflection(e: React.FormEvent) {
    e.preventDefault();
    const { xpEarned } = recordEmotionalReflection({
      currentEmotion,
      intensity,
      triggerNote: triggerNote.trim() || undefined,
      chosenResponse: chosenResponse.trim() || 'Quiet pause',
      afterEmotion,
    });
    playCrystalChime(soundEnabled);
    setTriggerNote('');
    setReflectionSavedMsg(
      `Reflection saved privately on your device (+${xpEarned} XP · Jal restoration updated).`
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300">
            <Droplets className="h-4 w-4" aria-hidden="true" />
            Jal Realm · Emotional Awareness Experience
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-white sm:text-4xl">
            Emotion Ocean
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-300">
            Notice layered feelings, explore constructive ways to respond under
            everyday pressure, and log private self-reflections.
          </p>
        </div>

        <FlowLink
          href="/island/jal"
          flowLabel="Returning to Jal"
          accentHex="#38BDF8"
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/15 bg-[#090B1A]/75 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
        >
          <Compass className="h-4 w-4 text-cyan-300" aria-hidden="true" />
          Back to Jal Sanctuary
        </FlowLink>
      </header>

      {/* Non-clinical & privacy assurance */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-400/25 bg-[#07182B]/80 px-4 py-3 text-xs text-slate-200">
        <span className="flex items-center gap-2">
          <Lock className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
          Self-reflection for personal awareness only — not therapy or clinical
          mental-health assessment. Trigger notes stay optional.
        </span>
        <span className="text-cyan-200 font-semibold">
          Reflections logged: {emotionalCheckins.length}
        </span>
      </div>

      {/* 3 Activity Tabs */}
      <div
        className="grid gap-2 rounded-2xl border border-white/15 bg-[#080B20]/85 p-1.5 sm:grid-cols-3"
        role="tablist"
        aria-label="Emotion Ocean activities"
      >
        {(
          [
            { id: 'identify', label: 'A · Emotion Identification' },
            { id: 'respond', label: 'B · Response Selection' },
            { id: 'reflect', label: 'C · Emotional Reflection' },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`min-h-11 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                active
                  ? 'bg-gradient-to-r from-[#38BDF8] to-[#0284C7] text-[#04101D] shadow-lg'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <section className="yukti-hud-frame yukti-glass rounded-3xl p-6 sm:p-8">
        <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
        <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
        <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
        <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />

        {tab === 'identify' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <span className="font-semibold uppercase tracking-widest text-cyan-300">
                Situation {promptIdx + 1} of {IDENTIFICATION_PROMPTS.length}
              </span>
              <span>Select all feelings that fit (multiple valid interpretations)</span>
            </div>

            <p className="rounded-2xl border border-cyan-300/20 bg-[#081529]/80 p-5 text-base leading-relaxed text-white">
              {activeIdentify.situation}
            </p>

            <div className="flex flex-wrap gap-2.5">
              {activeIdentify.emotions.map((emo) => {
                const selected = pickedEmotions.includes(emo);
                const valid = activeIdentify.validEmotions.includes(emo);
                return (
                  <button
                    key={emo}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleEmotionTag(emo)}
                    className={`min-h-10 rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                      revealedIdentify
                        ? valid
                          ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                          : selected
                          ? 'border-amber-300/60 bg-amber-500/15 text-amber-100'
                          : 'border-white/10 bg-white/5 text-slate-400'
                        : selected
                        ? 'border-cyan-300 bg-cyan-400/20 text-cyan-100'
                        : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    {emo}
                  </button>
                );
              })}
            </div>

            {revealedIdentify ? (
              <div className="space-y-3 rounded-2xl border border-emerald-400/30 bg-emerald-950/25 p-4 text-sm text-slate-200">
                <p className="font-semibold text-emerald-200">
                  Commonly felt here: {activeIdentify.validEmotions.join(', ')}
                </p>
                <p>{activeIdentify.insight}</p>
                <button
                  type="button"
                  onClick={() => {
                    setPromptIdx((i) => (i + 1) % IDENTIFICATION_PROMPTS.length);
                    setPickedEmotions([]);
                    setRevealedIdentify(false);
                  }}
                  className="inline-flex min-h-10 items-center rounded-full bg-[#D8B978] px-5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#090B1A]"
                >
                  Next Situation →
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={pickedEmotions.length === 0}
                onClick={() => setRevealedIdentify(true)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cyan-400 px-6 py-2 text-xs font-bold uppercase tracking-wider text-[#04101D] disabled:opacity-40"
              >
                Explore Layered Meanings
              </button>
            )}
          </div>
        )}

        {tab === 'respond' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <span className="rounded-full border border-cyan-300/35 bg-cyan-400/10 px-3 py-1 font-semibold text-cyan-200">
                {activeScenario.topic}
              </span>
              <span>
                Scenario {scenarioIdx + 1} of {YOUTH_RESPONSE_SCENARIOS.length}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {YOUTH_RESPONSE_SCENARIOS.map((sc, idx) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    setScenarioIdx(idx);
                    setChosenOptionId(null);
                  }}
                  className={`rounded-full border px-3 py-1 text-xs transition ${
                    scenarioIdx === idx
                      ? 'border-[#D8B978] bg-[#D8B978]/20 text-[#EFE4C8]'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {sc.topic}
                </button>
              ))}
            </div>

            <p className="rounded-2xl border border-white/10 bg-[#081529]/80 p-5 text-base leading-relaxed text-white">
              {activeScenario.prompt}
            </p>

            <div className="space-y-2.5">
              {activeScenario.options.map((opt) => {
                const selected = chosenOptionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      playRippleSound(soundEnabled);
                      setChosenOptionId(opt.id);
                    }}
                    className={`w-full rounded-2xl border p-4 text-left text-sm transition ${
                      selected
                        ? 'border-cyan-300 bg-cyan-400/15 text-white'
                        : 'border-white/10 bg-[#090E22]/75 text-slate-200 hover:border-white/25'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {activeOption ? (
              <div className="space-y-3 rounded-2xl border border-cyan-300/30 bg-[#081A2E]/85 p-4 text-sm text-slate-200">
                <p className="flex items-center gap-2 font-semibold text-cyan-200">
                  <MessageSquareHeart className="h-4 w-4" aria-hidden="true" />
                  Constructive Reflection
                </p>
                <p>{activeOption.reflection}</p>
                <p className="text-xs text-slate-400">
                  Notice there is no single universally &ldquo;correct&rdquo; answer—real life
                  balances timing, energy, and safety.
                </p>
              </div>
            ) : null}
          </div>
        )}

        {tab === 'reflect' && (
          <form onSubmit={handleSaveReflection} className="space-y-5">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-semibold text-white">
                <HeartHandshake className="h-5 w-5 text-cyan-300" aria-hidden="true" />
                Emotional Reflection Check-In
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                Record how you feel before and after pausing. Everything stays private
                to your sanctuary profile.
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Current Emotional State
              </label>
              <div className="flex flex-wrap gap-2">
                {REFLECTION_STATES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    aria-pressed={currentEmotion === st}
                    onClick={() => setCurrentEmotion(st)}
                    className={`min-h-9 rounded-full border px-3.5 py-1 text-xs font-semibold transition ${
                      currentEmotion === st
                        ? 'border-cyan-300 bg-cyan-400/20 text-cyan-100'
                        : 'border-white/15 bg-white/5 text-slate-300'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 rounded-2xl border border-white/10 bg-[#080B20]/70 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">
                  Emotional Intensity (1 = gentle ripple, 5 = strong wave)
                </span>
                <span className="font-mono font-bold text-cyan-200">
                  {intensity} / 5
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                aria-label="Emotional intensity scale from 1 to 5"
                className="w-full cursor-pointer accent-cyan-400"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="emo-trigger"
                  className="block text-xs font-semibold text-slate-200"
                >
                  What sparked this feeling? (Optional — leave blank if private)
                </label>
                <textarea
                  id="emo-trigger"
                  rows={2}
                  value={triggerNote}
                  onChange={(e) => setTriggerNote(e.target.value)}
                  placeholder="Optional personal note…"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#080B20]/90 p-3 text-xs text-white placeholder:text-slate-500"
                />
              </div>

              <div>
                <label
                  htmlFor="emo-response"
                  className="block text-xs font-semibold text-slate-200"
                >
                  Constructive Response Chosen
                </label>
                <textarea
                  id="emo-response"
                  rows={2}
                  value={chosenResponse}
                  onChange={(e) => setChosenResponse(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#080B20]/90 p-3 text-xs text-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                How do you feel after reflecting?
              </label>
              <div className="flex flex-wrap gap-2">
                {AFTER_STATES.map((after) => (
                  <button
                    key={after}
                    type="button"
                    aria-pressed={afterEmotion === after}
                    onClick={() => setAfterEmotion(after)}
                    className={`min-h-9 rounded-full border px-3.5 py-1 text-xs font-semibold transition ${
                      afterEmotion === after
                        ? 'border-emerald-300 bg-emerald-400/20 text-emerald-100'
                        : 'border-white/15 bg-white/5 text-slate-300'
                    }`}
                  >
                    {after}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#38BDF8] to-[#0284C7] px-6 py-2 text-xs font-bold uppercase tracking-wider text-[#04101D]"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Save Reflection (+20 XP)
              </button>
              {reflectionSavedMsg ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  {reflectionSavedMsg}
                </span>
              ) : null}
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
