import Link from 'next/link';
import { ISLANDS } from '@/lib/data/islands';

export default function HomePage() {
  return (
    <div className="space-y-12 py-8 text-center">
      <section className="space-y-6 rounded-3xl border border-white/10 bg-gradient-to-b from-[#2b2f6b] to-[#1C2140] px-6 py-14">
        <p className="text-sm font-semibold uppercase tracking-widest text-[#D6A84F]">
          Gyannverse
        </p>
        <h1 className="mx-auto max-w-2xl text-4xl font-bold text-white sm:text-5xl">
          Find your calm rhythm across five elemental islands
        </h1>
        <p className="mx-auto max-w-xl text-slate-300">
          Explore mindful challenges, pause whenever you wish, and watch your
          inner sanctuary grow at your own pace.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/world" className="rounded-full bg-[#D6A84F] px-7 py-3 font-semibold text-[#10172A] hover:bg-[#e0b868]">
            Begin your journey
          </Link>
          <Link href="/shanti" className="rounded-full border border-white/30 px-7 py-3 text-white hover:bg-white/10">
            Take a calm pause
          </Link>
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl font-semibold text-white">Five islands to explore</h2>
        <ul className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {ISLANDS.map((island) => (
            <li key={island.slug}>
              <Link
                href={`/island/${island.slug}`}
                className="block h-full rounded-2xl border border-white/10 bg-[#1C2140] p-5 transition motion-safe:hover:-translate-y-2"
              >
                <span
                  className="mx-auto mb-3 block h-14 w-14 rounded-full"
                  style={{ backgroundColor: island.accentHex, boxShadow: `0 0 30px ${island.accentHex}` }}
                />
                <span className="block font-semibold text-white">{island.name}</span>
                <span className="block text-sm text-slate-300">{island.subtitle}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}