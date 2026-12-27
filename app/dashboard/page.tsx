'use client';

import Link from 'next/link';
import {
  Award,
  Clock,
  Flame,
  Flower2,
  Gamepad2,
  Gem,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useHydrated } from '@/components/games/useHydrated';
import { Kalpavriksha } from '@/components/rewards/Kalpavriksha';
import Crystal from '@/components/rewards/Crystal';
import { GAMES, ISLANDS } from '@/lib/data/islands';
import { useAppStore } from '@/store/useAppStore';

export default function DashboardPage() {
  const hydrated = useHydrated();
  const crystals = useAppStore((s) => s.crystals);
  const streakDays = useAppStore((s) => s.streakDays);
  const longestStreak = useAppStore((s) => s.longestStreak);
  const sessions = useAppStore((s) => s.sessions);
  const crystalsAwardedByGame = useAppStore((s) => s.crystalsAwardedByGame);
  const mindfulnessCount = useAppStore((s) => s.mindfulnessCount);
  const mindfulnessSeconds = useAppStore((s) => s.mindfulnessSeconds);
  const achievements = useAppStore((s) => s.achievements);

  if (!hydrated) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-slate-300">Loading your sanctuary progress…</p>
      </div>
    );
  }

  const totalLearningSeconds =
    sessions.reduce((sum, s) => sum + s.durationSeconds, 0) + mindfulnessSeconds;
  const totalMinutes = Math.max(
    0,
    Math.round(totalLearningSeconds / 60)
  );

  const islandChartData = ISLANDS.map((island) => {
    const islandSessions = sessions.filter((s) => s.islandSlug === island.slug);
    const hasCrystal = Boolean(crystalsAwardedByGame[island.gameId]);
    const avgAccuracy =
      islandSessions.length > 0
        ? Math.round(
            islandSessions.reduce((acc, s) => acc + (s.accuracy ?? 80), 0) /
              islandSessions.length
          )
        : hasCrystal
        ? 100
        : 0;
    return {
      name: island.name,
      domain: island.skillDomain,
      sessions: islandSessions.length,
      progress: Math.min(100, (hasCrystal ? 50 : 0) + islandSessions.length * 25),
      accuracy: avgAccuracy,
      color: island.accentHex,
    };
  });

  const unlockedCount = achievements.filter((a) => Boolean(a.unlockedAt)).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#D8B978]">
            Sanctuary Progress · Yukti
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-white sm:text-4xl">
            Your Journey Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Track your elemental crystals, gentle streaks, mindfulness moments, and
            Kalpavriksha growth.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/world"
            className="inline-flex min-h-10 items-center rounded-full bg-[#D8B978] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A] hover:bg-[#EFE4C8]"
          >
            Explore World Map
          </Link>
          <Link
            href="/shanti"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-teal-300/40 bg-teal-950/30 px-4 py-2 text-xs font-semibold text-teal-200 hover:bg-teal-950/60"
          >
            <Flower2 className="h-3.5 w-3.5" aria-hidden="true" />
            Shanti Sthal
          </Link>
        </div>
      </header>

      {/* Primary KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="yukti-glass rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-300">
            <span>Crystals</span>
            <Gem className="h-4 w-4 text-sky-300" aria-hidden="true" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{crystals} / 5</p>
          <p className="mt-1 text-xs text-slate-400">One per elemental realm</p>
        </div>

        <div className="yukti-glass rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-300">
            <span>Current Streak</span>
            <Flame className="h-4 w-4 text-amber-400" aria-hidden="true" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            {streakDays} {streakDays === 1 ? 'day' : 'days'}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Longest: {Math.max(longestStreak, streakDays)}d (gentle pace)
          </p>
        </div>

        <div className="yukti-glass rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-300">
            <span>Games Completed</span>
            <Gamepad2 className="h-4 w-4 text-emerald-300" aria-hidden="true" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{sessions.length}</p>
          <p className="mt-1 text-xs text-slate-400">Across Panch Tatva</p>
        </div>

        <div className="yukti-glass rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-300">
            <span>Mindfulness</span>
            <Flower2 className="h-4 w-4 text-teal-300" aria-hidden="true" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{mindfulnessCount}</p>
          <p className="mt-1 text-xs text-slate-400">Shanti Sthal pauses</p>
        </div>

        <div className="yukti-glass rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-300">
            <span>Time Practicing</span>
            <Clock className="h-4 w-4 text-purple-300" aria-hidden="true" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            {totalMinutes > 0 ? `${totalMinutes}m` : `${totalLearningSeconds}s`}
          </p>
          <p className="mt-1 text-xs text-slate-400">Total mindful &amp; game time</p>
        </div>
      </div>

      {/* Kalpavriksha + Skill Domain Chart */}
      <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">
        <Kalpavriksha />

        <section className="yukti-glass flex flex-col justify-between rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold text-white">
                Skill &amp; Island Progress
              </h2>
              <p className="text-xs text-slate-400">
                Growth across Memory, Emotion, Logic, Focus, and Creativity
              </p>
            </div>
            <Sparkles className="h-5 w-5 text-[#D8B978]" aria-hidden="true" />
          </div>

          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={islandChartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111126',
                    border: '1px solid rgba(216,185,120,0.4)',
                    borderRadius: '12px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="progress" radius={[8, 8, 0, 0]}>
                  {islandChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Island-wise progress & crystal vault */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white">
          Elemental Realms &amp; Crystal Vault
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {ISLANDS.map((island) => {
            const hasCrystal = Boolean(crystalsAwardedByGame[island.gameId]);
            const count = sessions.filter((s) => s.islandSlug === island.slug).length;
            return (
              <Link
                key={island.slug}
                href={`/play/${island.gameId}`}
                className="yukti-glass flex flex-col items-center justify-between gap-3 rounded-2xl p-5 text-center transition hover:-translate-y-1 hover:border-[#D8B978]/50"
              >
                <div className={hasCrystal ? 'opacity-100' : 'opacity-35 grayscale'}>
                  <Crystal size={64} colorHex={island.accentHex} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{island.name}</p>
                  <p className="text-xs text-slate-300">{island.subtitle}</p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {hasCrystal ? 'Crystal collected' : 'Crystal waiting'} · {count}{' '}
                    {count === 1 ? 'run' : 'runs'}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Badges & Recent History */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="yukti-glass space-y-4 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">
              Achievements ({unlockedCount}/{achievements.length})
            </h2>
            <Trophy className="h-5 w-5 text-[#D8B978]" aria-hidden="true" />
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {achievements.map((badge) => {
              const unlocked = Boolean(badge.unlockedAt);
              return (
                <li
                  key={badge.id}
                  className={`rounded-xl border p-3.5 ${
                    unlocked
                      ? 'border-[#D8B978]/50 bg-[#D8B978]/10'
                      : 'border-white/10 bg-[#090B1A]/50 opacity-70'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Award
                      className={`h-4 w-4 ${
                        unlocked ? 'text-[#D8B978]' : 'text-slate-500'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-semibold text-white">
                      {badge.title}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">{badge.description}</p>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="yukti-glass space-y-4 rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-white">Recent Activity</h2>
          {sessions.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#090B1A]/50 p-6 text-center">
              <p className="text-sm text-slate-300">
                No completed island sessions yet. Enter the World Map to collect your
                first crystal.
              </p>
              <Link
                href="/world"
                className="mt-4 inline-flex min-h-10 items-center rounded-full bg-[#D8B978] px-5 py-2 text-xs font-bold text-[#090B1A]"
              >
                Explore Islands
              </Link>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {sessions.slice(0, 6).map((session) => {
                const game = GAMES[session.gameId];
                return (
                  <li
                    key={session.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#090B1A]/60 px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-white">
                        {game?.title ?? session.gameId}
                      </p>
                      <p className="text-xs capitalize text-slate-400">
                        {session.islandSlug} · {session.difficulty} · {session.durationSeconds}s
                      </p>
                    </div>
                    <span className="rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3 py-0.5 text-xs font-semibold text-emerald-200">
                      {session.accuracy !== undefined
                        ? `${session.accuracy}% accuracy`
                        : `Score ${session.score}`}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
