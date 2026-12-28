import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ISLAND_GAMES } from '@/games/core';

type Params = Promise<{ slug: string; game: string }>;

export function generateStaticParams() {
  return ISLAND_GAMES.map((g) => ({ slug: g.island, game: g.id }));
}

async function Content({ params }: { params: Params }) {
  const { slug, game } = await params;
  // A game opens only under its own island.
  const found = ISLAND_GAMES.find((g) => g.id === game && g.island === slug);
  if (!found) notFound();
  return (
    <div className="space-y-4">
      <Link href={`/island/${slug}`} className="underline">← Back to the island</Link>
      <found.Game />
    </div>
  );
}

export default function IslandGamePage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Content params={params} />
    </Suspense>
  );
}
