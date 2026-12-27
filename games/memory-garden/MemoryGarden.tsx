'use client';

import dynamic from 'next/dynamic';

const MemoryGarden3D = dynamic(
  () => import('./MemoryGarden3D'),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[500px] items-center justify-center rounded-3xl bg-[#102a25] text-emerald-200">
        <div className="text-center">
          <div className="mx-auto mb-5 h-14 w-14 animate-spin rounded-full border-4 border-emerald-300/20 border-t-amber-300" />

          <h2 className="text-2xl font-bold">
            Awakening the forest...
          </h2>

          <p className="mt-3 text-sm text-emerald-100/60">
            The ancient garden is loading.
          </p>
        </div>
      </div>
    ),
  }
);

export default function MemoryGarden() {
  return <MemoryGarden3D />;
}