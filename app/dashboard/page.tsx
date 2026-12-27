'use client';

import Link from 'next/link';
import { useAppStore } from '@/store/useAppStore';
import Crystal from '@/components/rewards/Crystal';

const navigation = [
  { icon: '◈', name: 'Dashboard', href: '/dashboard' },
  { icon: '🌍', name: 'World Map', href: '/world' },
  { icon: '🎮', name: 'Games', href: '/play/memory-garden' },
  { icon: '💎', name: 'Rewards', href: '/dashboard' },
  { icon: '🌙', name: 'Shanti Sthal', href: '/shanti-sthal' },
  { icon: '👤', name: 'Profile', href: '/profile' },
];

const games = [
  {
    name: 'Memory Garden',
    island: 'Prithvi Island',
    icon: '🌿',
    color: 'from-emerald-600 via-green-800 to-slate-900',
    href: '/play/memory-garden',
    status: 'PLAY NOW',
  },
  {
    name: 'Cosmic Journey',
    island: 'Explore the universe',
    icon: '🪐',
    color: 'from-indigo-600 via-violet-900 to-slate-900',
    href: '/world',
    status: 'EXPLORE',
  },
  {
    name: 'Mystic World',
    island: 'Discover new islands',
    icon: '🔮',
    color: 'from-fuchsia-700 via-purple-900 to-slate-900',
    href: '/world',
    status: 'DISCOVER',
  },
];

export default function DashboardPage() {
  const crystals = useAppStore((state) => state.crystals);
  const streakDays = useAppStore((state) => state.streakDays);
  const sessions = useAppStore((state) => state.sessions);

  const recentSessions = [...sessions].reverse().slice(0, 5);

  return (
    <main className="min-h-screen bg-[#09091b] p-3 text-white md:p-6">

      <div className="mx-auto flex min-h-[850px] max-w-[1500px] overflow-hidden rounded-[28px] border border-violet-400/20 bg-[#10102a] shadow-[0_0_60px_rgba(126,34,206,0.15)]">

        {/* LEFT SIDEBAR */}

        <aside className="hidden w-[230px] shrink-0 flex-col border-r border-white/5 bg-[#14142f] p-5 lg:flex">

          <div className="mb-12 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-violet-700 text-2xl font-bold shadow-lg shadow-purple-600/40">
              G
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-wide">
                Gyannverse
              </h2>

              <p className="text-[10px] uppercase tracking-[0.25em] text-violet-400">
                Beyond Learning
              </p>
            </div>
          </div>

          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Main Menu
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-all ${
                  item.name === 'Dashboard'
                    ? 'bg-gradient-to-r from-violet-700 to-fuchsia-600 text-white shadow-lg shadow-purple-700/30'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="w-6 text-lg">
                  {item.icon}
                </span>

                {item.name}
              </Link>
            ))}
          </nav>

          <div className="mt-auto overflow-hidden rounded-2xl border border-fuchsia-500/30 bg-gradient-to-br from-violet-900 via-purple-900 to-[#1a123d] p-4">

            <div className="text-5xl">🦊</div>

            <h3 className="mt-3 font-bold">
              Keep Exploring!
            </h3>

            <p className="mt-2 text-xs leading-5 text-purple-200">
              Discover islands, complete challenges and collect
              magical crystals.
            </p>

            <Link
              href="/world"
              className="mt-4 inline-block rounded-lg bg-fuchsia-600 px-4 py-2 text-xs font-semibold transition hover:bg-fuchsia-500"
            >
              Explore World →
            </Link>
          </div>
        </aside>

        {/* MAIN CONTENT */}

        <div className="min-w-0 flex-1 p-4 md:p-6">

          {/* TOP BAR */}

          <header className="mb-6 flex flex-wrap items-center justify-between gap-4">

            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-violet-400">
                Welcome Explorer
              </p>

              <h1 className="mt-1 text-2xl font-bold md:text-3xl">
                Your Adventure Dashboard
              </h1>
            </div>

            <div className="flex items-center gap-3">

              <div className="flex items-center gap-2 rounded-xl border border-violet-500/30 bg-[#1b1740] px-4 py-2">
                <span>💎</span>

                <span className="font-bold text-cyan-300">
                  {crystals}
                </span>
              </div>

              <div className="rounded-xl border border-orange-500/20 bg-orange-500/10 px-4 py-2">
                🔥 {streakDays}
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600">
                👤
              </div>
            </div>
          </header>

          {/* MAIN GRID */}

          <div className="grid gap-4 xl:grid-cols-[minmax(0,2.2fr)_minmax(260px,1fr)]">

            {/* LEFT CONTENT */}

            <div className="min-w-0 space-y-4">

              {/* HERO BANNER */}

              <section className="relative isolate overflow-hidden rounded-[24px] border border-fuchsia-500/30 bg-gradient-to-br from-[#34106d] via-[#541087] to-[#160d3c] p-6 shadow-xl md:min-h-[270px] md:p-8">

                <div className="absolute -right-16 -top-20 h-80 w-80 rounded-full bg-fuchsia-500/30 blur-[85px]" />

                <div className="absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-violet-500/30 blur-[75px]" />

                <div className="relative z-10 max-w-md">

                  <span className="rounded-full border border-fuchsia-400/40 bg-fuchsia-500/15 px-3 py-1 text-xs font-medium text-fuchsia-200">
                    ✦ YOUR JOURNEY AWAITS
                  </span>

                  <h2 className="mt-5 text-3xl font-extrabold leading-tight md:text-4xl">
                    Learn. Explore.
                    <span className="block bg-gradient-to-r from-fuchsia-300 to-violet-300 bg-clip-text text-transparent">
                      Unlock Your Potential.
                    </span>
                  </h2>

                  <p className="mt-4 max-w-sm text-sm leading-6 text-purple-200">
                    Enter magical worlds, challenge your mind and
                    collect crystals as you progress through Gyannverse.
                  </p>

                  <Link
                    href="/play/memory-garden"
                    className="mt-6 inline-block rounded-xl bg-gradient-to-r from-fuchsia-600 to-violet-600 px-6 py-3 font-bold shadow-lg shadow-fuchsia-700/40 transition hover:scale-105 hover:from-fuchsia-500 hover:to-violet-500"
                  >
                    Continue Adventure →
                  </Link>
                </div>

                {/* Decorative fantasy elements */}

                <div className="pointer-events-none absolute bottom-0 right-3 hidden h-full w-[38%] items-center justify-center md:flex">

                  <div className="absolute h-48 w-48 rounded-full border border-fuchsia-400/30 shadow-[0_0_60px_rgba(217,70,239,0.4)]" />

                  <div className="absolute h-64 w-64 rounded-full border border-dashed border-purple-400/20" />

                  <div className="relative rotate-12 drop-shadow-[0_0_35px_rgba(168,85,247,0.9)]">
                    <Crystal size={155} />
                  </div>

                  <span className="absolute left-0 top-12 text-3xl">
                    ✨
                  </span>

                  <span className="absolute bottom-8 right-0 text-4xl">
                    🌙
                  </span>
                </div>
              </section>

              {/* STATISTICS */}

              <div className="grid gap-3 sm:grid-cols-3">

                <section className="rounded-2xl border border-fuchsia-400/30 bg-gradient-to-br from-fuchsia-700 via-purple-800 to-violet-950 p-4 shadow-lg shadow-purple-900/30">

                  <div className="flex justify-between text-sm text-purple-100">
                    <span>My Crystals</span>
                    <span>💎</span>
                  </div>

                  <div className="mt-5 flex items-center justify-between">
                    <p className="text-4xl font-bold">
                      {crystals}
                    </p>

                    <div className="rounded-full bg-white/10 p-2">
                      <Crystal size={48} />
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-purple-200">
                    Magical rewards collected
                  </p>
                </section>

                <section className="rounded-2xl border border-violet-400/20 bg-gradient-to-br from-[#25204b] to-[#171633] p-4">

                  <div className="flex justify-between text-sm text-slate-300">
                    <span>Daily Streak</span>
                    <span>🔥</span>
                  </div>

                  <p className="mt-5 text-4xl font-bold">
                    {streakDays}
                    <span className="ml-2 text-sm text-violet-300">
                      days
                    </span>
                  </p>

                  <div className="mt-4 flex gap-1">
                    {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                      <div
                        key={day}
                        className={`h-2 flex-1 rounded-full ${
                          day <= Math.min(streakDays, 7)
                            ? 'bg-gradient-to-r from-orange-400 to-fuchsia-500'
                            : 'bg-white/10'
                        }`}
                      />
                    ))}
                  </div>

                  <p className="mt-3 text-xs text-slate-400">
                    Your learning streak
                  </p>
                </section>

                <section className="rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-[#182d48] to-[#171633] p-4">

                  <div className="flex justify-between text-sm text-slate-300">
                    <span>Completed Games</span>
                    <span>🎮</span>
                  </div>

                  <p className="mt-5 text-4xl font-bold">
                    {sessions.length}
                  </p>

                  <div className="mt-4 flex items-end gap-1">
                    {[30, 55, 40, 75, 60, 90, 100].map(
                      (height, index) => (
                        <div
                          key={index}
                          className="flex-1 rounded-t bg-gradient-to-t from-violet-700 to-cyan-400"
                          style={{ height: `${height * 0.22}px` }}
                        />
                      )
                    )}
                  </div>

                  <p className="mt-3 text-xs text-slate-400">
                    Total recorded sessions
                  </p>
                </section>
              </div>

              {/* GAME CARDS */}

              <section className="rounded-2xl border border-white/5 bg-[#151531] p-5">

                <div className="mb-5 flex items-center justify-between">

                  <div>
                    <h2 className="text-xl font-bold">
                      🎮 Explore Games
                    </h2>

                    <p className="mt-1 text-xs text-slate-400">
                      Choose your next adventure
                    </p>
                  </div>

                  <Link
                    href="/world"
                    className="text-sm font-medium text-violet-400 hover:text-violet-300"
                  >
                    View World →
                  </Link>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">

                  {games.map((game) => (
                    <Link
                      key={game.name}
                      href={game.href}
                      className="group overflow-hidden rounded-xl border border-white/10 bg-[#101029] transition-all duration-300 hover:-translate-y-2 hover:border-fuchsia-500/60 hover:shadow-xl hover:shadow-purple-900/30"
                    >

                      <div
                        className={`relative flex h-32 items-center justify-center overflow-hidden bg-gradient-to-br ${game.color}`}
                      >

                        <div className="absolute h-24 w-24 rounded-full border border-white/10" />

                        <div className="absolute h-32 w-32 rounded-full border border-dashed border-white/10" />

                        <span className="relative text-6xl drop-shadow-2xl transition duration-300 group-hover:scale-125">
                          {game.icon}
                        </span>

                        <span className="absolute right-2 top-2 rounded-md bg-black/30 px-2 py-1 text-[9px] text-white">
                          {game.status}
                        </span>
                      </div>

                      <div className="p-3">

                        <h3 className="text-sm font-bold">
                          {game.name}
                        </h3>

                        <p className="mt-1 text-xs text-slate-400">
                          {game.island}
                        </p>

                        <div className="mt-3 flex items-center justify-between text-xs">

                          <span className="text-violet-400">
                            {game.name === 'Memory Garden'
                              ? 'Play Game'
                              : 'Open World'}
                          </span>

                          <span className="text-fuchsia-400">
                            →
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            </div>

            {/* RIGHT PANEL */}

            <div className="space-y-4">

              {/* CRYSTAL VAULT */}

              <section className="relative overflow-hidden rounded-2xl border border-violet-400/20 bg-[#171733] p-5">

                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet-600/20 blur-3xl" />

                <div className="flex items-center justify-between">
                  <h2 className="font-bold">
                    Crystal Vault
                  </h2>

                  <span className="text-violet-400">
                    •••
                  </span>
                </div>

                <div className="relative mx-auto mt-5 flex h-48 w-48 items-center justify-center">

                  <div className="absolute inset-0 rounded-full border-[14px] border-violet-500/15" />

                  <div className="absolute inset-0 rounded-full border-[14px] border-transparent border-t-fuchsia-500 border-r-violet-500" />

                  <div className="absolute inset-5 rounded-full border border-dashed border-violet-400/30" />

                  <div className="flex flex-col items-center">

                    <div className="drop-shadow-[0_0_20px_rgba(34,211,238,0.8)]">
                      <Crystal size={80} />
                    </div>

                    <p className="mt-2 text-3xl font-bold">
                      {crystals}
                    </p>

                    <p className="text-xs text-slate-400">
                      Total Crystals
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex justify-between border-t border-white/5 pt-4 text-xs text-slate-400">
                  <span>Reward Collection</span>
                  <span className="text-emerald-400">
                    Active
                  </span>
                </div>
              </section>

              {/* RECENT ACTIVITY */}

              <section className="rounded-2xl border border-white/5 bg-[#171733] p-5">

                <div className="mb-5 flex items-center justify-between">

                  <h2 className="font-bold">
                    Recent Activity
                  </h2>

                  <span className="text-xs text-slate-500">
                    Latest
                  </span>
                </div>

                {recentSessions.length === 0 ? (

                  <div className="py-8 text-center">

                    <p className="text-3xl">🌱</p>

                    <p className="mt-3 text-sm text-slate-400">
                      Your adventures will appear here.
                    </p>
                  </div>

                ) : (

                  <div className="space-y-3">

                    {recentSessions.map((session, index) => (
                      <div
                        key={`${session.gameId}-${index}`}
                        className="flex items-center gap-3 rounded-xl bg-[#10102a] p-3 transition hover:bg-[#25204b]"
                      >

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-lg">
                          🌿
                        </div>

                        <div className="min-w-0 flex-1">

                          <p className="truncate text-sm font-semibold capitalize">
                            {session.gameId.replace(/-/g, ' ')}
                          </p>

                          <p className="mt-1 text-[11px] text-slate-500">
                            Session completed
                          </p>
                        </div>

                        <span className="rounded-md bg-emerald-500/10 px-2 py-1 text-[10px] text-emerald-400">
                          Done
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* QUICK ACTION */}

              <section className="rounded-2xl border border-fuchsia-500/20 bg-gradient-to-br from-[#29104f] to-[#171733] p-5">

                <div className="flex items-center justify-between">

                  <div>
                    <h3 className="font-bold">
                      Ready for more?
                    </h3>

                    <p className="mt-2 text-xs text-purple-300">
                      Your next adventure is waiting.
                    </p>
                  </div>

                  <span className="text-4xl">
                    🚀
                  </span>
                </div>

                <Link
                  href="/world"
                  className="mt-5 block rounded-xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-4 py-3 text-center text-sm font-bold transition hover:from-violet-600 hover:to-fuchsia-500"
                >
                  Enter Gyannverse
                </Link>
              </section>

            </div>
          </div>

          <footer className="mt-8 flex flex-wrap justify-between gap-2 border-t border-white/5 pt-5 text-xs text-slate-500">

            <span>© Gyannverse • Beyond Learning</span>

            <span>Explore. Learn. Evolve. ✦</span>

          </footer>

        </div>
      </div>
    </main>
  );
}