'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Compass,
  Lightbulb,
  Sparkles,
  X,
} from 'lucide-react';
import { FlowLink } from '@/components/layout/FlowLink';
import { KrishnaAvatar } from '@/components/krishna/KrishnaAvatar';
import { useHydrated } from '@/components/games/useHydrated';
import {
  DAILY_SHLOKAS,
  getTodaysShloka,
  REALM_LORE,
} from '@/lib/data/krishnaWisdom';
import { ISLANDS } from '@/lib/data/islands';
import { useAppStore } from '@/store/useAppStore';
import type { IslandSlug } from '@/types';

type MentorTab = 'shloka' | 'lore' | 'hints';

const MOOD_REFLECTIONS: Record<string, string> = {
  calm: 'When the mind is already still like deep water, let curiosity explore without rushing.',
  anxious: 'Notice your shoulders and take one slow exhale. You only need the very next small step.',
  tired: 'Gentle practice beats strain. Pick Easy pace or rest beside the Lotus Pond first.',
  stressed: 'Set down the pressure to get everything right on the first try—this space is yours.',
  curious: 'Follow what sparks wonder today; each elemental realm trains a different quiet strength.',
};

export function KrishnaMentorDrawer({
  open,
  onClose,
  defaultSlug = 'prithvi',
}: {
  open: boolean;
  onClose: () => void;
  defaultSlug?: IslandSlug;
}) {
  const hydrated = useHydrated();
  const reducedMotion = useAppStore((s) => s.settings.reducedMotion);
  const [tab, setTab] = useState<MentorTab>('shloka');
  const [slug, setSlug] = useState<IslandSlug>(defaultSlug);
  const [mood, setMood] = useState<string>('calm');

  const shloka = hydrated && open ? getTodaysShloka() : DAILY_SHLOKAS[0];
  const realmInfo = REALM_LORE[slug];
  const island = ISLANDS.find((i) => i.slug === slug) ?? ISLANDS[0];

  return (
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#040615]/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Krishna Mentor Wisdom Companion"
        >
          <button
            type="button"
            aria-label="Close Krishna companion backdrop"
            onClick={onClose}
            className="flex-1 cursor-default"
          />
          <motion.aside
            initial={reducedMotion ? false : { x: '100%', opacity: 0.7 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reducedMotion ? undefined : { x: '100%', opacity: 0.7 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="yukti-hud-frame flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-[#D8B978]/40 bg-[#080B20]/96 p-6 text-slate-100 shadow-[0_0_60px_rgba(3,5,20,0.9)]"
          >
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <KrishnaAvatar size={48} />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D8B978]">
                      Mentor Companion
                    </p>
                    <h2 className="text-lg font-semibold text-white">
                      Krishna&apos;s Wisdom
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Krishna companion"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Tab Switcher */}
              <div
                role="tablist"
                aria-label="Krishna guidance topics"
                className="grid grid-cols-3 gap-1.5 rounded-full border border-white/15 bg-[#050714] p-1"
              >
                {(
                  [
                    { id: 'shloka', label: 'Daily Shloka', Icon: Sparkles },
                    { id: 'lore', label: 'Realm Lore', Icon: BookOpen },
                    { id: 'hints', label: 'Game Hints', Icon: Lightbulb },
                  ] as const
                ).map(({ id, label, Icon }) => {
                  const active = tab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTab(id)}
                      className={`inline-flex min-h-9 items-center justify-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold transition ${
                        active
                          ? 'bg-[#D8B978] text-[#090B1A]'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <Icon className="h-3 w-3" aria-hidden="true" />
                      {label}
                    </button>
                  );
                })}
              </div>

              {tab === 'shloka' ? (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#D8B978]/35 bg-[#0D112B]/80 p-4 space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-[#D8B978]">
                      {shloka.source}
                    </p>
                    <p className="font-serif text-base italic text-[#FFF6DC]">
                      &ldquo;{shloka.sanskritLine}&rdquo;
                    </p>
                    <p className="text-xs leading-relaxed text-slate-200">
                      {shloka.meaning}
                    </p>
                    <p className="border-t border-white/10 pt-2 text-xs text-teal-200">
                      <strong>Modern Takeaway:</strong> {shloka.takeaway}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                      Tune guidance to how you feel (not stored):
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {Object.keys(MOOD_REFLECTIONS).map((m) => (
                        <button
                          key={m}
                          type="button"
                          aria-pressed={mood === m}
                          onClick={() => setMood(m)}
                          className={`min-h-8 rounded-full border px-3 py-1 text-xs capitalize transition ${
                            mood === m
                              ? 'border-[#D8B978] bg-[#D8B978]/20 text-[#EFE4C8]'
                              : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                    <p className="rounded-xl border border-white/10 bg-[#050714]/75 p-3 text-xs leading-relaxed text-slate-200">
                      {MOOD_REFLECTIONS[mood]}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    {ISLANDS.map((isl) => {
                      const active = slug === isl.slug;
                      return (
                        <button
                          key={isl.slug}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSlug(isl.slug)}
                          className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                            active
                              ? 'border-[#D8B978] bg-[#D8B978]/20 text-white'
                              : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: isl.accentHex }}
                            aria-hidden="true"
                          />
                          {isl.name}
                        </button>
                      );
                    })}
                  </div>

                  <div className="rounded-2xl border border-white/15 bg-[#0D112B]/80 p-4 space-y-2">
                    <p
                      className="text-xs font-semibold uppercase tracking-widest"
                      style={{ color: island.accentHex }}
                    >
                      {realmInfo.title}
                    </p>
                    <p className="text-sm leading-relaxed text-slate-200">
                      {tab === 'lore' ? realmInfo.mythology : realmInfo.hint}
                    </p>
                  </div>

                  <FlowLink
                    href={`/play/${realmInfo.gameId}`}
                    onClick={onClose}
                    flowLabel={`Entering ${island.name}`}
                    accentHex={island.accentHex}
                    className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-[#D8B978] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A] transition hover:bg-[#EFE4C8]"
                  >
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    Practice on {island.name}
                  </FlowLink>
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between gap-2 border-t border-white/10 pt-4 text-xs">
              <FlowLink
                href="/shanti"
                onClick={onClose}
                flowLabel="Entering Shanti Sthal"
                accentHex="#2DD4BF"
                className="font-semibold text-teal-300 hover:underline"
              >
                Visit Shanti Sthal →
              </FlowLink>
              <FlowLink
                href="/codex"
                onClick={onClose}
                flowLabel="Opening Panch Tatva Codex"
                className="font-semibold text-[#D8B978] hover:underline"
              >
                Lore Codex →
              </FlowLink>
            </div>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
