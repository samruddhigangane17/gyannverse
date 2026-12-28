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
      className="yukti-hud-frame relative h-72 w-full overflow-hidden rounded-3xl border border-white/15 bg-[#070918] shadow-2xl sm:h-88"
      style={{ boxShadow: `0 22px 50px rgba(3, 5, 18, 0.7), 0 0 42px ${island.accentHex}18` }}
      aria-label={`3D view of ${island.name} island`}
    >
      <span className="yukti-hud-corner yukti-hud-corner-tl z-10" aria-hidden="true" />
      <span className="yukti-hud-corner yukti-hud-corner-tr z-10" aria-hidden="true" />
      <span className="yukti-hud-corner yukti-hud-corner-bl z-10" aria-hidden="true" />
      <span className="yukti-hud-corner yukti-hud-corner-br z-10" aria-hidden="true" />
      <IslandPreviewScene island={island} reducedMotion={reducedMotion} />
    </div>
  );
}
