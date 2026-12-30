import { Suspense } from 'react';
import { ShantiSanctuary } from '@/components/shanti/ShantiSanctuary';

export default function ShantiPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#060919] text-sm text-slate-300">
          Opening Shanti Sthal sanctuary…
        </div>
      }
    >
      <ShantiSanctuary />
    </Suspense>
  );
}
