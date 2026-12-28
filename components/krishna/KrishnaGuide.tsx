'use client';

import { useState } from 'react';
import { Compass, Lightbulb, Sparkles, X } from 'lucide-react';
import { FlowLink } from '@/components/layout/FlowLink';
import { KrishnaAvatar } from './KrishnaAvatar';

const WISDOM_NOTES = [
  'Steady attention grows one calm breath at a time.',
  'Every element holds a different strength—explore without hurry.',
  'Notice patterns gently; clarity follows patience.',
];

// Original guidance only: no invented scripture quotes.
export function KrishnaGuide({
  message,
  hint,
  recommendationHref,
  recommendationLabel,
  dismissible = false,
}: {
  message: string;
  hint?: string;
  recommendationHref?: string;
  recommendationLabel?: string;
  dismissible?: boolean;
}) {
  const [open, setOpen] = useState<'hint' | 'help' | 'wisdom' | null>(null);
  const [hidden, setHidden] = useState(false);

  if (hidden) {
    return (
      <button
        type="button"
        onClick={() => setHidden(false)}
        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#D8B978]/40 bg-[#1B173A]/85 px-4 py-2 text-xs font-medium text-[#D8B978] backdrop-blur hover:bg-[#2A2454]"
      >
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        Summon Krishna
      </button>
    );
  }

  const toggle = (next: 'hint' | 'help' | 'wisdom') =>
    setOpen((prev) => (prev === next ? null : next));

  return (
    <aside
      aria-label="Krishna guide"
      className="relative overflow-hidden rounded-2xl border border-[#D8B978]/35 bg-gradient-to-br from-[#1D1B3F]/90 via-[#151531]/90 to-[#101C36]/90 p-5 shadow-[0_0_32px_rgba(56,189,248,0.12)] backdrop-blur-md"
    >
      <div className="flex items-start gap-4">
        <KrishnaAvatar size={64} />

        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D8B978]">
              Krishna · Companion of Yukti
            </p>
            {dismissible ? (
              <button
                type="button"
                onClick={() => setHidden(true)}
                aria-label="Hide Krishna guide"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <p aria-live="polite" className="text-sm leading-relaxed text-slate-100 sm:text-base">
            {message}
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {hint ? (
              <button
                type="button"
                aria-expanded={open === 'hint'}
                onClick={() => toggle('hint')}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#9386B8]/40 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-100 hover:bg-white/10"
              >
                <Lightbulb className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
                Hint
              </button>
            ) : null}
            <button
              type="button"
              aria-expanded={open === 'wisdom'}
              onClick={() => toggle('wisdom')}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#9386B8]/40 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-100 hover:bg-white/10"
            >
              <Sparkles className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
              Reflection
            </button>
            <button
              type="button"
              aria-expanded={open === 'help'}
              onClick={() => toggle('help')}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#9386B8]/40 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-100 hover:bg-white/10"
            >
              <Compass className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
              Where can I go?
            </button>
            {recommendationHref && recommendationLabel ? (
              <FlowLink
                href={recommendationHref}
                className="inline-flex min-h-9 items-center rounded-full border border-[#D8B978]/50 bg-[#D8B978]/20 px-3.5 py-1.5 text-xs font-semibold text-[#EFE4C8] transition hover:bg-[#D8B978]/30"
              >
                {recommendationLabel} →
              </FlowLink>
            ) : null}
          </div>

          {open === 'hint' && hint ? (
            <p className="rounded-xl border border-[#D8B978]/25 bg-[#111126]/65 px-3.5 py-2.5 text-sm text-[#EFE4C8]">
              {hint}
            </p>
          ) : null}

          {open === 'wisdom' ? (
            <p className="rounded-xl border border-sky-400/25 bg-[#111126]/65 px-3.5 py-2.5 text-sm text-sky-100">
              {WISDOM_NOTES[message.length % WISDOM_NOTES.length]}
            </p>
          ) : null}

          {open === 'help' ? (
            <p className="rounded-xl border border-teal-400/25 bg-[#111126]/65 px-3.5 py-2.5 text-sm text-slate-200">
              Visit <strong>World Map</strong> to explore the five Panch Tatva islands,{' '}
              <strong>Shanti Sthal</strong> for calm mindfulness, <strong>Dashboard</strong> for
              crystals and Kalpavriksha growth, or <strong>Profile</strong> for accessibility
              settings.
            </p>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
