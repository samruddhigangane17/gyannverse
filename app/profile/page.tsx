export default function ProfilePage() {
  return (
    <section className="space-y-4 rounded-2xl border border-white/10 bg-[#1C2140] p-6 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#D6A84F]">
        Profile &amp; Preferences · Owned by M4 (T22)
      </p>
      <h1 className="text-3xl font-semibold text-white">
        Settings &amp; Accessibility
      </h1>
      <p className="max-w-2xl text-slate-300">
        Controls for sound (off by default), default difficulty, reduced motion,
        untimed mode, and resetting demo data.
      </p>
    </section>
  );
}
