
'use client';

import { useState } from 'react';
import UniverseScene from './UniverseScene';
import Link from 'next/link';
import { ISLANDS } from '@/lib/data/islands';
import type { IslandSlug } from '@/types';

export default function WorldMap() {
  const [selected, setSelected] = useState<IslandSlug>('vayu');

  const activeIsland = ISLANDS.find(
    (island) => island.slug === selected
  );

  return (
    <main className="space-y-7">
      <header className="space-y-3 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.4em] text-[#D8B978]">
          The Five Elements
        </p>

        <h1 className="text-4xl font-semibold text-[#F0E4C9] sm:text-5xl">
          Welcome to Gyannverse
        </h1>

        <p className="mx-auto max-w-xl text-sm leading-7 text-[#B7A9C9]">
          Beyond the stars lie five mysterious realms.
          Each world holds a different journey waiting to unfold.
        </p>
      </header>

      <UniverseScene
        selectedId={selected}
        onSelect={(id: string) => setSelected(id as IslandSlug)}
      />

      {activeIsland && (
        <section className="mx-auto max-w-2xl rounded-2xl border border-[#9386B8]/30 bg-[#211C3B]/80 p-6 text-center backdrop-blur-xl">
          <p className="text-xs uppercase tracking-[0.3em] text-[#D8B978]">
            {activeIsland.elementLabel} Realm
          </p>

          <h2 className="mt-3 text-3xl text-[#F0E4C9]">
            {activeIsland.name}
          </h2>

          <p className="mt-2 text-lg text-[#D8C9E8]">
            {activeIsland.subtitle}
          </p>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#B7A9C9]">
            {activeIsland.description}
          </p>

          <Link
            href={`/island/${activeIsland.slug}`}
            className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-[#D8B978] px-6 py-3 text-sm font-semibold text-[#111126] transition duration-300 hover:scale-105 hover:bg-[#F0E4C9]"
          >
            Enter {activeIsland.name} →
          </Link>
        </section>
      )}
    </main>
  );
}
