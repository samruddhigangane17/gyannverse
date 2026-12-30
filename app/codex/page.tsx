'use client';

import Image from 'next/image';
import { useState } from 'react';
import { ArrowLeft, BookOpen, Lock, Sparkles } from 'lucide-react';
import { useHydrated } from '@/components/games/useHydrated';
import { FlowLink } from '@/components/layout/FlowLink';
import { CODEX_ARTIFACTS } from '@/lib/data/codexArtifacts';
import { useAppStore } from '@/store/useAppStore';

type Filter = 'all' | 'unlocked' | 'locked';

export default function CodexPage() {
  const hydrated = useHydrated();
  const crystals = useAppStore((s) => s.crystals);
  const crystalsAwardedByGame = useAppStore((s) => s.crystalsAwardedByGame);
  const [filter, setFilter] = useState<Filter>('all');

  if (!hydrated) {
    return (
      <div className="yukti-glass rounded-3xl p-8 text-sm text-slate-300">
        Opening Panch Tatva Lore Codex…
      </div>
    );
  }

  const enriched = CODEX_ARTIFACTS.map((artifact) => {
    const unlocked = artifact.requiredGameId
      ? Boolean(crystalsAwardedByGame[artifact.requiredGameId])
      : crystals >= 5;
    return { ...artifact, unlocked };
  });

  const unlockedCount = enriched.filter((a) => a.unlocked).length;
  const visible = enriched.filter((a) =>
    filter === 'unlocked' ? a.unlocked : filter === 'locked' ? !a.unlocked : true
  );

  return (
    <div className="relative mx-auto max-w-6xl space-y-6 pb-8">
      {/* Twilight Cosmic Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <Image
          src="/images/dashboard-backdrop.webp"
          alt=""
          fill
          priority
          className="object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,9,26,0.78)_0%,rgba(10,12,34,0.68)_48%,rgba(6,8,22,0.88)_100%)]" />
      </div>

      <header className="relative z-10 flex flex-wrap items-start justify-between gap-4 pt-1">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#D8B978]">
            Sacred Relics &amp; Parables · Yukti
          </p>
          <h1 className="mt-1 bg-gradient-to-b from-[#FFF6DC] via-[#E5C682] to-[#B0843F] bg-clip-text text-3xl font-semibold text-transparent sm:text-4xl">
            Panch Tatva Lore Codex
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Awaken elemental crystals across the five islands to unlock sacred
            artifacts, stories, and mindful mantras.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#D8B978]/45 bg-[#090B1A]/75 px-4 py-1.5 text-xs font-semibold text-[#EFE4C8]">
            <BookOpen className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
            {unlockedCount} / {CODEX_ARTIFACTS.length} Relics Awakened
          </span>
          <FlowLink
            href="/world"
            flowLabel="Entering Panchabhoomi"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/20 bg-[#090B1A]/75 px-4 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-[#D8B978]/50 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            World Map
          </FlowLink>
        </div>
      </header>

      {/* Filter Pills */}
      <div className="relative z-10 flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: `All (${CODEX_ARTIFACTS.length})` },
            { id: 'unlocked', label: `Awakened (${unlockedCount})` },
            {
              id: 'locked',
              label: `Waiting (${CODEX_ARTIFACTS.length - unlockedCount})`,
            },
          ] as const
        ).map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              aria-pressed={active}
              className={`min-h-9 rounded-full border px-4 py-1 text-xs font-semibold transition ${
                active
                  ? 'border-[#D8B978] bg-[#D8B978]/20 text-[#EFE4C8]'
                  : 'border-white/15 bg-[#090B1A]/65 text-slate-300 hover:bg-white/10'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Collectibles Shrine Grid */}
      <div className="relative z-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((artifact) => (
          <article
            key={artifact.id}
            className={`yukti-hud-frame flex flex-col justify-between rounded-3xl border p-6 backdrop-blur-xl transition ${
              artifact.unlocked
                ? 'border-[#D8B978]/45 bg-[#0A0D24]/86 shadow-[0_18px_46px_rgba(3,5,20,0.72)]'
                : 'border-white/10 bg-[#07091A]/75 opacity-85'
            }`}
          >
            <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
            <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
            <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
            <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />

            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-2xl border text-2xl"
                  style={{
                    borderColor: artifact.unlocked
                      ? `${artifact.accentHex}88`
                      : 'rgba(255,255,255,0.12)',
                    backgroundColor: artifact.unlocked
                      ? `${artifact.accentHex}1A`
                      : 'rgba(255,255,255,0.04)',
                  }}
                  aria-hidden="true"
                >
                  {artifact.unlocked ? artifact.symbol : '✦'}
                </div>
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={
                    artifact.unlocked
                      ? { backgroundColor: artifact.accentHex, color: '#090B1A' }
                      : {
                          backgroundColor: 'rgba(255,255,255,0.08)',
                          color: '#CBD5E1',
                        }
                  }
                >
                  {artifact.unlocked ? 'Awakened ✦' : 'Locked'}
                </span>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D8B978]">
                  {artifact.sanskritName}
                </p>
                <h2 className="mt-0.5 text-xl font-semibold text-white">
                  {artifact.title}
                </h2>
              </div>

              {artifact.unlocked ? (
                <>
                  <p className="text-sm leading-relaxed text-slate-200">
                    {artifact.story}
                  </p>
                  <blockquote className="rounded-2xl border border-[#D8B978]/30 bg-[#060818]/75 p-3 font-serif text-xs italic text-[#EFE4C8]">
                    &ldquo;{artifact.mantra}&rdquo;
                  </blockquote>
                </>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-[#060818]/70 p-4 text-xs text-slate-300">
                  <div className="flex items-center gap-2 font-semibold text-slate-200">
                    <Lock className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
                    How to awaken
                  </div>
                  <p className="mt-1">{artifact.unlockRequirement}</p>
                </div>
              )}
            </div>

            <div className="mt-5 pt-2">
              <FlowLink
                href={
                  artifact.requiredGameId
                    ? `/play/${artifact.requiredGameId}`
                    : '/world'
                }
                flowLabel={
                  artifact.requiredGameId
                    ? `Entering ${artifact.realm}`
                    : 'Entering Panchabhoomi'
                }
                accentHex={artifact.accentHex}
                className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full border border-[#D8B978]/45 bg-[#D8B978]/12 px-4 py-2 text-xs font-semibold text-[#EFE4C8] transition hover:bg-[#D8B978]/24"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
                {artifact.unlocked
                  ? 'Revisit Realm'
                  : artifact.requiredGameId
                  ? 'Play to Awaken Relic'
                  : 'Explore Remaining Islands'}
              </FlowLink>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
