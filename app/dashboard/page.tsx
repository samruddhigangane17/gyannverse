'use client';

import Image from 'next/image';
import { useState } from 'react';
import {
  Award,
  BookOpen,
  Brain,
  Clock,
  Compass,
  Flame,
  Flower2,
  Gamepad2,
  Gem,
  RotateCcw,
  Sparkles,
  Trophy,
  UserRound,
  Wind,
} from 'lucide-react';
import { SeekerAuthModal } from '@/components/auth/SeekerAuthModal';
import { ImpactPanel } from '@/components/baseline/ImpactPanel';
import { BaselineComparisonPanel } from '@/components/dashboard/BaselineComparisonPanel';
import { useHydrated } from '@/components/games/useHydrated';
import {
  CrystalProgressChart,
  type CrystalDatum,
} from '@/components/dashboard/CrystalProgressChart';
import { FlowLink } from '@/components/layout/FlowLink';
import { Kalpavriksha } from '@/components/rewards/Kalpavriksha';
import Crystal from '@/components/rewards/Crystal';
import { getDailyElementQuest, isDailyQuestCompleted } from '@/lib/data/dailyQuest';
import { GAMES, ISLANDS, getGameById } from '@/lib/data/islands';
import { getLevelInfo, getRealmRestoration, XP_REWARDS } from '@/lib/gamification/xp';
import { useAppStore } from '@/store/useAppStore';
import type {
  AchievementId,
  EmotionalReflectionRecord,
  SessionRecord,
} from '@/types';

type MobileTab = 'overview' | 'realms' | 'history';

function formatSessionTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recent';
  const day = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const time = date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${day}, ${time}`;
}

function getBadgeProgress(
  id: AchievementId,
  ctx: {
    sessions: SessionRecord[];
    exploredCount: number;
    crystals: number;
    mindfulnessCount: number;
    emotionalCheckins: EmotionalReflectionRecord[];
    bestStreak: number;
  }
): { current: number; target: number; pct: number } {
  let current = 0;
  let target = 1;
  switch (id) {
    case 'first-game':
      current = Math.min(1, ctx.sessions.length);
      target = 1;
      break;
    case 'all-islands-explored':
      current = Math.min(5, ctx.crystals);
      target = 5;
      break;
    case 'five-realms-explorer':
      current = Math.min(5, ctx.exploredCount);
      target = 5;
      break;
    case 'shanti-pause':
    case 'mindfulness-seeker':
      current = Math.min(1, ctx.mindfulnessCount);
      target = 1;
      break;
    case 'streak-3':
      current = Math.min(3, ctx.bestStreak);
      target = 3;
      break;
    case 'steady-practitioner':
      current = Math.min(5, ctx.sessions.length + ctx.mindfulnessCount);
      target = 5;
      break;
    case 'deep-mastery':
      current = ctx.sessions.some((s) => s.difficulty === 'hard') ? 1 : 0;
      target = 1;
      break;
    case 'memory-master':
      current = Math.min(
        2,
        ctx.sessions.filter(
          (s) => s.islandSlug === 'prithvi' && (s.accuracy ?? 0) >= 60
        ).length
      );
      target = 2;
      break;
    case 'focus-guardian':
      current = Math.min(
        2,
        ctx.sessions.filter(
          (s) => s.islandSlug === 'vayu' && (s.accuracy ?? 0) >= 60
        ).length
      );
      target = 2;
      break;
    case 'logic-explorer':
      current = Math.min(
        2,
        ctx.sessions.filter((s) => s.islandSlug === 'agni').length
      );
      target = 2;
      break;
    case 'emotional-awareness':
      current =
        ctx.emotionalCheckins.length >= 1 ||
        ctx.sessions.some((s) => s.islandSlug === 'jal')
          ? 1
          : 0;
      target = 1;
      break;
    case 'creative-thinker':
      current = ctx.sessions.some(
        (s) =>
          s.islandSlug === 'akash' ||
          s.gameId === 'creative-thinking-studio' ||
          s.gameId === 'mental-rehearsal' ||
          s.gameId === 'cosmic-shapes'
      )
        ? 1
        : 0;
      target = 1;
      break;
  }
  return {
    current,
    target,
    pct: Math.round((current / target) * 100),
  };
}

export default function DashboardPage() {
  const hydrated = useHydrated();
  const [mobileTab, setMobileTab] = useState<MobileTab>('overview');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const crystals = useAppStore((s) => s.crystals);
  const xp = useAppStore((s) => s.xp);
  const activeUserId = useAppStore((s) => s.activeUserId);
  const seekerName = useAppStore((s) => s.settings.seekerName);
  const streakDays = useAppStore((s) => s.streakDays);
  const longestStreak = useAppStore((s) => s.longestStreak);
  const exploredIslands = useAppStore((s) => s.exploredIslands);
  const sessions = useAppStore((s) => s.sessions);
  const assessments = useAppStore((s) => s.assessments);
  const mindfulnessSessions = useAppStore((s) => s.mindfulnessSessions);
  const emotionalCheckins = useAppStore((s) => s.emotionalCheckins);
  const crystalsAwardedByGame = useAppStore((s) => s.crystalsAwardedByGame);
  const mindfulnessCount = useAppStore((s) => s.mindfulnessCount);
  const mindfulnessSeconds = useAppStore((s) => s.mindfulnessSeconds);
  const achievements = useAppStore((s) => s.achievements);

  if (!hydrated) {
    return (
      <div className="yukti-glass rounded-3xl p-8 text-sm text-slate-300">
        Loading your sanctuary progress…
      </div>
    );
  }

  const levelInfo = getLevelInfo(xp);

  const totalLearningSeconds =
    sessions.reduce((sum, s) => sum + s.durationSeconds, 0) + mindfulnessSeconds;
  const totalMinutes = Math.max(0, Math.round(totalLearningSeconds / 60));

  const islandChartData: CrystalDatum[] = ISLANDS.map((island) => {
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
      slug: island.slug,
      gameId: island.gameId,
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
    <div className="relative space-y-8 pb-6">
      {/* Full-bleed Twilight Cosmic Sanctuary Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <Image
          src="/images/dashboard-backdrop.webp"
          alt=""
          fill
          priority
          className="object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,10,28,0.68)_0%,rgba(10,12,34,0.48)_38%,rgba(7,9,24,0.78)_100%)]" />
      </div>

      {/* Header Row matching Reference Typography & Action Pills */}
      <header className="relative z-10 flex flex-wrap items-start justify-between gap-4 pt-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#EFE4C8]/85">
            Sanctuary Progress · Yukti ·{' '}
            {seekerName?.trim()
              ? seekerName.trim()
              : activeUserId === 'guest'
              ? 'Guest Slot'
              : activeUserId}
          </p>
          <h1 className="mt-1 bg-gradient-to-b from-[#FFF6DC] via-[#E5C682] to-[#B0843F] bg-clip-text text-3xl font-semibold uppercase tracking-[0.04em] text-transparent drop-shadow-[0_4px_20px_rgba(6,8,24,0.85)] sm:text-4xl">
            Your Journey Dashboard
          </h1>
          <p className="mt-1.5 font-serif text-sm italic text-slate-200/90 sm:text-base">
            Track your elemental crystals, gentle streaks, mindfulness moments, and
            Kalpavriksha growth.
          </p>
          <div className="mt-2.5 flex items-center gap-2 text-[#D8B978]/75" aria-hidden="true">
            <span className="h-px w-20 bg-gradient-to-r from-transparent to-[#D8B978]/65" />
            <Flower2 className="h-3.5 w-3.5 text-[#D8B978]" />
            <span className="h-px w-20 bg-gradient-to-l from-transparent to-[#D8B978]/65" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#D8B978]/60 bg-[#0A0D24]/85 px-4 py-2 text-xs font-semibold text-[#EFE4C8] backdrop-blur-md transition hover:bg-[#D8B978]/20"
          >
            <UserRound className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
            {seekerName?.trim() ? `Account: ${seekerName.trim()}` : 'Sign In / Switch User'}
          </button>
          <FlowLink
            href="/world"
            flowLabel="Entering Panchabhoomi"
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#F3D792] via-[#E5BE6C] to-[#C89B48] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A] shadow-[0_0_24px_rgba(216,185,120,0.38)] transition hover:scale-[1.02]"
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            Explore World Map
          </FlowLink>
          <FlowLink
            href="/codex"
            flowLabel="Opening Lore Codex"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#D8B978]/45 bg-[#0A0D24]/75 px-4 py-2 text-xs font-semibold text-[#EFE4C8] backdrop-blur-md transition hover:border-[#D8B978] hover:bg-[#191638]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
            Lore Codex
          </FlowLink>
          <FlowLink
            href="/focus-guide"
            flowLabel="Opening Focus Guide"
            accentHex="#2DD4BF"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-teal-400/35 bg-[#0A0D24]/75 px-4 py-2 text-xs font-semibold text-teal-100 backdrop-blur-md transition hover:border-teal-300 hover:bg-[#191638]"
          >
            <Brain className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
            Focus Guide
          </FlowLink>
          <FlowLink
            href="/shanti"
            flowLabel="Entering Shanti Sthal"
            accentHex="#2DD4BF"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/25 bg-[#0A0D24]/75 px-4 py-2 text-xs font-semibold text-slate-100 backdrop-blur-md transition hover:border-[#D8B978]/60 hover:bg-[#191638]"
          >
            <Flower2 className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
            Shanti Sthal
          </FlowLink>
        </div>
      </header>

      {/* Onboarding Prompt for brand-new seekers (no invented metrics) */}
      {sessions.length === 0 && assessments.length === 0 ? (
        <section className="relative z-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cyan-300/35 bg-[#081529]/85 px-5 py-4 backdrop-blur-xl">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-200">
              Welcome to YUKTI · Onboarding
            </p>
            <p className="mt-0.5 text-sm text-white">
              Begin with the 5-part Baseline Assessment (+{XP_REWARDS.BASELINE_ASSESSMENT} XP)
              to capture your real starting snapshot before exploring the five islands.
            </p>
          </div>
          <FlowLink
            href="/assessment"
            flowLabel="Starting Baseline Assessment"
            className="inline-flex min-h-10 items-center rounded-full bg-cyan-400 px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#04101D]"
          >
            Start Baseline Assessment →
          </FlowLink>
        </section>
      ) : null}

      {/* XP & Level Bar + Today's Elemental Quest (+30 XP) */}
      <div className="relative z-10 grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col justify-between gap-2 rounded-2xl border border-[#D8B978]/35 bg-[#0A0D24]/82 px-5 py-4 backdrop-blur-xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D8B978]">
                Level {levelInfo.level} · {levelInfo.title}
              </p>
              <p className="text-lg font-bold text-white">
                {levelInfo.xp} XP{' '}
                <span className="text-xs font-normal text-slate-400">
                  / {levelInfo.nextLevelXp} XP to next level
                </span>
              </p>
            </div>
            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] text-slate-300">
              +{XP_REWARDS.ACTIVITY_COMPLETE} XP/activity · +{XP_REWARDS.REALM_MILESTONE} XP milestone
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] via-[#D8B978] to-[#F3D792] transition-all duration-500"
              style={{ width: `${Math.max(4, levelInfo.progressPct)}%` }}
            />
          </div>
        </div>

        {(() => {
          const quest = getDailyElementQuest();
          const done = isDailyQuestCompleted(quest, sessions);
          return (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D8B978]/35 bg-[#0A0D24]/82 px-5 py-3.5 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{
                    backgroundColor: quest.accentHex,
                    boxShadow: `0 0 12px ${quest.accentHex}`,
                  }}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D8B978]">
                    Daily Challenge (+{XP_REWARDS.DAILY_CHALLENGE} XP) · {quest.islandName}
                  </p>
                  <p className="text-xs text-slate-200 sm:text-sm">{quest.prompt}</p>
                </div>
              </div>
              <FlowLink
                href={`/play/${quest.gameId}`}
                flowLabel={`Entering ${quest.gameTitle}`}
                accentHex={quest.accentHex}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  done
                    ? 'border border-emerald-400/50 bg-emerald-950/50 text-emerald-200'
                    : 'bg-[#D8B978] font-bold text-[#090B1A] hover:bg-[#EFE4C8]'
                }`}
              >
                {done ? 'Completed Today ✓' : `Play ${quest.gameTitle} →`}
              </FlowLink>
            </div>
          );
        })()}
      </div>

      {/* Primary KPI Row with Floating Element Crown Icons */}
      <div className="relative z-10 grid gap-5 pt-4 sm:grid-cols-2 lg:grid-cols-5">
        {/* Card 1: Crystals (Emerald) */}
        <div className="relative flex flex-col items-center rounded-2xl border border-emerald-400/45 bg-gradient-to-b from-[#0E2429]/82 to-[#090D22]/88 px-4 pt-8 pb-5 text-center shadow-[0_14px_34px_rgba(16,185,129,0.14)] backdrop-blur-xl">
          <span className="absolute -top-5 flex h-10 w-10 items-center justify-center rounded-full border border-emerald-300/60 bg-[#0A1D22] shadow-[0_0_20px_rgba(52,211,153,0.45)]">
            <Gem className="h-5 w-5 text-emerald-300" aria-hidden="true" />
          </span>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-200">
            Crystals
          </p>
          <p className="mt-2 text-3xl font-bold text-white">{crystals} / 5</p>
          <p className="mt-1 text-xs text-emerald-200/80">One per elemental realm</p>
        </div>

        {/* Card 2: Current Streak (Gold/Amber) */}
        <div className="relative flex flex-col items-center rounded-2xl border border-amber-400/45 bg-gradient-to-b from-[#261B1A]/82 to-[#090D22]/88 px-4 pt-8 pb-5 text-center shadow-[0_14px_34px_rgba(245,158,11,0.14)] backdrop-blur-xl">
          <span className="absolute -top-5 flex h-10 w-10 items-center justify-center rounded-full border border-amber-300/60 bg-[#221614] shadow-[0_0_20px_rgba(251,191,36,0.45)]">
            <Flame className="h-5 w-5 text-amber-300" aria-hidden="true" />
          </span>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-200">
            Current Streak
          </p>
          <p className="mt-2 text-3xl font-bold text-white">
            {streakDays} {streakDays === 1 ? 'day' : 'days'}
          </p>
          <p className="mt-1 text-xs text-amber-200/80">
            Longest: {Math.max(longestStreak, streakDays)}d (gentle pace)
          </p>
        </div>

        {/* Card 3: Games Completed (Cyan/Sky) */}
        <div className="relative flex flex-col items-center rounded-2xl border border-sky-400/45 bg-gradient-to-b from-[#0E2136]/82 to-[#090D22]/88 px-4 pt-8 pb-5 text-center shadow-[0_14px_34px_rgba(56,189,248,0.14)] backdrop-blur-xl">
          <span className="absolute -top-5 flex h-10 w-10 items-center justify-center rounded-full border border-sky-300/60 bg-[#0A182B] shadow-[0_0_20px_rgba(56,189,248,0.45)]">
            <Gamepad2 className="h-5 w-5 text-sky-300" aria-hidden="true" />
          </span>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-200">
            Games Completed
          </p>
          <p className="mt-2 text-3xl font-bold text-white">{sessions.length}</p>
          <p className="mt-1 text-xs text-sky-200/80">Across Panch Tatva</p>
        </div>

        {/* Card 4: Mindfulness (Cosmic Purple) */}
        <div className="relative flex flex-col items-center rounded-2xl border border-purple-400/45 bg-gradient-to-b from-[#23153C]/82 to-[#090D22]/88 px-4 pt-8 pb-5 text-center shadow-[0_14px_34px_rgba(168,85,247,0.16)] backdrop-blur-xl">
          <span className="absolute -top-5 flex h-10 w-10 items-center justify-center rounded-full border border-purple-300/60 bg-[#1B1130] shadow-[0_0_20px_rgba(192,132,252,0.45)]">
            <Flower2 className="h-5 w-5 text-purple-300" aria-hidden="true" />
          </span>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-200">
            Mindfulness
          </p>
          <p className="mt-2 text-3xl font-bold text-white">{mindfulnessCount}</p>
          <p className="mt-1 text-xs text-purple-200/80">Shanti Sthal pauses</p>
        </div>

        {/* Card 5: Time Practicing (Indigo-Blue) */}
        <div className="relative flex flex-col items-center rounded-2xl border border-indigo-400/45 bg-gradient-to-b from-[#131C3E]/82 to-[#090D22]/88 px-4 pt-8 pb-5 text-center shadow-[0_14px_34px_rgba(99,102,241,0.16)] backdrop-blur-xl sm:col-span-2 lg:col-span-1">
          <span className="absolute -top-5 flex h-10 w-10 items-center justify-center rounded-full border border-indigo-300/60 bg-[#0F1532] shadow-[0_0_20px_rgba(129,140,248,0.45)]">
            <Clock className="h-5 w-5 text-indigo-200" aria-hidden="true" />
          </span>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-200">
            Time Practicing
          </p>
          <p className="mt-2 text-3xl font-bold text-white">
            {totalMinutes > 0 ? `${totalMinutes}m` : `${totalLearningSeconds}s`}
          </p>
          <p className="mt-1 text-xs text-indigo-200/80">Total mindful &amp; game time</p>
        </div>
      </div>

      {/* Mobile Compact Section Tabs (keeps 375px scroll crisp while desktop displays all sections) */}
      <div
        className="relative z-10 grid grid-cols-3 gap-1 rounded-full border border-white/15 bg-[#0A0D24]/85 p-1 backdrop-blur-md sm:hidden"
        role="tablist"
        aria-label="Dashboard sections"
      >
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'realms', label: 'Realms' },
            { id: 'history', label: 'History' },
          ] as const
        ).map((tab) => {
          const active = mobileTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMobileTab(tab.id)}
              className={`min-h-9 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-[#D8B978] text-[#090B1A] shadow-[0_0_16px_rgba(216,185,120,0.35)]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Stage Row: Kalpavriksha Sanctuary Showcase + Skill & Island Crystal Pillars */}
      <div
        className={`${
          mobileTab === 'overview' ? 'grid' : 'hidden sm:grid'
        } relative z-10 gap-6 lg:grid-cols-[1.05fr_1.35fr]`}
      >
        <Kalpavriksha />

        <section className="yukti-hud-frame flex flex-col justify-between rounded-3xl border border-[#D8B978]/40 bg-[#0B0E24]/78 p-6 shadow-[0_24px_60px_rgba(3,5,20,0.68)] backdrop-blur-xl">
          <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D8B978]/45 bg-[#D8B978]/15">
                <Flower2 className="h-4 w-4 text-[#D8B978]" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-xl font-semibold uppercase tracking-wide text-[#EFE4C8]">
                  Skill &amp; Island Progress
                </h2>
                <p className="text-xs italic text-slate-300">
                  Growth across Memory, Emotion, Logic, Focus, and Creativity
                </p>
              </div>
            </div>
            <Sparkles className="h-4 w-4 text-[#D8B978]" aria-hidden="true" />
          </div>

          <CrystalProgressChart data={islandChartData} />
        </section>
      </div>

      {/* Island-wise progress & crystal vault */}
      <section
        className={`${
          mobileTab === 'realms' ? 'block' : 'hidden sm:block'
        } relative z-10 space-y-4`}
      >
        <h2 className="text-xl font-semibold text-white">
          Elemental Realms &amp; Crystal Vault
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {ISLANDS.map((island) => {
            const hasCrystal = Boolean(crystalsAwardedByGame[island.gameId]);
            const restoration = getRealmRestoration(island.slug, {
              sessions,
              crystalsAwardedByGame,
              mindfulnessSessions,
              emotionalCheckins,
            });
            const gameTitle = GAMES[island.gameId]?.title ?? island.subtitle;
            return (
              <FlowLink
                key={island.slug}
                href={`/island/${island.slug}`}
                flowLabel={`Entering ${gameTitle}`}
                accentHex={island.accentHex}
                className="yukti-glass flex flex-col items-center justify-between gap-3 rounded-2xl p-5 text-center transition hover:-translate-y-1 hover:border-[#D8B978]/50 hover:shadow-[0_12px_32px_rgba(216,185,120,0.16)]"
              >
                <div className={hasCrystal ? 'opacity-100' : 'opacity-35 grayscale'}>
                  <Crystal size={64} colorHex={island.accentHex} />
                </div>
                <div className="w-full space-y-1.5">
                  <p className="text-sm font-semibold text-white">{island.name}</p>
                  <p className="text-xs text-slate-300">{island.subtitle}</p>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(4, restoration.restorationPct)}%`,
                        backgroundColor: island.accentHex,
                      }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-300">
                    {restoration.restorationPct}% restored · {restoration.label}
                  </p>
                </div>
              </FlowLink>
            );
          })}
        </div>
      </section>

      {/* Badges & Recent History */}
      <div
        className={`${
          mobileTab === 'history' ? 'grid' : 'hidden sm:grid'
        } relative z-10 gap-6 lg:grid-cols-2`}
      >
        <section className="yukti-hud-frame yukti-glass space-y-4 rounded-3xl p-6">
          <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">
              Achievements ({unlockedCount}/{achievements.length})
            </h2>
            <Trophy className="h-5 w-5 text-[#D8B978]" aria-hidden="true" />
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {achievements.map((badge) => {
              const unlocked = Boolean(badge.unlockedAt);
              const prog = getBadgeProgress(badge.id, {
                sessions,
                exploredCount: exploredIslands.length,
                crystals,
                mindfulnessCount,
                emotionalCheckins,
                bestStreak: Math.max(longestStreak, streakDays),
              });
              return (
                <li
                  key={badge.id}
                  className={`flex flex-col justify-between rounded-xl border p-3.5 ${
                    unlocked
                      ? 'border-[#D8B978]/50 bg-[#D8B978]/10'
                      : 'border-white/10 bg-[#090B1A]/55'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Award
                          className={`h-4 w-4 shrink-0 ${
                            unlocked ? 'text-[#D8B978]' : 'text-slate-500'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="text-sm font-semibold text-white">
                          {badge.title}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-[#EFE4C8]/85">
                        {prog.current}/{prog.target}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300">{badge.description}</p>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        unlocked
                          ? 'bg-gradient-to-r from-emerald-400 to-[#D8B978]'
                          : 'bg-[#D8B978]/65'
                      }`}
                      style={{ width: `${Math.max(unlocked ? 100 : 6, prog.pct)}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="yukti-hud-frame yukti-glass space-y-4 rounded-3xl p-6">
          <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />
          <h2 className="text-xl font-semibold text-white">Recent Activity</h2>
          {sessions.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#090B1A]/50 p-6 text-center">
              <p className="text-sm text-slate-300">
                No completed island sessions yet. Enter the World Map to collect your
                first crystal.
              </p>
              <FlowLink
                href="/world"
                flowLabel="Entering Panchabhoomi"
                className="mt-4 inline-flex min-h-10 items-center rounded-full bg-[#D8B978] px-5 py-2 text-xs font-bold text-[#090B1A] transition hover:bg-[#EFE4C8]"
              >
                Explore Islands
              </FlowLink>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {sessions.slice(0, 6).map((session) => {
                const game = getGameById(session.gameId);
                const gameTitle = game?.title ?? session.title ?? session.gameId;
                const replayHref = game
                  ? `/play/${session.gameId}?difficulty=${session.difficulty}`
                  : `/island/${session.islandSlug}/${session.gameId}`;
                const island = ISLANDS.find((i) => i.slug === session.islandSlug);
                return (
                  <li
                    key={session.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#090B1A]/60 px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-white">{gameTitle}</p>
                      <p className="text-xs capitalize text-slate-400">
                        {session.islandSlug} · {session.difficulty} · {session.durationSeconds}s
                        {session.attempts ? ` · ${session.attempts} att` : ''}
                        {session.avgResponseTimeMs
                          ? ` · ${session.avgResponseTimeMs} ms`
                          : ''}
                        {' · '}
                        <span className="normal-case text-slate-300">
                          {formatSessionTimestamp(session.completedAt)}
                        </span>
                      </p>
                      {session.cognitiveSkill ? (
                        <p className="text-[11px] text-slate-400">
                          Skill: {session.cognitiveSkill}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3 py-0.5 text-xs font-semibold text-emerald-200">
                        {session.accuracy !== undefined
                          ? `${session.accuracy}%`
                          : `Score ${session.score}`}
                      </span>
                      <FlowLink
                        href={replayHref}
                        flowLabel={`Replaying ${gameTitle}`}
                        accentHex={island?.accentHex}
                        className="inline-flex min-h-7 items-center gap-1 rounded-full border border-[#D8B978]/40 bg-[#D8B978]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#EFE4C8] transition hover:bg-[#D8B978]/25"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        Play Again
                      </FlowLink>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <BaselineComparisonPanel />

      <ImpactPanel />

      {/* Calm Footer Mantra Pill matching Reference */}
      <div className="relative z-10 flex justify-start pt-1">
        <FlowLink
          href="/shanti"
          flowLabel="Entering Shanti Sthal"
          accentHex="#2DD4BF"
          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#090B1A]/75 px-4 py-1.5 font-serif text-xs italic text-[#EFE4C8] backdrop-blur-md transition hover:border-[#D8B978]/50 hover:text-white"
        >
          <Wind className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
          Breathe. Balance. Grow.
        </FlowLink>
      </div>

      <SeekerAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
}
