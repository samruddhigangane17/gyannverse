'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { Compass, Flame, Gem, Sparkles, UserRound, Volume2, VolumeX } from 'lucide-react';
import { SeekerAuthModal } from '@/components/auth/SeekerAuthModal';
import { useHydrated } from '@/components/games/useHydrated';
import { OfflineProvider } from '@/components/pwa/OfflineManager';
import { YuktiTourProvider, useYuktiTour } from '@/components/tour/YuktiGuidedTour';
import { setMasterVolume } from '@/lib/audio/soundEffects';
import { GUEST_USER_ID } from '@/lib/auth/seekerAccounts';
import { useAppStore } from '@/store/useAppStore';
import { RouteFlowProvider, useRouteFlow } from './RouteFlowProvider';

const NAV_LINKS = [
  { href: '/world', label: 'World Map' },
  { href: '/assessment', label: 'Assessment' },
  { href: '/emotion-ocean', label: 'Emotion Ocean' },
  { href: '/shanti', label: 'Shanti Sthal' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/science', label: 'Science' },
  { href: '/codex', label: 'Codex' },
  { href: '/profile', label: 'Profile' },
] as const;

function AppShellInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const { handleFlowLinkClick } = useRouteFlow();
  const { openWelcome } = useYuktiTour();
  const crystals = useAppStore((s) => s.crystals);
  const streakDays = useAppStore((s) => s.streakDays);
  const activeUserId = useAppStore((s) => s.activeUserId);
  const seekerName = useAppStore((s) => s.settings.seekerName);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const soundVolume = useAppStore((s) => s.settings.soundVolume ?? 0.7);
  const highContrast = useAppStore((s) => s.settings.highContrast ?? false);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const accountBadgeLabel =
    activeUserId !== GUEST_USER_ID && seekerName?.trim()
      ? seekerName.trim()
      : seekerName?.trim() || 'Sign In';

  useEffect(() => {
    setMasterVolume(soundVolume);
  }, [soundVolume]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (hydrated && highContrast) {
      document.documentElement.setAttribute('data-high-contrast', 'true');
    } else {
      document.documentElement.removeAttribute('data-high-contrast');
    }
  }, [hydrated, highContrast]);

  const isLanding = pathname === '/';
  const isStory = pathname === '/story';
  const hideDefaultHeader = isLanding || isStory;
  const isWorld = pathname === '/world';
  const isShanti = pathname === '/shanti';
  const isIslandOverview = /^\/island\/[^/]+$/.test(pathname);
  const isImmersiveRoute =
    isLanding || isStory || isWorld || isShanti || isIslandOverview;

  return (
    <div className="min-h-screen flex flex-col yukti-sky text-slate-100">
      {!hideDefaultHeader && (
        <header
          className={
            isWorld || isShanti || isIslandOverview
              ? 'fixed top-0 inset-x-0 z-40 bg-gradient-to-b from-[#090B1A]/75 to-transparent'
              : 'sticky top-0 z-40 border-b border-[#9386B8]/20 bg-[#090B1A]/75 backdrop-blur-xl'
          }
        >
          <a
            href="#main-content"
            className="visually-hidden focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[#D8B978] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#090B1A]"
          >
            Skip to main content
          </a>
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-6 sm:py-3">
            <div className="flex items-center justify-between gap-2">
              <Link
                href="/"
                onClick={(e) => handleFlowLinkClick(e, '/')}
                className="inline-flex items-center gap-2 text-base font-semibold tracking-[0.24em] text-[#D8B978] [font-family:var(--font-display),Georgia,serif] sm:text-lg sm:tracking-[0.28em]"
              >
                <Sparkles className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
                YUKTI
              </Link>

              {hydrated ? (
                <div className="flex items-center gap-1.5 sm:hidden">
                  <Link
                    href="/dashboard"
                    onClick={(e) => handleFlowLinkClick(e, '/dashboard')}
                    aria-label={`${crystals} crystals collected`}
                    className="inline-flex items-center gap-1 rounded-full border border-sky-400/30 bg-[#090B1A]/75 px-2.5 py-1 text-[11px] font-semibold text-sky-200 backdrop-blur"
                  >
                    <Gem className="h-3 w-3 text-sky-300" aria-hidden="true" />
                    {crystals}
                  </Link>
                  <span
                    aria-label={`${streakDays} day streak`}
                    className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-[#090B1A]/75 px-2 py-1 text-[11px] font-semibold text-amber-200 backdrop-blur"
                  >
                    <Flame className="h-3 w-3 text-amber-300" aria-hidden="true" />
                    {streakDays}d
                  </span>
                  <button
                    type="button"
                    onClick={openWelcome}
                    aria-label="Open interactive demo and guided tour"
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-cyan-300/35 bg-[#090B1A]/75 px-2 text-[11px] font-semibold text-cyan-100 backdrop-blur hover:bg-cyan-400/20"
                  >
                    <Compass className="h-3 w-3 text-cyan-300" aria-hidden="true" />
                    <span>Tour</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    aria-label="Sign in or switch traveler account"
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-[#D8B978]/45 bg-[#090B1A]/75 px-2.5 text-[11px] font-semibold text-[#EFE4C8] backdrop-blur hover:bg-[#D8B978]/20"
                  >
                    <UserRound className="h-3 w-3 text-[#D8B978]" aria-hidden="true" />
                    <span className="max-w-[70px] truncate">{accountBadgeLabel}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSettings({ soundEnabled: !soundEnabled })}
                    aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                    aria-pressed={soundEnabled}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#090B1A]/75 text-slate-300 backdrop-blur hover:bg-white/10 hover:text-white"
                  >
                    {soundEnabled ? (
                      <Volume2 className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              ) : null}
            </div>

            <nav
              aria-label="Primary"
              className="flex min-w-0 max-w-full items-center justify-center gap-1.5 sm:justify-end sm:gap-2"
            >
              <ul className="flex w-full max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-[#9386B8]/25 bg-[#090B1A]/70 px-1 py-1 backdrop-blur-md sm:w-auto sm:justify-start sm:gap-0.5 sm:px-1.5">
                {NAV_LINKS.map((item) => {
                  const active =
                    pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <li key={item.href} className="shrink-0">
                      <Link
                        href={item.href}
                        onClick={(e) => handleFlowLinkClick(e, item.href)}
                        aria-current={active ? 'page' : undefined}
                        className={`inline-flex min-h-8 items-center whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-medium transition-colors sm:min-h-8 sm:px-2.5 sm:text-xs ${
                          active
                            ? 'border border-[#D8B978]/60 bg-[#D8B978]/15 text-[#EFE4C8]'
                            : 'text-slate-200 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>

              {hydrated ? (
                <div className="hidden items-center gap-2 sm:flex">
                  <Link
                    href="/dashboard"
                    onClick={(e) => handleFlowLinkClick(e, '/dashboard')}
                    aria-label={`${crystals} crystals collected`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-[#090B1A]/65 px-3 py-1.5 text-xs font-semibold text-sky-200 backdrop-blur hover:bg-sky-400/20"
                  >
                    <Gem className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                    {crystals}
                  </Link>
                  <span
                    aria-label={`${streakDays} day streak`}
                    className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-[#090B1A]/65 px-2.5 py-1.5 text-xs font-semibold text-amber-200 backdrop-blur"
                  >
                    <Flame className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                    {streakDays}d
                  </span>
                  <button
                    type="button"
                    onClick={openWelcome}
                    aria-label="Open interactive demo and guided tour"
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-cyan-300/35 bg-[#090B1A]/75 px-2 text-[11px] font-semibold text-cyan-100 backdrop-blur hover:bg-cyan-400/20"
                  >
                    <Compass className="h-3 w-3 text-cyan-300" aria-hidden="true" />
                    <span>Tour</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    aria-label="Sign in or switch traveler account"
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#D8B978]/45 bg-[#090B1A]/70 px-3 text-xs font-semibold text-[#EFE4C8] backdrop-blur transition hover:border-[#D8B978] hover:bg-[#D8B978]/20"
                  >
                    <UserRound className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
                    <span className="max-w-[96px] truncate">{accountBadgeLabel}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSettings({ soundEnabled: !soundEnabled })}
                    aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                    aria-pressed={soundEnabled}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#090B1A]/65 text-slate-300 backdrop-blur hover:bg-white/10 hover:text-white"
                  >
                    {soundEnabled ? (
                      <Volume2 className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              ) : null}
            </nav>
          </div>
        </header>
      )}

      <main
        id="main-content"
        tabIndex={-1}
        className={
          isImmersiveRoute
            ? 'w-full flex-1 min-h-0'
            : 'yukti-page-reveal mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6'
        }
      >
        {children}
      </main>
      <SeekerAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <OfflineProvider>
      <RouteFlowProvider>
        <YuktiTourProvider>
          <AppShellInner>{children}</AppShellInner>
        </YuktiTourProvider>
      </RouteFlowProvider>
    </OfflineProvider>
  );
}
