'use client';

import Link from 'next/link';
import { Flower2, Sparkles } from 'lucide-react';
import { ISLAND_GAMES } from '@/games/core';

export function ExploreDeeper({ slug }: { slug: string }) {
  const bonusGames = ISLAND_GAMES.filter((g) => g.island === slug);

  return (
    <details className="yukti-glass rounded-3xl p-5 sm:p-6">
      <summary className="flex cursor-pointer items-center justify-between gap-2 text-base font-semibold text-[#D8B978] sm:text-lg">
        <span>Bonus Island Practice ({bonusGames.length} short challenges)</span>
        <span className="text-xs font-normal text-slate-400">
          Practice only · does not unlock main crystals
        </span>
      </summary>
      <div className="mt-4 space-y-4">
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
      </div>
    </details>
  );
}
