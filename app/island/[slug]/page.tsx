import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ArrowLeft } from 'lucide-react';
import { GAMES, ISLANDS, getGameById, getIslandBySlug } from '@/lib/data/islands';
import { FlowLink } from '@/components/layout/FlowLink';
import { ExploreDeeper } from '@/components/world/ExploreDeeper';
import { IslandDiorama } from '@/components/world/IslandDiorama';
import { IslandLaunchPanel } from '@/components/world/IslandLaunchPanel';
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
    <>
      <IslandDiorama island={island} />

      <div className="pointer-events-none relative z-10 mx-auto flex min-h-dvh w-full max-w-7xl flex-col justify-between px-4 pt-28 pb-6 sm:px-6 sm:pt-20">
        <div className="flex items-center justify-between gap-3">
          <FlowLink
            href="/world"
            flowLabel="Entering Panchabhoomi"
            className="pointer-events-auto inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/15 bg-[#090B1A]/75 px-4 py-1.5 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:border-[#D8B978]/45 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Five-Island Universe
          </FlowLink>
        </div>

        <div className="pointer-events-auto mt-48 space-y-3 sm:mt-56 lg:mt-4 lg:ml-auto lg:w-[460px]">
          <IslandLaunchPanel island={island} game={game} />
          <KrishnaGuide
            message={`Welcome to ${island.name}. Inspect the ${island.elementLabel.toLowerCase()} realm, choose your pace, and enter ${game.title} whenever ready.`}
            recommendationHref="/shanti"
            recommendationLabel="Pause in Shanti Sthal"
            dismissible
          />
        </div>
      </div>

      {/* Deeper Island Games & Companion Practices from main */}
      <div className="pointer-events-auto relative z-10 mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6">
        <ExploreDeeper key={island.slug} slug={island.slug} />
      </div>
    </>
  );
}

export default function IslandOverviewPage({
  params,
}: PageProps<'/island/[slug]'>) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#070918] text-sm text-slate-300">
          Awakening island sanctuary…
        </div>
      }
    >
      <IslandContent params={params} />
    </Suspense>
  );
}
