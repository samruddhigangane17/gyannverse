import Link from 'next/link';
import { ISLANDS } from '@/lib/data/islands';

export default function WorldPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#D8B978]">
          World Map · Owned by M3 (T08)
        </p>
        <h1 className="text-3xl font-semibold text-white">
          Five Panchabhoomi Islands
        </h1>
        <p className="max-w-2xl text-sm text-slate-300">
          Select an island to explore its overview and start its mini-game.
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ISLANDS.map((island) => (
          <li key={island.slug}>
            <Link
              href={`/island/${island.slug}`}
              className="flex h-full flex-col justify-between rounded-xl border border-white/10 bg-[#211C3B] p-5 transition-colors hover:border-[#D8B978]/60"
            >
              <div className="space-y-2">
                <span
                  className="inline-block rounded-full px-2.5 py-0.5 text-xs font-medium text-[#111126]"
                  style={{ backgroundColor: island.accentHex }}
                >
                  {island.elementLabel} · {island.owner}
                </span>
                <h2 className="text-xl font-semibold text-white">
                  {island.name} — {island.subtitle}
                </h2>
                <p className="text-sm text-slate-300">{island.description}</p>
              </div>
              <span className="mt-4 text-xs font-semibold text-[#D8B978]">
                Open island overview →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
