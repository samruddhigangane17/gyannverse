import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { GAMES, ISLANDS, getGameById, getIslandBySlug } from '@/lib/data/islands';
import { IslandDiorama } from '@/components/world/IslandDiorama';
import { ISLAND_GAMES } from '@/games/core';
import { KrishnaGuide } from '@/components/krishna/KrishnaGuide';

export function generateStaticParams() {
  return ISLANDS.map((island) => ({ slug: island.slug }));
}

async function IslandContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const island = getIslandBySlug(slug);

  if (!island) {
    notFound();
  }

  const game = getGameById(island.gameId) ?? GAMES['memory-garden'];

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-center">
        <IslandDiorama island={island} />

        <section className="yukti-glass space-y-4 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="rounded-full px-3 py-1 text-xs font-semibold text-[#090B1A]"
              style={{ backgroundColor: island.accentHex }}
            >
              {island.elementLabel} Element
            </span>
            <span className="text-xs uppercase tracking-wider text-slate-300">
              {island.skillDomain}
            </span>
          </div>

          <h1 className="text-3xl font-semibold text-white sm:text-4xl">
            {island.name} Sanctuary
          </h1>
          <p className="text-sm leading-relaxed text-slate-200">
            {island.description}
          </p>
          <p className="text-xs italic text-slate-400">{island.lore}</p>

          <div className="rounded-2xl border border-white/10 bg-[#090B1A]/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#D8B978]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Island Activity
            </div>
            <h2 className="mt-1 text-xl font-semibold text-white">
              {game.title}
            </h2>
            <p className="mt-1 text-sm text-slate-300">{game.tagline}</p>
            <p className="mt-1 text-xs text-slate-400">
              Focus: {game.cognitiveFocus}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href={`/play/${game.id}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D8B978] px-6 py-2.5 text-sm font-bold text-[#090B1A] hover:bg-[#EFE4C8]"
            >
              Launch {game.title}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/world"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              World Map
            </Link>
          </div>
        </section>
      </div>

      {ISLAND_GAMES.some((g) => g.island === island.slug) && (
        <section className="yukti-glass rounded-3xl p-6">
          <h2 className="mb-3 text-xl font-semibold text-white">Explore deeper</h2>
          <div className="flex flex-wrap gap-3">
            {ISLAND_GAMES.filter((g) => g.island === island.slug).map((g) => (
              <Link key={g.id} href={`/island/${island.slug}/${g.id}`} className="rounded-full border border-[#D8B978] px-5 py-2.5 text-sm text-white hover:bg-white/10">
                {g.title}
              </Link>
            ))}
          </div>
        </section>
      )}

      <KrishnaGuide
        message={`Welcome to ${island.name}. Take a moment to enjoy the ${island.elementLabel.toLowerCase()} sanctuary, and enter ${game.title} whenever you feel ready.`}
        recommendationHref="/shanti"
        recommendationLabel="Pause in Shanti Sthal"
        dismissible
      />
    </div>
  );
}

export default function IslandOverviewPage({
  params,
}: PageProps<'/island/[slug]'>) {
  return (
    <div className="space-y-6">
      <Link
        href="/world"
        className="inline-flex min-h-10 items-center gap-1.5 text-sm text-slate-300 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Five-Island Universe
      </Link>
      <Suspense fallback={<p className="text-sm text-slate-300">Loading island…</p>}>
        <IslandContent params={params} />
      </Suspense>
    </div>
  );
}
