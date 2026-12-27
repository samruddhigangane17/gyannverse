import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { GameShell } from '@/components/games/GameShell';
import { GAMES, getGameById } from '@/lib/data/islands';

export function generateStaticParams() {
  return Object.keys(GAMES).map((gameId) => ({ gameId }));
}

async function GameContent({
  params,
}: {
  params: Promise<{ gameId: string }>;
}) {
  const { gameId } = await params;
  const game = getGameById(gameId);

  if (!game) {
    notFound();
  }

  return <GameShell key={game.id} game={game} />;
}

export default function PlayGamePage({
  params,
}: PageProps<'/play/[gameId]'>) {
  return (
    <Suspense fallback={<p className="text-sm text-slate-300">Loading activity…</p>}>
      <GameContent params={params} />
    </Suspense>
  );
}
