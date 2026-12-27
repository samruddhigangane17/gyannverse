import Link from 'next/link';

export default function HomePage() {
  return (
    <section className="flex flex-col items-start gap-6 py-12">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#D6A84F]">
        Starter Landing · Owned by M2 (T07)
      </p>
      <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
        Welcome to Gyannverse
      </h1>
      <p className="max-w-xl text-base leading-7 text-slate-300">
        Journey across five calm islands, engage in focused mini-games, and take
        optional mindful pauses in Shanti Sthal.
      </p>
      <div className="flex flex-wrap gap-4">
        <Link
          href="/world"
          className="inline-flex min-h-11 items-center rounded-lg bg-[#D6A84F] px-6 py-3 text-sm font-semibold text-[#10172A] transition-colors hover:bg-[#e0b868]"
        >
          Enter the World Map
        </Link>
        <Link
          href="/shanti"
          className="inline-flex min-h-11 items-center rounded-lg border border-white/20 px-6 py-3 text-sm font-medium text-slate-100 transition-colors hover:bg-white/10"
        >
          Visit Shanti Sthal
        </Link>
      </div>
    </section>
  );
}
