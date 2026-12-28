'use client';

import dynamic from 'next/dynamic';
import type { IslandConfig } from '@/types';
import { useAppStore } from '@/store/useAppStore';

const IslandPreviewScene = dynamic(
  () => import('@/components/three/IslandPreviewScene'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#090B1A] text-xs text-slate-300">
        Loading 3D island sanctuary…
      </div>
    ),
  }
);

export function IslandDiorama({ island }: { island: IslandConfig }) {
  const reducedMotion = useAppStore((s) => s.settings.reducedMotion);

  return (
    <div
      className="h-72 w-full overflow-hidden rounded-2xl border border-white/15 bg-[#070918] sm:h-80"
      aria-label={`3D view of ${island.name} island`}
    >
      <IslandPreviewScene island={island} reducedMotion={reducedMotion} />
    </div>
  );
}
