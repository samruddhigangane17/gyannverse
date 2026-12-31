'use client';

import Link from 'next/link';
import { Clock, Flower2, Gauge, Sparkles, Target } from 'lucide-react';
import { ISLAND_GAMES } from '@/games/core';
import {
  getActivitiesForIsland,
  REALM_SKILLS_SUMMARY,
} from '@/lib/data/activities';
import { useAppStore } from '@/store/useAppStore';
import type { IslandSlug } from '@/types';

export function ExploreDeeper({ slug }: { slug: string }) {
  const islandSlug = slug as IslandSlug;
  const activities = getActivitiesForIsland(islandSlug);
  const realmSummary = REALM_SKILLS_SUMMARY[islandSlug];
  const bonusGames = ISLAND_GAMES.filter((g) => g.island === slug);
  const sessions = useAppStore((s) => s.sessions);

  return (
    <div className="space-y-4">
      <section className="yukti-glass space-y-4 rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D8B978]">
              {realmSummary?.realmTitle ?? `${slug} Realm`}
            </p>
            <h2 className="text-lg font-semibold text-white sm:text-xl">
              Realm Objectives &amp; Guided Activities
            </h2>
          </div>
          {realmSummary ? (
            <div className="flex flex-wrap gap-1.5">
              {realmSummary.objectives.map((obj) => (
                <span
                  key={obj}
                  className="rounded-full border border-white/15 bg-[#090B1A]/75 px-3 py-1 text-[11px] text-slate-200"
                >
                  {obj}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {activities.map((act) => {
            const doneCount = act.gameId
              ? sessions.filter((s) => s.gameId === act.gameId).length
              : 0;
            return (
              <article
                key={act.id}
                className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#090B1E]/80 p-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-white">
                      {act.title}
                    </h3>
                    {act.isPrimaryCrystal ? (
                      <span className="shrink-0 rounded-full border border-[#D8B978]/50 bg-[#D8B978]/15 px-2 py-0.5 text-[10px] font-semibold text-[#EFE4C8]">
                        Crystal
                      </span>
                    ) : null}
                  </div>
                  <p className="text-[11px] font-medium text-[#D8B978]">
                    Skill: {act.skill}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-300">
                    <strong className="text-slate-200">Objective:</strong>{' '}
                    {act.objective}
                  </p>
                  <p className="text-[11px] leading-relaxed text-slate-400">
                    <strong className="text-slate-300">How to play:</strong>{' '}
                    {act.instructions}
                  </p>
                </div>

                <div className="mt-4 space-y-2.5 border-t border-white/10 pt-3 text-[11px]">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <Gauge className="h-3 w-3 text-[#D8B978]" aria-hidden="true" />
                      {act.difficulty}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-cyan-300" aria-hidden="true" />
                      {act.estimatedDuration}
                    </span>
                  </div>
                  <Link
                    href={act.href}
                    className="inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-full border border-[#D8B978]/45 bg-[#D8B978]/15 px-4 py-1.5 text-xs font-semibold text-[#EFE4C8] transition hover:bg-[#D8B978] hover:text-[#090B1A]"
                  >
                    <Target className="h-3.5 w-3.5" aria-hidden="true" />
                    Open {act.title}
                    {doneCount > 0 ? ` (${doneCount})` : ''}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="yukti-glass space-y-4 rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#D8B978] sm:text-lg">
              All {slug.charAt(0).toUpperCase() + slug.slice(1)} Games &amp; Lantern Exercises ({bonusGames.length})
            </h2>
            <p className="text-xs text-slate-400">
              Practice &amp; XP games (including glowing lantern challenges) · main crystals unlock in each realm&apos;s primary game
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {bonusGames.map((g) => (
            <Link
              key={g.id}
              href={`/island/${slug}/${g.id}`}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 bg-[#090B1A]/65 px-4 py-1.5 text-xs font-semibold text-slate-100 transition hover:border-[#D8B978]/55 hover:bg-white/10"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
              {g.title}
            </Link>
          ))}
        </div>

        <p className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
          <Flower2 className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
          Looking for breathing pauses, meditation audio, or Krishna&apos;s wisdom?{' '}
          <Link href="/shanti" className="font-semibold text-teal-300 hover:underline">
            Visit Shanti Sthal →
          </Link>
        </p>
      </section>
    </div>
  );
}
