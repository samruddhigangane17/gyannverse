'use client';

import { useState } from 'react';
import { ArrowLeft, ArrowRight, Brain, Sparkles } from 'lucide-react';
import { useHydrated } from '@/components/games/useHydrated';
import { KrishnaMentorDrawer } from '@/components/krishna/KrishnaMentorDrawer';
import { FlowLink } from '@/components/layout/FlowLink';
import { useAppStore } from '@/store/useAppStore';
import type { Difficulty, GameMeta, IslandConfig } from '@/types';

const DIFFICULTIES: { value: Difficulty; label: string; hint: string }[] = [
  { value: 'easy', label: 'Easy', hint: 'Calm start' },
  { value: 'medium', label: 'Medium', hint: 'Balanced' },
  { value: 'hard', label: 'Hard', hint: 'Deep focus' },
];

export function IslandLaunchPanel({
  island,
  game,
}: {
  island: IslandConfig;
  game: GameMeta;
}) {
  const hydrated = useHydrated();
  const savedDifficulty = useAppStore((s) => s.settings.difficulty);
  const crystalsAwardedByGame = useAppStore((s) => s.crystalsAwardedByGame);
  const sessions = useAppStore((s) => s.sessions);
  const updateSettings = useAppStore((s) => s.updateSettings);

  const [picked, setPicked] = useState<Difficulty | null>(null);
  const [mentorOpen, setMentorOpen] = useState(false);
  const difficulty = picked ?? (hydrated ? savedDifficulty : 'easy');
  const hasCrystal = hydrated && Boolean(crystalsAwardedByGame[game.id]);
  const runCount = hydrated
    ? sessions.filter((s) => s.islandSlug === island.slug).length
    : 0;

  return (
    <section className="yukti-hud-frame space-y-4 rounded-3xl border border-[#D8B978]/35 bg-[#090B1E]/86 p-5 shadow-[0_24px_60px_rgba(3,5,20,0.78)] backdrop-blur-xl sm:p-6">
      <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
      <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
      <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
      <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className="rounded-full px-3 py-1 text-xs font-semibold text-[#090B1A]"
          style={{ backgroundColor: island.accentHex }}
        >
          {island.elementLabel} · {island.skillDomain}
        </span>
        <span className="text-xs font-medium text-[#EFE4C8]/85">
          {hasCrystal ? 'Crystal Awakened ✦' : 'Crystal Waiting'}
          {runCount > 0 ? ` · ${runCount} ${runCount === 1 ? 'run' : 'runs'}` : ''}
        </span>
      </div>

      <div>
        <h1 className="text-2xl font-semibold text-white sm:text-3xl">
          {island.name} Sanctuary
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
          {island.description}
        </p>
        <p className="mt-1 text-xs italic text-slate-400">{island.lore}</p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#060818]/75 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D8B978]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Island Challenge
          </span>
          <span className="text-[11px] text-slate-400">{game.cognitiveFocus}</span>
        </div>
        <h2 className="mt-1 text-lg font-semibold text-white">{game.title}</h2>
        <p className="mt-0.5 text-xs text-slate-300">{game.tagline}</p>

        {/* Quick Difficulty Picker directly inside Island Sanctuary */}
        <div className="mt-3 space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Select Pace
          </p>
          <div
            className="grid grid-cols-3 gap-2"
            role="radiogroup"
            aria-label="Challenge difficulty"
          >
            {DIFFICULTIES.map((tier) => {
              const selected = difficulty === tier.value;
              return (
                <button
                  key={tier.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    setPicked(tier.value);
                    updateSettings({ difficulty: tier.value });
                  }}
                  className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition ${
                    selected
                      ? 'border-[#D8B978] bg-[#D8B978]/20 text-white shadow-[0_0_16px_rgba(216,185,120,0.2)]'
                      : 'border-white/15 bg-white/5 text-slate-300 hover:border-white/30 hover:bg-white/10'
                  }`}
                >
                  <span className="text-xs font-semibold">{tier.label}</span>
                  <span className="text-[10px] text-slate-400">{tier.hint}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <FlowLink
          href={`/play/${game.id}?difficulty=${difficulty}`}
          flowLabel={`Entering ${game.title}`}
          accentHex={island.accentHex}
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#D8B978] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#090B1A] shadow-[0_0_24px_rgba(216,185,120,0.34)] transition hover:bg-[#EFE4C8]"
        >
          Launch {game.title}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </FlowLink>
        <button
          type="button"
          onClick={() => setMentorOpen(true)}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#D8B978]/45 bg-[#D8B978]/12 px-4 py-2.5 text-xs font-semibold text-[#EFE4C8] transition hover:bg-[#D8B978]/24"
        >
          Ask Krishna
        </button>
        <FlowLink
          href="/focus-guide"
          flowLabel="Opening Focus Guide"
          accentHex="#2DD4BF"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-teal-400/30 bg-teal-950/30 px-4 py-2.5 text-xs font-semibold text-teal-100 transition hover:border-teal-300/60"
        >
          <Brain className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
          Focus Guide
        </FlowLink>
        <FlowLink
          href="/world"
          flowLabel="Entering Panchabhoomi"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          World Map
        </FlowLink>
      </div>

      <KrishnaMentorDrawer
        open={mentorOpen}
        onClose={() => setMentorOpen(false)}
        defaultSlug={island.slug}
      />
    </section>
  );
}
