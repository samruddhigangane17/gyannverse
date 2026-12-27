'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { ISLANDS } from '@/lib/data/islands';

const STORY: Record<string, { icon: string; line: string }> = {
  prithvi: { icon: '🌳', line: 'The garden has forgotten its seeds. Remember them, and the earth turns green.' },
  agni: { icon: '🔥', line: 'The forge has gone cold. Solve its puzzles to wake the flame.' },
  jal: { icon: '💧', line: 'The waters are restless. Listen to each feeling, and they settle.' },
  vayu: { icon: '🌬️', line: 'The winds are scattered. Find your focus, and they flow again.' },
  akash: { icon: '✨', line: 'The sky has lost its shapes. Put them back, star by star.' },
};

function Island({ color, icon }: { color: string; icon: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const x = c.getContext('2d')!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    const draw = (time: number) => {
      const t = still ? 0 : time / 1000;
      x.clearRect(0, 0, 320, 320);
      const bob = Math.sin(t * 1.4) * 10;
      const point = (i: number, r: number, y: number) => {
        const a = (i / 9) * Math.PI * 2 + t * 0.4;
        return { x: 160 + Math.cos(a) * r, y: y + bob + Math.sin(a) * r * 0.38, z: Math.sin(a) };
      };
      const shape = (pts: { x: number; y: number }[], fill: string, shade: number) => {
        x.beginPath();
        pts.forEach((p) => x.lineTo(p.x, p.y));
        x.closePath();
        x.fillStyle = fill;
        x.fill();
        x.fillStyle = `rgba(10,10,40,${shade})`;
        x.fill();
      };
      const top = Array.from({ length: 9 }, (_, i) => point(i, i % 2 ? 105 : 125, 150));
      const tip = { x: 160, y: 285 + bob };
      top
        .map((p, i) => ({ p, q: top[(i + 1) % 9], i }))
        .sort((a, b) => a.p.z + a.q.z - (b.p.z + b.q.z))
        .forEach(({ p, q, i }) => shape([p, q, tip], '#8a6248', 0.15 + (i % 3) * 0.18));
      shape(top, color, 0.1);
      x.shadowColor = color;
      x.shadowBlur = 30;
      x.font = '80px sans-serif';
      x.textAlign = 'center';
      x.fillStyle = '#fff';
      x.fillText(icon, 160, 150 + bob);
      x.shadowBlur = 0;
      frame = requestAnimationFrame(draw);
    };
    draw(0);
    return () => cancelAnimationFrame(frame);
  }, [color, icon]);
  return <canvas ref={ref} width={320} height={320} className="w-full max-w-xs" aria-hidden="true" />;
}

export default function HomePage() {
  return (
    <div className="relative">
      <style>{`
        .sky{position:fixed;inset:0;z-index:-1;background:#10172a;overflow:hidden;pointer-events:none}
        .sky i{position:absolute;width:70vmax;height:70vmax;border-radius:50%;filter:blur(90px);opacity:.35}
        .stars{position:absolute;inset:-200px 0 0;background-image:radial-gradient(#fff 1px,transparent 2px),radial-gradient(#d6a84f 1.5px,transparent 3px);background-size:97px 97px,163px 163px;opacity:.4}
        body,body>div{background:transparent!important}
        html{background:#10172a}
        @media (prefers-reduced-motion:no-preference){
          html{scroll-behavior:smooth}
          .sky i{animation:drift 14s ease-in-out infinite alternate}
          .stars{animation:fall 12s linear infinite}
        }
        @keyframes drift{to{transform:translate(40vw,30vh) scale(1.4)}}
        @keyframes fall{to{transform:translateY(163px)}}
      `}</style>
      <div className="sky" aria-hidden="true">
        <i style={{ background: '#6d4aff', top: '-20%', left: '-20%' }} />
        <i style={{ background: '#0ea5a0', bottom: '-30%', right: '-10%', animationDelay: '-7s' }} />
        <i style={{ background: '#d6468f', top: '30%', left: '30%', animationDelay: '-3s' }} />
        <div className="stars" />
      </div>

      <section className="flex min-h-[80vh] flex-col items-center justify-center gap-6 text-center">
        <p className="font-semibold uppercase tracking-widest text-[#D6A84F]">Gyannverse</p>
        <h1 className="max-w-2xl text-4xl font-bold text-white sm:text-6xl">The Wishing Tree has lost its light</h1>
        <p className="max-w-xl text-lg text-slate-200">
          Five elements once kept the Kalpavriksha glowing. Now their islands drift apart. Will you bring them back?
        </p>
        <a href="#prithvi" className="rounded-full bg-[#D6A84F] px-7 py-3 font-semibold text-[#10172A]">
          Hear the story ↓
        </a>
      </section>

      {ISLANDS.map((island, i) => (
        <section
          key={island.slug}
          id={island.slug}
          className={`flex min-h-[80vh] flex-col items-center justify-center gap-8 text-center ${i % 2 ? 'sm:flex-row-reverse' : 'sm:flex-row'}`}
        >
          <Island color={island.accentHex} icon={STORY[island.slug].icon} />
          <div className="max-w-sm space-y-4">
            <p className="font-semibold text-[#D6A84F]">Chapter {i + 1}</p>
            <h2 className="text-3xl font-bold text-white">{island.name}: {island.subtitle}</h2>
            <p className="text-lg text-slate-200">{STORY[island.slug].line}</p>
            <Link href={`/island/${island.slug}`} className="inline-block rounded-full border border-white/40 px-6 py-3 text-white hover:bg-white/10">
              Visit this island
            </Link>
          </div>
        </section>
      ))}

      <section className="flex min-h-[60vh] flex-col items-center justify-center gap-6 text-center">
        <h2 className="text-4xl font-bold text-white">Your journey begins</h2>
        <p className="text-slate-200">Go at your own pace. The tree will wait.</p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/world" className="rounded-full bg-[#D6A84F] px-7 py-3 font-semibold text-[#10172A]">Begin your journey</Link>
          <Link href="/shanti" className="rounded-full border border-white/40 px-7 py-3 text-white">Take a calm pause</Link>
        </div>
      </section>
    </div>
  );
}
