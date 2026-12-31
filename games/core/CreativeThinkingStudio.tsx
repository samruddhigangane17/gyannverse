'use client';

import { useState } from 'react';
import Link from 'next/link';
import { HelpCircle, Lightbulb, Plus, RotateCcw, Sparkles } from 'lucide-react';
import { PreGameQuickGuide } from '@/components/games/PreGameQuickGuide';
import { playCrystalChime, playTone } from '@/lib/audio/soundEffects';
import { useAppStore } from '@/store/useAppStore';

type AngleTag = 'Practical' | 'Playful' | 'Community' | 'Calm';

interface StudioPrompt {
  id: string;
  title: string;
  prompt: string;
  starterIdeas: { text: string; angle: AngleTag }[];
}

const PROMPTS: StudioPrompt[] = [
  {
    id: 'monsoon-umbrella',
    title: 'Prompt 1 · Unusual Uses',
    prompt:
      'Think of up to 3 unexpected, gentle, or creative uses for an upturned umbrella indoors during a power cut.',
    starterIdeas: [
      { text: 'Shadow-puppet dome illuminated by one lantern', angle: 'Playful' },
      { text: 'Safe cradle to gather scattered cables in one place', angle: 'Practical' },
      { text: 'Acoustic canopy for quiet group storytelling', angle: 'Community' },
    ],
  },
  {
    id: 'quiet-corner',
    title: 'Prompt 2 · Environment Design',
    prompt:
      'Suppose a noisy school corridor has one 4-foot corner spare. Propose ideas to turn it into a calm breather spot using everyday materials.',
    starterIdeas: [
      { text: 'Chalkboard prompt asking "What helped you today?"', angle: 'Community' },
      { text: 'Window mirror reflecting sky light onto potted mint', angle: 'Calm' },
      { text: 'Fold-out puzzle card pocket for waiting classmates', angle: 'Playful' },
    ],
  },
];

const ANGLES: AngleTag[] = ['Practical', 'Playful', 'Community', 'Calm'];

export default function CreativeThinkingStudio() {
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const difficulty = useAppStore((s) => s.settings.difficulty);
  const recordPracticeCompletion = useAppStore((s) => s.recordPracticeCompletion);

  const [promptIdx, setPromptIdx] = useState(0);
  const [draft, setDraft] = useState('');
  const [angle, setAngle] = useState<AngleTag>('Playful');
  const [ideas, setIdeas] = useState<{ promptId: string; text: string; angle: AngleTag }[]>([]);
  const [startedAt] = useState(() => Date.now());
  const [finished, setFinished] = useState(false);
  const [showGuide, setShowGuide] = useState(true);

  const activePrompt = PROMPTS[promptIdx];
  const promptIdeas = ideas.filter((i) => i.promptId === activePrompt.id);

  function addIdea(text: string, pickedAngle: AngleTag) {
    const clean = text.trim();
    if (!clean) return;
    if (promptIdeas.some((i) => i.text.toLowerCase() === clean.toLowerCase())) return;
    playTone(587.33, 0.16, 0.04, 'triangle', soundEnabled);
    setIdeas((prev) => [...prev, { promptId: activePrompt.id, text: clean, angle: pickedAngle }]);
    setDraft('');
  }

  function advancePrompt() {
    if (promptIdx + 1 < PROMPTS.length) {
      setPromptIdx((i) => i + 1);
      setDraft('');
    } else {
      const distinctAngles = new Set(ideas.map((i) => i.angle)).size;
      const fluencyPct = Math.min(100, Math.round((ideas.length / 4) * 70 + distinctAngles * 10));
      recordPracticeCompletion(
        'creative-thinking-studio',
        'akash',
        'Creative Thinking Studio',
        {
          score: ideas.length * 20,
          accuracy: fluencyPct,
          durationSeconds: Math.max(15, Math.round((Date.now() - startedAt) / 1000)),
          attempts: ideas.length,
          completionStatus: 'completed',
        },
        difficulty
      );
      playCrystalChime(soundEnabled);
      setFinished(true);
    }
  }

  const totalAnglesUsed = new Set(ideas.map((i) => i.angle)).size;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <section className="rounded-3xl border border-purple-400/30 bg-[#130D28]/90 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-purple-300">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Akash Realm · Creative Thinking Studio
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-white sm:text-3xl">
              Divergent Idea Sanctuary
            </h1>
          </div>
          {!finished ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowGuide((v) => !v)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#D8B978]/40 bg-[#D8B978]/10 px-3 py-1 text-xs font-medium text-[#EFE4C8] hover:bg-[#D8B978]/20"
              >
                <HelpCircle className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
                {showGuide ? 'Hide Guide' : '30s Guide'}
              </button>
              <span className="rounded-full border border-purple-300/35 bg-purple-400/15 px-3 py-1 text-xs font-semibold text-purple-100">
                Prompt {promptIdx + 1} / {PROMPTS.length}
              </span>
            </div>
          ) : null}
        </div>

        {showGuide && !finished ? (
          <div className="mt-6">
            <PreGameQuickGuide
              gameId="creative-thinking-studio"
              title="Creative Thinking Studio"
              startLabel="Enter Studio"
              onStart={() => setShowGuide(false)}
            />
          </div>
        ) : finished ? (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl border border-purple-300/35 bg-purple-500/15 p-5">
              <h2 className="text-xl font-semibold text-white">
                Studio Session Logged (+20 XP)
              </h2>
              <p className="mt-1 text-sm text-slate-200">
                You explored <strong>{ideas.length}</strong> distinct solution{ideas.length === 1 ? '' : 's'} across{' '}
                <strong>{totalAnglesUsed}</strong> different creative angles (Practical, Playful, Community, Calm).
              </p>
              <p className="mt-2 text-xs text-slate-300">
                Note: YUKTI observes idea fluency and variety for playful practice—not as a scientific test of intelligence.
              </p>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {ideas.map((item, idx) => (
                <div
                  key={`${item.promptId}-${idx}`}
                  className="rounded-xl border border-white/10 bg-[#0A0818]/80 px-4 py-3 text-xs"
                >
                  <span className="rounded-full border border-purple-300/35 bg-purple-400/15 px-2 py-0.5 text-[10px] font-semibold text-purple-200">
                    {item.angle}
                  </span>
                  <p className="mt-1.5 text-slate-100">{item.text}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setPromptIdx(0);
                  setIdeas([]);
                  setFinished(false);
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D8B978] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Fresh Studio Run
              </button>
              <Link
                href="/island/akash"
                className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-5 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                Back to Akash
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            <div className="rounded-2xl border border-purple-300/20 bg-[#0A071A]/85 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-purple-300">
                {activePrompt.title}
              </p>
              <p className="mt-1.5 text-base leading-relaxed text-white">
                {activePrompt.prompt}
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                addIdea(draft, angle);
              }}
              className="space-y-3 rounded-2xl border border-white/10 bg-[#0A071A]/65 p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-300">Creative Angle:</span>
                {ANGLES.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={angle === tag}
                    onClick={() => setAngle(tag)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                      angle === tag
                        ? 'border-purple-300 bg-purple-400/25 text-purple-100'
                        : 'border-white/15 bg-white/5 text-slate-300'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write your own open-ended solution…"
                  className="flex-1 rounded-xl border border-white/15 bg-[#060512] px-4 py-2.5 text-sm text-white placeholder:text-slate-500"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-purple-400 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A] disabled:opacity-45"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add Idea
                </button>
              </div>
            </form>

            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                <Lightbulb className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
                Need a spark? Tap or adapt an angle below:
              </p>
              <div className="flex flex-wrap gap-2">
                {activePrompt.starterIdeas.map((starter) => (
                  <button
                    key={starter.text}
                    type="button"
                    onClick={() => addIdea(starter.text, starter.angle)}
                    className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-left text-xs text-slate-200 hover:border-purple-300/50 hover:bg-purple-400/10"
                  >
                    + [{starter.angle}] {starter.text}
                  </button>
                ))}
              </div>
            </div>

            {promptIdeas.length > 0 ? (
              <div className="space-y-2 rounded-2xl border border-purple-300/25 bg-purple-950/20 p-4">
                <p className="text-xs font-semibold text-purple-200">
                  Submitted Ideas ({promptIdeas.length}):
                </p>
                <ul className="space-y-1.5 text-xs text-slate-100">
                  {promptIdeas.map((item, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="rounded-full bg-purple-400/20 px-2 py-0.5 text-[10px] text-purple-200">
                        {item.angle}
                      </span>
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <button
              type="button"
              disabled={promptIdeas.length === 0}
              onClick={advancePrompt}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#D8B978] to-[#B6893B] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#090B1A] disabled:opacity-40"
            >
              {promptIdx + 1 < PROMPTS.length ? 'Next Prompt →' : 'Complete Studio (+20 XP)'}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
