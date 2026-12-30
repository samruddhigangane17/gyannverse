'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useHydrated } from '@/components/games/useHydrated';
import { loadCheckIns } from './storage';

function shouldHidePrompt(pathname: string): boolean {
  if (
    pathname === '/' ||
    pathname === '/story' ||
    pathname === '/world' ||
    pathname === '/shanti' ||
    pathname === '/check-in' ||
    pathname.startsWith('/island/') ||
    pathname.startsWith('/play/')
  ) {
    return true;
  }
  return false;
}

export function BaselinePrompt() {
  const hydrated = useHydrated();
  const path = usePathname();
  const [closed, setClosed] = useState(false);

  if (!hydrated || closed || shouldHidePrompt(path) || loadCheckIns().length > 0) {
    return null;
  }
  try {
    if (localStorage.getItem('yukti-checkin-skipped')) return null;
  } catch {}

  const skip = () => {
    try {
      localStorage.setItem('yukti-checkin-skipped', '1');
    } catch {}
    setClosed(true);
  };

  return (
    <aside className="yukti-glass fixed bottom-4 left-4 z-50 flex items-center gap-3 rounded-full py-2 pl-5 pr-3 text-sm text-slate-200 shadow-xl backdrop-blur-md">
      <Link href="/check-in" className="font-semibold text-[#D8B978] underline">
        Take a 30-second check-in
      </Link>
      <button type="button" className="min-h-10 px-2" onClick={skip}>
        Skip
      </button>
    </aside>
  );
}
