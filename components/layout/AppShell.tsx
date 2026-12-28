'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { Flame, Gem, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useHydrated } from '@/components/games/useHydrated';
import { useAppStore } from '@/store/useAppStore';
import { RouteFlowProvider, useRouteFlow } from './RouteFlowProvider';

const NAV_LINKS = [
  { href: '/world', label: 'World Map' },
  { href: '/shanti', label: 'Shanti Sthal' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/profile', label: 'Profile' },
] as const;

function AppShellInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const { handleFlowLinkClick } = useRouteFlow();
  const crystals = useAppStore((s) => s.crystals);
  const streakDays = useAppStore((s) => s.streakDays);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const updateSettings = useAppStore((s) => s.updateSettings);

  const isLanding = pathname === '/';
  const isStory = pathname === '/story';
  const hideDefaultHeader = isLanding || isStory;
  const isWorld = pathname === '/world';
  const isShanti = pathname === '/shanti';
  const isImmersiveRoute = isLanding || isStory || isWorld || isShanti;

  return (
    <div className="min-h-screen flex flex-col yukti-sky text-slate-100">
      {!hideDefaultHeader && (
        <header
          className={
            isWorld || isShanti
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
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <Link
              href="/"
              onClick={(e) => handleFlowLinkClick(e, '/')}
              className="inline-flex items-center gap-2 text-lg font-semibold tracking-[0.28em] text-[#D8B978] [font-family:var(--font-display),Georgia,serif]"
            >
              <Sparkles className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
              YUKTI
            </Link>

            <nav aria-label="Primary" className="flex flex-wrap items-center gap-1.5 sm:gap-3">
              <ul className="flex flex-wrap items-center gap-1 rounded-full border border-[#9386B8]/25 bg-[#090B1A]/65 px-1.5 py-1 backdrop-blur-md sm:gap-1.5">
                {NAV_LINKS.map((item) => {
                  const active =
                    pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={(e) => handleFlowLinkClick(e, item.href)}
                        aria-current={active ? 'page' : undefined}
                        className={`inline-flex min-h-9 items-center rounded-full px-3.5 py-1 text-xs font-medium transition-colors sm:text-sm ${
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
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <RouteFlowProvider>
      <AppShellInner>{children}</AppShellInner>
    </RouteFlowProvider>
  );
}
