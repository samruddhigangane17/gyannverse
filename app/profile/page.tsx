'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  Cloud,
  Compass,
  Download,
  Flame,
  Gem,
  HardDriveDownload,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  TreePine,
  Upload,
  UserRound,
  Volume2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { SeekerAuthModal } from '@/components/auth/SeekerAuthModal';
import { useHydrated } from '@/components/games/useHydrated';
import { FlowLink } from '@/components/layout/FlowLink';
import { useOfflineStatus } from '@/components/pwa/OfflineManager';
import { playCrystalChime, setMasterVolume } from '@/lib/audio/soundEffects';
import { ISLANDS } from '@/lib/data/islands';
import {
  exportSanctuaryBackup,
  generateWeeklyReflectionMarkdown,
  getSavedSupabaseSession,
  importSanctuaryBackup,
  isSupabaseConfigured,
  pullSanctuaryFromCloud,
  pushSanctuaryToCloud,
  supabaseSignInAndSync,
  supabaseSignOut,
  supabaseSignUpWithEmail,
  type SupabaseAuthSession,
} from '@/lib/supabase/syncAdapter';
import {
  getKalpavrikshaStage,
  getLocalDateKey,
  useAppStore,
} from '@/store/useAppStore';
import type { Difficulty, IslandSlug, UserSettings } from '@/types';

const TOGGLES = [
  {
    key: 'soundEnabled',
    label: 'Sound & Chimes',
    description: 'Gentle harmonic cues on island focus, crystals, and transitions.',
  },
  {
    key: 'reducedMotion',
    label: 'Reduce Motion',
    description: 'Simplifies camera glides, parallax, and particle drift.',
  },
  {
    key: 'untimedMode',
    label: 'Untimed Mode',
    description: 'Play challenges at a calm pace without countdown pressure.',
  },
  {
    key: 'highContrast',
    label: 'High-Contrast Typography',
    description: 'Increases panel opacity, borders, and text brightness.',
  },
] as const;

const DIFFICULTIES: { value: Difficulty; label: string; hint: string }[] = [
  { value: 'easy', label: 'Easy', hint: 'Relaxed pace' },
  { value: 'medium', label: 'Medium', hint: 'Balanced flow' },
  { value: 'hard', label: 'Hard', hint: 'Deep focus' },
];

export default function ProfilePage() {
  const hydrated = useHydrated();
  const { isOnline, swReady, pack, downloadFullOfflinePack } = useOfflineStatus();
  const settings = useAppStore((s) => s.settings);
  const crystals = useAppStore((s) => s.crystals);
  const streakDays = useAppStore((s) => s.streakDays);
  const sessions = useAppStore((s) => s.sessions);
  const mindfulnessCount = useAppStore((s) => s.mindfulnessCount);
  const mindfulnessSeconds = useAppStore((s) => s.mindfulnessSeconds);
  const achievements = useAppStore((s) => s.achievements);
  const update = useAppStore((s) => s.updateSettings);
  const reset = useAppStore((s) => s.resetDemoData);

  const [confirming, setConfirming] = useState(false);
  const [status, setStatus] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [cloudEmail, setCloudEmail] = useState('');
  const [cloudPassword, setCloudPassword] = useState('');
  const [cloudSession, setCloudSession] = useState<SupabaseAuthSession | null>(() =>
    typeof window !== 'undefined' ? getSavedSupabaseSession() : null
  );
  const [cloudStatus, setCloudStatus] = useState('');
  const [cloudBusy, setCloudBusy] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  function applySettings(patch: Partial<UserSettings>, notice = 'Preferences saved') {
    update(patch);
    setSavedNotice(notice);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setSavedNotice('');
    }, 2200);
  }

  if (!hydrated) {
    return (
      <div className="yukti-glass rounded-3xl p-8 text-sm text-slate-300">
        Loading sanctuary settings…
      </div>
    );
  }

  const kalpaStage = getKalpavrikshaStage({
    crystals,
    sessions,
    mindfulnessCount,
  });
  const unlockedBadges = achievements.filter((a) => Boolean(a.unlockedAt));
  const soundVolume = settings.soundVolume ?? 0.7;
  const guardian = ISLANDS.find((i) => i.slug === settings.guardianElement);
  const seekerDisplayName = settings.seekerName?.trim() || 'Cosmic Seeker';

  return (
    <div className="relative mx-auto max-w-6xl space-y-6 pb-8">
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
          className="object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,9,26,0.78)_0%,rgba(10,12,34,0.68)_48%,rgba(6,8,22,0.88)_100%)]" />
      </div>

      {/* Header Row */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-1">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#D8B978]">
            Seeker Sanctuary · Yukti
          </p>
          <h1 className="mt-1 bg-gradient-to-b from-[#FFF6DC] via-[#E5C682] to-[#B0843F] bg-clip-text text-3xl font-semibold text-transparent sm:text-4xl">
            Profile &amp; Sanctuary Preferences
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {savedNotice ? (
            <span
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-950/60 px-3.5 py-1.5 text-xs font-medium text-emerald-200 backdrop-blur-md"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {savedNotice}
            </span>
          ) : null}

          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#D8B978]/50 bg-[#D8B978]/15 px-4 py-2 text-xs font-semibold text-[#EFE4C8] transition hover:bg-[#D8B978]/25"
          >
            <UserRound className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
            Sign In / Switch User
          </button>

          <FlowLink
            href="/world"
            flowLabel="Entering Panchabhoomi"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 bg-[#090B1A]/75 px-4 py-2 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:border-[#D8B978]/50 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978]/70"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Return to World Map
          </FlowLink>
        </div>
      </header>

      <div className="relative z-10 grid gap-6 lg:grid-cols-[0.92fr_1.18fr] lg:items-start">
        {/* Left Column: Seeker Identity & Journey Crest */}
        <section className="yukti-hud-frame space-y-5 rounded-3xl border border-[#D8B978]/35 bg-[#0A0D24]/82 p-6 shadow-[0_24px_60px_rgba(3,5,20,0.72)] backdrop-blur-xl sm:p-7">
          <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />

          <div className="flex items-center gap-4">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#D8B978]/55 bg-gradient-to-br from-[#231C48] to-[#0B0E26]"
              style={
                guardian
                  ? {
                      borderColor: `${guardian.accentHex}99`,
                      boxShadow: `0 0 24px ${guardian.accentHex}33`,
                    }
                  : undefined
              }
            >
              <UserRound
                className="h-7 w-7 text-[#EFE4C8]"
                style={guardian ? { color: guardian.accentHex } : undefined}
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D8B978]">
                {kalpaStage.label}
              </p>
              <h2 className="truncate text-xl font-semibold text-white">
                {seekerDisplayName}
              </h2>
              <p className="text-xs text-slate-400">
                {guardian
                  ? `${guardian.name} (${guardian.elementLabel}) companion crest`
                  : 'Choose a guiding element below'}
              </p>
            </div>
          </div>

          {/* Optional Display Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="seeker-name"
              className="text-xs font-semibold uppercase tracking-widest text-slate-300"
            >
              Traveler Name (Optional)
            </label>
            <input
              id="seeker-name"
              type="text"
              maxLength={32}
              value={settings.seekerName ?? ''}
              placeholder="Cosmic Seeker"
              onChange={(e) => applySettings({ seekerName: e.target.value })}
              className="w-full rounded-2xl border border-white/15 bg-[#07091A]/75 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 transition focus:border-[#D8B978]/70 focus:outline-none focus:ring-2 focus:ring-[#D8B978]/35"
            />
          </div>

          {/* Guardian Element Picker */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-300">
              Guardian Element Crest
            </p>
            <div
              className="flex flex-wrap gap-2"
              role="radiogroup"
              aria-label="Guardian element"
            >
              {ISLANDS.map((island) => {
                const selected = settings.guardianElement === island.slug;
                return (
                  <button
                    key={island.slug}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() =>
                      applySettings({
                        guardianElement: selected ? undefined : (island.slug as IslandSlug),
                      })
                    }
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978]/70 ${
                      selected
                        ? 'border-[#D8B978] bg-[#D8B978]/20 text-white'
                        : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: island.accentHex }}
                      aria-hidden="true"
                    />
                    {island.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Journey Snapshot Stats */}
          <div className="grid grid-cols-3 gap-2.5 border-t border-white/10 pt-4 text-center">
            <div className="rounded-2xl border border-white/10 bg-[#07091A]/65 p-3">
              <Gem className="mx-auto h-4 w-4 text-sky-300" aria-hidden="true" />
              <p className="mt-1 text-lg font-bold text-white">{crystals}/5</p>
              <p className="text-[11px] text-slate-400">Crystals</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#07091A]/65 p-3">
              <Flame className="mx-auto h-4 w-4 text-amber-300" aria-hidden="true" />
              <p className="mt-1 text-lg font-bold text-white">{streakDays}d</p>
              <p className="text-[11px] text-slate-400">Streak</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#07091A]/65 p-3">
              <TreePine className="mx-auto h-4 w-4 text-emerald-300" aria-hidden="true" />
              <p className="mt-1 text-lg font-bold text-white">
                {kalpaStage.stage}/5
              </p>
              <p className="text-[11px] text-slate-400">Kalpavriksha</p>
            </div>
          </div>

          {/* Unlocked Achievements Preview */}
          <div className="space-y-2 border-t border-white/10 pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-widest text-[#D8B978]">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                Badges ({unlockedBadges.length}/{achievements.length})
              </span>
              <FlowLink
                href="/dashboard"
                flowLabel="Opening Your Journey"
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-[#EFE4C8]"
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                Full Dashboard
              </FlowLink>
            </div>
            {unlockedBadges.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {unlockedBadges.map((b) => (
                  <span
                    key={b.id}
                    className="inline-flex items-center gap-1 rounded-full border border-[#D8B978]/40 bg-[#D8B978]/12 px-2.5 py-1 text-[11px] font-medium text-[#EFE4C8]"
                  >
                    <Sparkles className="h-3 w-3 text-[#D8B978]" aria-hidden="true" />
                    {b.title}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                Complete any island game or Shanti Sthal pause to awaken your first badge.
              </p>
            )}
          </div>
        </section>

        {/* Right Column: Comfort, Audio & Accessibility Preferences */}
        <section className="yukti-hud-frame space-y-6 rounded-3xl border border-[#D8B978]/35 bg-[#0A0D24]/82 p-6 shadow-[0_24px_60px_rgba(3,5,20,0.72)] backdrop-blur-xl sm:p-7">
          <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#D8B978]">
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              Comfort &amp; Sensory Options
            </div>
            <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#07091A]/70">
              {TOGGLES.map((item) => {
                const active = settings[item.key];
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">{item.label}</p>
                      <p className="text-xs text-slate-400">{item.description}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={active}
                      aria-label={item.label}
                      onClick={() => applySettings({ [item.key]: !active })}
                      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978]/75 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090B1A] ${
                        active
                          ? 'border-[#D8B978] bg-[#D8B978]/35'
                          : 'border-white/20 bg-white/10'
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 rounded-full transition-transform ${
                          active
                            ? 'translate-x-6 bg-[#D8B978] shadow-[0_0_12px_rgba(216,185,120,0.8)]'
                            : 'translate-x-1 bg-slate-300'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}

              {/* Audio Volume Slider + Test Chime */}
              <div className="space-y-2 px-4 py-3.5 sm:px-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <label
                      htmlFor="sound-volume"
                      className="text-sm font-semibold text-white"
                    >
                      Chime Volume
                    </label>
                    <p className="text-xs text-slate-400">
                      Controls loudness across UI chimes and game feedback.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-[#EFE4C8]">
                      {Math.round(soundVolume * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setMasterVolume(soundVolume);
                        playCrystalChime(true);
                      }}
                      className="rounded-full border border-[#D8B978]/45 bg-[#D8B978]/15 px-3 py-1 text-[11px] font-semibold text-[#EFE4C8] transition hover:bg-[#D8B978]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978]/70"
                    >
                      Test Chime
                    </button>
                  </div>
                </div>
                <input
                  id="sound-volume"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={Math.round(soundVolume * 100)}
                  onChange={(e) => {
                    const nextVol = Number(e.target.value) / 100;
                    setMasterVolume(nextVol);
                    applySettings({ soundVolume: nextVol });
                  }}
                  aria-label="Chime volume percentage"
                  className="h-1.5 w-full cursor-pointer accent-[#D8B978]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3 border-t border-white/10 pt-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#D8B978]">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Default Challenge Pace
            </div>
            <div
              className="grid gap-2.5 sm:grid-cols-3"
              role="radiogroup"
              aria-label="Default difficulty"
            >
              {DIFFICULTIES.map((tier) => {
                const selected = settings.difficulty === tier.value;
                return (
                  <button
                    key={tier.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => applySettings({ difficulty: tier.value })}
                    className={`flex flex-col items-start rounded-2xl border px-4 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978]/75 ${
                      selected
                        ? 'border-[#D8B978] bg-[#D8B978]/15 text-white shadow-[0_0_20px_rgba(216,185,120,0.18)]'
                        : 'border-white/15 bg-[#07091A]/65 text-slate-300 hover:border-white/30 hover:bg-white/5'
                    }`}
                  >
                    <span className="text-sm font-semibold">{tier.label}</span>
                    <span className="text-xs text-slate-400">{tier.hint}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 border-t border-white/10 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                Session Storage &amp; Cross-Device Backup
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#07091A]/70 px-2.5 py-0.5 text-[11px] text-slate-300">
                <Cloud className="h-3 w-3 text-[#D8B978]" aria-hidden="true" />
                {isSupabaseConfigured() ? 'Supabase Cloud Ready' : 'Local Device Mode'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const payload = exportSanctuaryBackup();
                  const blob = new Blob([JSON.stringify(payload, null, 2)], {
                    type: 'application/json',
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `yukti-sanctuary-backup-${getLocalDateKey()}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                  setStatus('Sanctuary backup downloaded.');
                }}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#D8B978]/45 bg-[#D8B978]/12 px-4 py-2 text-xs font-semibold text-[#EFE4C8] transition hover:bg-[#D8B978]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978]/70"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Export Backup (.json)
              </button>

              <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#D8B978]/45 hover:bg-white/10 focus-within:ring-2 focus-within:ring-[#D8B978]/70">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Restore Backup</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      const res = importSanctuaryBackup(String(reader.result ?? ''));
                      if (res.ok) {
                        void useAppStore.persist.rehydrate();
                        setStatus('Sanctuary progress restored.');
                      } else {
                        setStatus(res.error ?? 'Could not restore backup.');
                      }
                    };
                    reader.readAsText(file);
                    e.target.value = '';
                  }}
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  const md = generateWeeklyReflectionMarkdown({
                    seekerName: settings.seekerName,
                    crystals,
                    streakDays,
                    mindfulnessCount,
                    mindfulnessSeconds,
                    sessions,
                    achievements,
                  });
                  const blob = new Blob([md], { type: 'text/markdown' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `yukti-weekly-reflection-${getLocalDateKey()}.md`;
                  a.click();
                  URL.revokeObjectURL(url);
                  setStatus('Weekly reflection summary downloaded.');
                }}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-teal-400/45 bg-teal-950/35 px-4 py-2 text-xs font-semibold text-teal-100 transition hover:bg-teal-900/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978]/70"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Weekly Reflection (.md)
              </button>

              {confirming ? (
                <>
                  <button
                    type="button"
                    className="inline-flex min-h-10 items-center gap-2 rounded-full border border-rose-400/60 bg-rose-950/50 px-5 py-2 text-xs font-semibold text-rose-100 transition hover:bg-rose-900/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300/70"
                    onClick={() => {
                      reset();
                      setConfirming(false);
                      setStatus('Demo data cleared across all activities.');
                    }}
                  >
                    Yes, erase progress and settings
                  </button>
                  <button
                    type="button"
                    className="inline-flex min-h-10 items-center rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978]/70"
                    onClick={() => setConfirming(false)}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-rose-300/45 hover:bg-rose-950/30 hover:text-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978]/70"
                  onClick={() => {
                    setConfirming(true);
                    setStatus('');
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset demo data
                </button>
              )}
            </div>
            {status ? (
              <p aria-live="polite" className="text-xs font-medium text-teal-200">
                {status}
              </p>
            ) : (
              <p aria-live="polite" className="sr-only" />
            )}

            {/* Supabase Multi-Device Cloud Sync (shown only when configured) */}
            {isSupabaseConfigured() ? (
              <div className="mt-4 rounded-2xl border border-white/10 bg-[#07091A]/70 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#D8B978]">
                    Multi-Device Cloud Sync
                  </p>
                  <span className="text-[11px] text-slate-400">
                    {cloudSession ? `Signed in as ${cloudSession.email}` : 'Guest Session'}
                  </span>
                </div>
                {cloudSession ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={cloudBusy}
                      onClick={async () => {
                        setCloudBusy(true);
                        const res = await pushSanctuaryToCloud(cloudSession);
                        if (res.session) setCloudSession(res.session);
                        setCloudStatus(res.message);
                        setCloudBusy(false);
                      }}
                      className="inline-flex min-h-9 items-center rounded-full bg-[#D8B978] px-4 py-1.5 text-xs font-bold text-[#090B1A] hover:bg-[#EFE4C8] disabled:opacity-50"
                    >
                      Push Local Progress
                    </button>
                    <button
                      type="button"
                      disabled={cloudBusy}
                      onClick={async () => {
                        setCloudBusy(true);
                        const res = await pullSanctuaryFromCloud(cloudSession);
                        if (res.session) setCloudSession(res.session);
                        if (res.ok && res.hasData) {
                          void useAppStore.persist.rehydrate();
                        }
                        setCloudStatus(res.message);
                        setCloudBusy(false);
                      }}
                      className="inline-flex min-h-9 items-center rounded-full border border-white/20 px-4 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-50"
                    >
                      Pull From Cloud
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        supabaseSignOut();
                        setCloudSession(null);
                        setCloudStatus('Signed out cleanly. Local progress kept.');
                      }}
                      className="inline-flex min-h-9 items-center rounded-full border border-white/15 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        type="email"
                        value={cloudEmail}
                        onChange={(e) => setCloudEmail(e.target.value)}
                        placeholder="Email address"
                        aria-label="Cloud sync email"
                        className="rounded-xl border border-white/15 bg-[#050714] px-3 py-2 text-xs text-white placeholder:text-slate-500"
                      />
                      <input
                        type="password"
                        value={cloudPassword}
                        onChange={(e) => setCloudPassword(e.target.value)}
                        placeholder="Password (min 6 chars)"
                        aria-label="Cloud sync password"
                        className="rounded-xl border border-white/15 bg-[#050714] px-3 py-2 text-xs text-white placeholder:text-slate-500"
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={cloudBusy || !cloudEmail || cloudPassword.length < 6}
                        onClick={async () => {
                          setCloudBusy(true);
                          const hasLocal =
                            crystals > 0 || sessions.length > 0 || mindfulnessCount > 0;
                          const res = await supabaseSignInAndSync(
                            cloudEmail,
                            cloudPassword,
                            hasLocal
                          );
                          if (res.session) setCloudSession(res.session);
                          if (res.rehydrate) {
                            void useAppStore.persist.rehydrate();
                          }
                          setCloudStatus(res.message);
                          setCloudBusy(false);
                        }}
                        className="inline-flex min-h-9 items-center rounded-full bg-[#D8B978] px-4 py-1.5 text-xs font-bold text-[#090B1A] hover:bg-[#EFE4C8] disabled:opacity-50"
                      >
                        Sign In &amp; Sync
                      </button>
                      <button
                        type="button"
                        disabled={cloudBusy || !cloudEmail || cloudPassword.length < 6}
                        onClick={async () => {
                          setCloudBusy(true);
                          const res = await supabaseSignUpWithEmail(cloudEmail, cloudPassword);
                          if (res.session) setCloudSession(res.session);
                          setCloudStatus(res.message);
                          setCloudBusy(false);
                        }}
                        className="inline-flex min-h-9 items-center rounded-full border border-white/20 px-4 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-50"
                      >
                        Create Cloud Account
                      </button>
                    </div>
                  </div>
                )}
                {cloudStatus ? (
                  <p aria-live="polite" className="text-xs text-teal-200">
                    {cloudStatus}
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#07091A]/70 p-4 text-xs text-slate-300">
                <span>
                  Per-user accounts save separate Dashboards on this device right away.
                </span>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="inline-flex min-h-8 items-center rounded-full border border-[#D8B978]/45 bg-[#D8B978]/15 px-3 py-1 text-xs font-semibold text-[#EFE4C8] hover:bg-[#D8B978]/25"
                >
                  Open Account Switcher
                </button>
              </div>
            )}

            {/* Offline Mode & Pre-Download */}
            <div className="mt-4 rounded-2xl border border-cyan-300/25 bg-[#07091A]/75 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-cyan-200">
                  {isOnline ? (
                    <Wifi className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                  ) : (
                    <WifiOff className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                  )}
                  Offline Access &amp; App Cache
                </p>
                <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-slate-200">
                  {swReady ? 'Offline Shell Cached' : 'Preparing Offline Cache…'}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                Core realms, primary games, Dashboard, and your local save data work even
                without internet. Pre-cache all bonus lantern games and meditation audio
                before traveling or switching off Wi-Fi.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={!swReady || !isOnline || pack.downloading}
                  onClick={downloadFullOfflinePack}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-cyan-300/45 bg-cyan-400/15 px-4 py-1.5 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-400/25 disabled:opacity-50"
                >
                  <HardDriveDownload className="h-3.5 w-3.5" aria-hidden="true" />
                  {pack.downloading
                    ? `Caching Full Pack (${pack.done}/${pack.total || '…'})`
                    : pack.ready
                    ? 'Full Offline Pack Ready ✓'
                    : 'Download Full Offline Pack'}
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
      <SeekerAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
}
