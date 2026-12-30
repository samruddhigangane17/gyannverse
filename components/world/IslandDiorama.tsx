'use client';

import dynamic from 'next/dynamic';
import { Move } from 'lucide-react';
import type { IslandConfig } from '@/types';
import { useAppStore } from '@/store/useAppStore';

const IslandPreviewScene = dynamic(
  () => import('@/components/three/IslandPreviewScene'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#090B1A] text-xs text-slate-300">
        Awakening island sanctuary…
      </div>
    ),
  }
);

export function IslandDiorama({ island }: { island: IslandConfig }) {
  const reducedMotion = useAppStore((s) => s.settings.reducedMotion);

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden bg-[#070918]"
      aria-label={`Interactive 3D view of ${island.name} island`}
    >
      <IslandPreviewScene island={island} reducedMotion={reducedMotion} />

      {/* Element-tinted atmospheric vignette so right-hand sanctuary panel stays ultra legible */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 28% 48%, ${island.accentHex}14 0%, transparent 48%), linear-gradient(90deg, rgba(6,8,24,0.08) 0%, rgba(6,8,24,0.36) 52%, rgba(6,8,24,0.72) 100%)`,
        }}
      />

      {!reducedMotion ? (
        <div className="pointer-events-none absolute bottom-5 left-5 hidden items-center gap-1.5 rounded-full border border-white/15 bg-[#090B1A]/70 px-3 py-1.5 text-[11px] text-slate-300 backdrop-blur-md lg:inline-flex">
          <Move className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
          Drag sky to inspect realm
        </div>
      ) : null}
    </div>
  );
}
