import Link from 'next/link';

export default function ShantiPage() {
  return (
    <section className="space-y-6 rounded-2xl border border-white/10 bg-[#1C2140] p-6 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#D6A84F]">
        Mindfulness Zone · Owned by M2 (T19)
      </p>
      <h1 className="text-3xl font-semibold text-white">Shanti Sthal</h1>
      <p className="max-w-2xl text-slate-300">
        Optional calm space for Breathe with Lotus and One-Minute Pause. Users
        can pause or exit at any moment.
      </p>
      <Link
        href="/world"
        className="inline-flex min-h-11 items-center rounded-lg border border-white/20 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
      >
        Return to World Map
      </Link>
    </section>
  );
}
