import Link from 'next/link';
import type { ReactNode } from 'react';

const NAV_LINKS = [
  { href: '/world', label: 'World Map' },
  { href: '/shanti', label: 'Shanti Sthal' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/profile', label: 'Profile' },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col yukti-sky text-slate-100">
      <header className="border-b border-white/10 bg-[#211C3B]/80 backdrop-blur">
        <a
          href="#main-content"
          className="visually-hidden focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[#D8B978] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#111126]"
        >
          Skip to main content
        </a>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="text-lg font-semibold tracking-[0.25em] text-[#D8B978] [font-family:var(--font-display),Georgia,serif]"
          >
            Yukti
          </Link>
          <nav aria-label="Primary">
            <ul className="flex flex-wrap items-center gap-2 sm:gap-4">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-10 items-center rounded-md px-3 py-1.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6"
      >
        {children}
      </main>
    </div>
  );
}
