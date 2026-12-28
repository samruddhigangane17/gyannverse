import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { GAMES, ISLANDS, getGameById, getIslandBySlug } from '@/lib/data/islands';
import { FlowLink } from '@/components/layout/FlowLink';
import { IslandDiorama } from '@/components/world/IslandDiorama';
import { ExploreDeeper } from '@/components/world/ExploreDeeper';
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

        <section className="yukti-hud-frame yukti-glass space-y-4 rounded-3xl p-6 sm:p-8">
          <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
          <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />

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
            <FlowLink
              href={`/play/${game.id}`}
              flowLabel={`Entering ${game.title}`}
              accentHex={island.accentHex}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D8B978] px-6 py-2.5 text-sm font-bold text-[#090B1A] shadow-[0_0_24px_rgba(216,185,120,0.3)] transition hover:bg-[#EFE4C8]"
            >
              Launch {game.title}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </FlowLink>
            <FlowLink
              href="/world"
              flowLabel="Entering Panchabhoomi"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              World Map
            </FlowLink>
          </div>
        </section>
      </div>

      <ExploreDeeper key={island.slug} slug={island.slug} />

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
      <FlowLink
        href="/world"
        flowLabel="Entering Panchabhoomi"
        className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-[#D8B978]/45 hover:bg-white/10 hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to Five-Island Universe
      </FlowLink>
      <Suspense fallback={<p className="text-sm text-slate-300">Loading island…</p>}>
        <IslandContent params={params} />
      </Suspense>
    </div>
  );
}
