'use client';

import Image from 'next/image';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  Compass,
  Eye,
  Flower2,
  Gamepad2,
  Layers,
  Moon,
  Smartphone,
  Sparkles,
  Timer,
} from 'lucide-react';
import { FlowLink } from '@/components/layout/FlowLink';
import {
  FOUNDATIONAL_DRIVERS,
  IMMEDIATE_ANCHORS,
  NEURAL_EXERCISES,
  type BiologicalDriver,
} from '@/lib/data/focusGuide';

const VISUALIZATION_INTENTIONS = [
  {
    id: 'deep-study',
    label: 'Deep Study Block',
    steps: [
      'Picture your clear desk or quiet reading space, with your phone resting in another room.',
      'See yourself opening your book or notes and reading the first paragraph slowly without skimming.',
      'Imagine catching one wandering thought mid-session, smiling calmly, and returning right back to the line.',
    ],
  },
  {
    id: 'problem-solving',
    label: 'Logic & Strategy',
    steps: [
      'Visualize the puzzle or problem laid out cleanly in front of you, one piece at a time.',
      'Picture pausing for two slow breaths before making a move, noticing patterns before acting.',
      'Sense the quiet clarity of finishing one meaningful step without checking other tabs.',
    ],
  },
  {
    id: 'creative-flow',
    label: 'Creative Imagery',
    steps: [
      'Imagine a wide violet sky like Akash with glowing shapes floating softly in stillness.',
      'Rotate one mental form smoothly in your mind—observing its corners, symmetry, and balance.',
      'Carry that calm spatial steadiness straight into your next creative task.',
    ],
  },
] as const;

function DriverIcon({ id, color }: { id: BiologicalDriver['id']; color: string }) {
  const props = { className: 'h-5 w-5', style: { color }, 'aria-hidden': true as const };
  switch (id) {
    case 'exercise':
      return <Sparkles {...props} />;
    case 'sleep':
      return <Moon {...props} />;
    case 'single-task':
      return <Smartphone {...props} />;
  }
}

export default function FocusGuidePage() {
  const [checkedDrivers, setCheckedDrivers] = useState<
    Record<BiologicalDriver['id'], boolean>
  >({
    exercise: false,
    sleep: false,
    'single-task': false,
  });
  const [selectedAnchorId, setSelectedAnchorId] = useState<
    'reading-drill' | 'breath-anchor'
  >('reading-drill');
  const [phonePlacedAway, setPhonePlacedAway] = useState(false);

  const [vizIntentionIdx, setVizIntentionIdx] = useState(0);
  const [vizStep, setVizStep] = useState(0);

  const readinessCount = Object.values(checkedDrivers).filter(Boolean).length;
  const activeViz = VISUALIZATION_INTENTIONS[vizIntentionIdx];
  const selectedAnchor =
    IMMEDIATE_ANCHORS.find((a) => a.id === selectedAnchorId) ?? IMMEDIATE_ANCHORS[0];

  function toggleDriver(id: BiologicalDriver['id']) {
    setCheckedDrivers((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="relative space-y-8 pb-8">
      {/* Ambient Sanctuary Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-30">
        <Image
          src="/images/dashboard-backdrop.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_18%,rgba(12,15,40,0.6),rgba(6,8,24,0.96)_72%)]" />
      </div>

      {/* Hero Header */}
      <header className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#D8B978]">
            Focus, Attention Span &amp; Neural Exercises · Yukti
          </p>
          <h1 className="mt-1 bg-gradient-to-b from-[#FFF6DC] via-[#E5C682] to-[#B0843F] bg-clip-text text-3xl font-semibold uppercase tracking-[0.04em] text-transparent sm:text-4xl">
            Science-Backed Focus Guide
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
            Stronger attention comes from pairing your body&apos;s biological
            foundations with deliberate neural exercises—filtering distractions,
            catching mind-wandering gently, and training one step at a time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <FlowLink
            href="/shanti?activity=meta-awareness"
            flowLabel="Opening 5-Min Meta-Awareness Drill"
            accentHex="#2DD4BF"
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#F3D792] via-[#E5BE6C] to-[#C89B48] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A] shadow-[0_0_24px_rgba(216,185,120,0.35)] transition hover:scale-[1.02]"
          >
            <Timer className="h-3.5 w-3.5" aria-hidden="true" />
            Try 5-Min Chime Drill
          </FlowLink>
          <FlowLink
            href="/world"
            flowLabel="Entering Panchabhoomi"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/20 bg-[#0A0D24]/80 px-4 py-2 text-xs font-semibold text-slate-100 backdrop-blur-md transition hover:border-[#D8B978]/55"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            World Map
          </FlowLink>
        </div>
      </header>

      {/* Section 1: Foundational Biological & Lifestyle Drivers */}
      <section
        aria-labelledby="focus-foundations-heading"
        className="relative z-10 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D8B978]">
              Section 1 · Biological &amp; Lifestyle Environment
            </p>
            <h2
              id="focus-foundations-heading"
              className="mt-0.5 text-xl font-semibold text-white"
            >
              Foundational Focus Drivers
            </h2>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#D8B978]/35 bg-[#0A0D24]/80 px-4 py-1.5 text-xs font-semibold text-[#EFE4C8]">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
            Today&apos;s Readiness: {readinessCount} / 3
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {FOUNDATIONAL_DRIVERS.map((driver) => {
            const checked = checkedDrivers[driver.id];
            return (
              <article
                key={driver.id}
                className="yukti-hud-frame flex flex-col justify-between gap-4 rounded-3xl border border-white/15 bg-[#090B1E]/88 p-5 backdrop-blur-xl"
              >
                <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
                <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
                <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
                <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5">
                      <DriverIcon id={driver.id} color={driver.accentHex} />
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {driver.subtitle}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-white">{driver.title}</h3>
                  <p className="text-xs leading-relaxed text-slate-300">
                    {driver.summary}
                  </p>
                  <p className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] leading-relaxed text-slate-200">
                    <strong className="text-[#EFE4C8]">Practice cue:</strong>{' '}
                    {driver.dailyCue}
                  </p>
                  {driver.videos && (
                    <ul className="flex flex-wrap gap-2" aria-label="Video guides">
                      {driver.videos.map((video) => (
                        <li key={video.url}>
                          <a
                            href={video.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-9 items-center rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-white/10"
                          >
                            ▶ {video.label}
                            <span className="sr-only"> (opens YouTube in a new tab)</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => toggleDriver(driver.id)}
                  className={`inline-flex min-h-10 items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition ${
                    checked
                      ? 'border-emerald-400/55 bg-emerald-950/45 text-emerald-100'
                      : 'border-white/15 bg-white/5 text-slate-200 hover:border-[#D8B978]/45 hover:bg-white/10'
                  }`}
                >
                  <span>{driver.checkLabel}</span>
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      checked ? 'text-emerald-300' : 'text-slate-500'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 2: Best Neural Exercises for Focus & Attention */}
      <section
        aria-labelledby="neural-exercises-heading"
        className="relative z-10 space-y-4"
      >
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D8B978]">
            Section 2 · Progressive Neural Training
          </p>
          <h2
            id="neural-exercises-heading"
            className="mt-0.5 text-xl font-semibold text-white"
          >
            Five Neural Exercises Connected to Yukti
          </h2>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {NEURAL_EXERCISES.map((ex) => (
            <article
              key={ex.id}
              className="yukti-glass flex flex-col justify-between gap-4 rounded-3xl border border-white/15 p-5"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="rounded-full px-3 py-0.5 text-[11px] font-semibold text-[#090B1A]"
                    style={{ backgroundColor: ex.accentHex }}
                  >
                    {ex.badge}
                  </span>
                  <Brain className="h-4 w-4 text-[#D8B978]" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-white">{ex.title}</h3>
                <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
                  {ex.summary}
                </p>
                <p className="rounded-2xl border border-white/10 bg-[#060818]/70 px-3.5 py-2.5 text-xs leading-relaxed text-slate-200">
                  <strong className="text-[#EFE4C8]">How to apply:</strong>{' '}
                  {ex.howToPractice}
                </p>
                {ex.videos && (
                  <ul className="flex flex-wrap gap-2" aria-label="Video guides">
                    {ex.videos.map((video) => (
                      <li key={video.url}>
                        <a
                          href={video.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-9 items-center rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-white/10"
                        >
                          ▶ {video.label}
                          <span className="sr-only"> (opens YouTube in a new tab)</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {ex.yuktiHref.startsWith('#') ? (
                  <a
                    href={ex.yuktiHref}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#D8B978]/50 bg-[#D8B978]/15 px-4 py-1.5 text-xs font-semibold text-[#EFE4C8] transition hover:bg-[#D8B978]/25"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    {ex.yuktiLabel}
                  </a>
                ) : (
                  <FlowLink
                    href={ex.yuktiHref}
                    flowLabel={`Opening ${ex.title}`}
                    accentHex={ex.accentHex}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#D8B978]/50 bg-[#D8B978]/15 px-4 py-1.5 text-xs font-semibold text-[#EFE4C8] transition hover:bg-[#D8B978]/25"
                  >
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    {ex.yuktiLabel}
                  </FlowLink>
                )}

                {ex.id === 'cognitive-challenge' && (
                  <>
                    <FlowLink
                      href="/play/logic-forge?difficulty=medium"
                      flowLabel="Opening Logic Forge"
                      className="inline-flex min-h-9 items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-white/10"
                    >
                      <Gamepad2 className="h-3 w-3 text-orange-300" aria-hidden="true" />
                      Logic Forge
                    </FlowLink>
                    <FlowLink
                      href="/play/cosmic-shapes?difficulty=medium"
                      flowLabel="Opening Cosmic Shapes"
                      className="inline-flex min-h-9 items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-white/10"
                    >
                      <Layers className="h-3 w-3 text-purple-300" aria-hidden="true" />
                      Cosmic Shapes
                    </FlowLink>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Interactive Detailed Visualization Studio */}
      <section
        id="visualization-studio"
        aria-labelledby="viz-studio-heading"
        className="yukti-hud-frame relative z-10 space-y-4 rounded-3xl border border-[#D8B978]/35 bg-[#090B1E]/90 p-5 backdrop-blur-xl sm:p-6"
      >
        <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
        <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
        <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
        <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D8B978]">
              Interactive Exercise · Detailed Visualization
            </p>
            <h2 id="viz-studio-heading" className="mt-0.5 text-xl font-semibold text-white">
              30-Second Mental Rehearsal Studio
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Visualization mode">
            {VISUALIZATION_INTENTIONS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={vizIntentionIdx === idx}
                onClick={() => {
                  setVizIntentionIdx(idx);
                  setVizStep(0);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  vizIntentionIdx === idx
                    ? 'bg-[#D8B978] text-[#090B1A]'
                    : 'border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#060816]/80 p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#D8B978]">
            Step {vizStep + 1} of {activeViz.steps.length}
          </p>
          <p className="mt-2 font-serif text-base leading-relaxed text-[#FFF6DC] sm:text-lg">
            {activeViz.steps[vizStep]}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-1.5" aria-hidden="true">
              {activeViz.steps.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 w-8 rounded-full transition ${
                    idx <= vizStep ? 'bg-[#D8B978]' : 'bg-white/15'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setVizStep((s) => (s + 1) % activeViz.steps.length)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#D8B978]/50 bg-[#D8B978]/15 px-4 py-1.5 text-xs font-semibold text-[#EFE4C8] transition hover:bg-[#D8B978]/25"
            >
              {vizStep === activeViz.steps.length - 1
                ? 'Restart Visualization'
                : 'Next Mental Frame'}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Section 3: How to Apply This Immediately */}
      <section
        aria-labelledby="immediate-anchor-heading"
        className="yukti-glass relative z-10 space-y-4 rounded-3xl border border-teal-400/25 p-5 sm:p-6"
      >
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-teal-300">
            Section 3 · Apply This Immediately
          </p>
          <h2 id="immediate-anchor-heading" className="mt-0.5 text-xl font-semibold text-white">
            Pick One Single-Task Anchor Today
          </h2>
          <p className="mt-1 text-xs text-slate-300 sm:text-sm">
            Consistency over weeks builds lasting concentration far better than
            trying to overhaul everything overnight.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {IMMEDIATE_ANCHORS.map((anchor) => {
            const selected = selectedAnchorId === anchor.id;
            return (
              <button
                key={anchor.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setSelectedAnchorId(anchor.id)}
                className={`flex flex-col justify-between gap-2 rounded-2xl border p-4 text-left transition ${
                  selected
                    ? 'border-[#D8B978] bg-[#D8B978]/15 text-white'
                    : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <strong className="text-sm text-white">{anchor.title}</strong>
                  <span className="rounded-full border border-white/15 bg-[#07091A] px-2.5 py-0.5 text-[11px] font-semibold text-[#EFE4C8]">
                    {anchor.durationLabel}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  {anchor.summary}
                </p>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <button
            type="button"
            role="checkbox"
            aria-checked={phonePlacedAway}
            onClick={() => setPhonePlacedAway((v) => !v)}
            className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
              phonePlacedAway
                ? 'border-emerald-400/55 bg-emerald-950/45 text-emerald-100'
                : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            <CheckCircle2
              className={`h-4 w-4 ${phonePlacedAway ? 'text-emerald-300' : 'text-slate-400'}`}
              aria-hidden="true"
            />
            Phone placed out of reach / notifications paused
          </button>

          <FlowLink
            href={selectedAnchor.launchHref}
            flowLabel="Entering Shanti Sthal"
            accentHex="#2DD4BF"
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#F3D792] via-[#E5BE6C] to-[#C89B48] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A] shadow-[0_0_24px_rgba(216,185,120,0.35)] transition hover:scale-[1.02]"
          >
            <Flower2 className="h-3.5 w-3.5" aria-hidden="true" />
            {selectedAnchor.launchLabel}
          </FlowLink>
        </div>
      </section>
    </div>
  );
}
