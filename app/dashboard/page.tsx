export default function DashboardPage() {
  return (
    <section className="space-y-4 rounded-2xl border border-white/10 bg-[#1C2140] p-6 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#D6A84F]">
        Dashboard · Owned by M5 (T20)
      </p>
      <h1 className="text-3xl font-semibold text-white">Progress &amp; Streaks</h1>
      <p className="max-w-2xl text-slate-300">
        Displays crystals, activity history, island progress, and achievements
        from local Zustand state (no medical claims or overall brain score).
      </p>
    </section>
  );
}
