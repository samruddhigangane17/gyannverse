import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href={`/island/${game.islandSlug}`}
          className="inline-flex min-h-10 items-center text-sm text-slate-300 hover:text-white"
        >
          ← Back to Island
        </Link>
        <span className="text-xs font-medium text-[#D6A84F]">
          GameShell by M4 (T10) · Game module by {game.owner}
        </span>
      </div>

      <section className="rounded-2xl border border-white/10 bg-[#1C2140] p-6 sm:p-8 space-y-4">
        <h1 className="text-3xl font-semibold text-white">{game.title}</h1>
        <p className="text-slate-300">{game.tagline}</p>
        <p className="text-xs text-slate-400">
          Focus: {game.cognitiveFocus} · Implement inside{' '}
          <code className="rounded bg-white/10 px-1.5 py-0.5 text-slate-200">
            games/{game.id}/
          </code>{' '}
          using{' '}
          <code className="rounded bg-white/10 px-1.5 py-0.5 text-slate-200">
            GameProps
          </code>
          .
        </p>
      </section>
    </div>
  );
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
