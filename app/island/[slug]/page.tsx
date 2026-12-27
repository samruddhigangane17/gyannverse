import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { GAMES, ISLANDS, getGameById, getIslandBySlug } from '@/lib/data/islands';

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
    <div className="rounded-2xl border border-white/10 bg-[#211C3B] p-6 sm:p-8 space-y-4">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#D8B978]">
        Island Overview · Owned by M3 (T09) · Game by {island.owner}
      </p>
      <h1 className="text-3xl font-semibold text-white">
        {island.name} ({island.elementLabel})
      </h1>
      <p className="max-w-2xl text-slate-300">{island.description}</p>

      <div className="pt-4">
        <h2 className="text-lg font-medium text-white">{game.title}</h2>
        <p className="mt-1 text-sm text-slate-300">{game.tagline}</p>
        <Link
          href={`/play/${game.id}`}
          className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-[#D8B978] px-5 py-2.5 text-sm font-semibold text-[#111126] hover:bg-[#EFE4C8]"
        >
          Launch {game.title}
        </Link>
      </div>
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
        className="inline-flex min-h-10 items-center text-sm text-slate-300 hover:text-white"
      >
        ← Back to World Map
      </Link>
      <Suspense fallback={<p className="text-sm text-slate-300">Loading island…</p>}>
        <IslandContent params={params} />
      </Suspense>
    </div>
  );
}
