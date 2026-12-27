'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';

const realms = [
  { id: 'prithvi', name: 'Prithvi', element: 'Earth', symbol: '❧', color: '#83bd79' },
  { id: 'jal', name: 'Jal', element: 'Water', symbol: '≈', color: '#75c9dc' },
  { id: 'agni', name: 'Agni', element: 'Fire', symbol: '✦', color: '#f4a66b' },
  { id: 'vayu', name: 'Vayu', element: 'Air', symbol: '⌁', color: '#a7c8e8' },
  { id: 'akash', name: 'Akash', element: 'Space', symbol: '✧', color: '#b8a3ed' },
] as const;

function formatTime(seconds: number) {
  const value = Math.max(0, Math.floor(seconds));
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;
}

function titleFromId(id: string) {
  return id.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

function Feather() {
  return (
    <svg className="gj-feather" viewBox="0 0 210 340" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="gj-stem" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#d6bb73"/><stop offset=".55" stopColor="#53b9a3"/><stop offset="1" stopColor="#a9d8bc"/>
        </linearGradient>
        <radialGradient id="gj-eye"><stop stopColor="#102a48"/><stop offset=".35" stopColor="#164b77"/><stop offset=".58" stopColor="#22a59c"/><stop offset=".76" stopColor="#d5b966"/><stop offset="1" stopColor="#24796e"/></radialGradient>
      </defs>
      <path d="M34 330 Q143 210 130 91 Q124 34 166 12" stroke="url(#gj-stem)" strokeWidth="2"/>
      {Array.from({length:23},(_,i)=>{
        const y=78+i*7;
        const w=Math.sin((i+2)/26*Math.PI)*63;
        return <g key={i} stroke="url(#gj-stem)" strokeWidth="1" opacity={.32+i*.015}><path d={`M${126-i*.5} ${y+40} Q${126-w} ${y} ${116-w} ${y-42}`}/><path d={`M${128-i*.5} ${y+40} Q${135+w} ${y-15} ${150+w} ${y-62}`}/></g>;
      })}
      <path d="M133 120 C65 103 66 30 140 12 C201 26 206 98 133 120Z" fill="#1c5a57" fillOpacity=".35" stroke="#bca765" strokeOpacity=".7"/>
      <path d="M135 104 C88 94 94 42 142 30 C184 42 185 86 135 104Z" fill="url(#gj-eye)"/>
      <ellipse cx="140" cy="67" rx="16" ry="24" transform="rotate(16 140 67)" fill="#0b2545"/>
      <ellipse cx="142" cy="65" rx="7" ry="12" transform="rotate(16 142 65)" fill="#c4a862" fillOpacity=".8"/>
    </svg>
  );
}

function Lotus() {
  return <svg viewBox="0 0 120 55" fill="none" aria-hidden="true"><g stroke="currentColor" strokeWidth="1.3"><path d="M60 48Q35 27 60 3Q85 27 60 48Z"/><path d="M60 48Q21 48 17 12Q48 13 60 48Z"/><path d="M60 48Q99 48 103 12Q72 13 60 48Z"/><path d="M59 49Q26 57 4 35Q31 28 48 40M61 49Q94 57 116 35Q89 28 72 40"/><path d="M60 48V55"/></g></svg>;
}

const css = `
.gj{--bg:#090f20;--panel:#111b2c;--line:#d8c58c29;--gold:#e2c780;--muted:#a5b3bc;min-height:100vh;padding:32px 22px 55px;background:radial-gradient(ellipse at 86% 7%,#16434b 0%,transparent 38%),radial-gradient(ellipse at 5% 65%,#15332e 0%,transparent 42%),#090f20;color:#f3eedc;font-family:Arial,sans-serif;position:relative;overflow:hidden;}
.gj *{box-sizing:border-box}.gj-inner{max-width:1220px;margin:auto;position:relative;z-index:1}.gj a{color:inherit;text-decoration:none}.gj-top{display:flex;justify-content:space-between;align-items:center;gap:15px;margin-bottom:22px}.gj-brand{font-size:11px;letter-spacing:.28em;color:#e3c980}.gj-nav{display:flex;gap:10px;flex-wrap:wrap}.gj-nav a{border:1px solid #e2c78055;border-radius:24px;padding:9px 15px;font-size:12px;color:#e2c780;transition:background .2s}.gj-nav a:hover{background:#e2c78020}.gj-hero{min-height:300px;border:1px solid #e0c47d55;border-radius:26px;padding:34px;position:relative;overflow:hidden;background:radial-gradient(ellipse at 80% 50%,#276c6570,transparent 43%),linear-gradient(120deg,#101b32 0%,#17283b 48%,#103a3a 100%);box-shadow:0 20px 55px #0005}.gj-hero:before{content:'';position:absolute;inset:12px;border:1px solid #d7bf7920;border-radius:19px;pointer-events:none}.gj-hero:after{content:'✧';position:absolute;right:9%;top:10%;font-size:150px;color:#e3c78008;pointer-events:none}.gj-kicker{font-size:10px;letter-spacing:.32em;color:#e2c780;text-transform:uppercase}.gj-hero h1{font-family:Georgia,serif;font-size:clamp(39px,7vw,76px);font-weight:400;line-height:1.02;margin:16px 0 10px;max-width:650px}.gj-hero h1 em{color:#e7cb82;font-weight:400}.gj-hero p{color:#c4d3cf;max-width:520px;line-height:1.7;font-size:15px}.gj-hero-content{position:relative;z-index:2}.gj-feather{position:absolute;right:5%;top:-12px;height:330px;width:210px;opacity:.72;transform:rotate(8deg);pointer-events:none}.gj-quote{font-family:Georgia,serif;font-style:italic;color:#e3ce9a;font-size:14px;margin-top:25px;max-width:510px}.gj-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:20px 0}.gj-stat{border:1px solid var(--line);background:linear-gradient(145deg,#152437e8,#101a29e8);border-radius:17px;padding:20px;min-height:130px;position:relative;overflow:hidden}.gj-stat-icon{position:absolute;right:15px;top:12px;font-size:28px;color:#e1c67c;opacity:.6}.gj-stat small{display:block;color:var(--muted);font-size:11px;letter-spacing:.1em;text-transform:uppercase}.gj-stat strong{display:block;font-family:Georgia,serif;font-size:35px;font-weight:400;color:#f4e8bd;margin:10px 0 4px}.gj-stat p{margin:0;color:#a6b8b6;font-size:12px}.gj-panel{border:1px solid var(--line);border-radius:20px;background:linear-gradient(150deg,#142333e8,#101a28e8);padding:23px;min-width:0}.gj-section-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:20px}.gj-section-head h2{font:400 25px Georgia,serif;margin:0;color:#f1e7c8}.gj-section-head p{margin:5px 0 0;font-size:12px;color:#a6b8b6}.gj-tag{font-size:10px;color:#e3c980;border:1px solid #e3c98055;padding:6px 10px;border-radius:20px;white-space:nowrap}.gj-realms{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}.gj-realm{border:1px solid #d7c58d25;border-radius:15px;background:#0d1925;padding:17px 12px;text-align:center;transition:transform .2s,border-color .2s}.gj-realm:hover{transform:translateY(-4px);border-color:var(--realm)}.gj-orb{width:66px;height:66px;margin:0 auto 12px;border-radius:50%;display:grid;place-items:center;font-size:36px;color:var(--realm);border:1px solid var(--realm);background:radial-gradient(circle,var(--realm) 0%,#122531 70%);box-shadow:0 0 24px #0004,inset 0 0 18px #0b1725;position:relative}.gj-orb span{filter:drop-shadow(0 2px 4px #07131a);color:#fff2c5}.gj-realm h3{font:400 20px Georgia,serif;margin:0 0 4px}.gj-realm p{font-size:11px;color:#a5b5b7;margin:0 0 12px}.gj-progress{height:5px;border-radius:5px;background:#283545;overflow:hidden}.gj-progress span{height:100%;display:block;border-radius:5px;background:var(--realm)}.gj-status{font-size:10px;margin-top:8px;color:#b8c4bc}.gj-columns{display:grid;grid-template-columns:1.3fr 1fr;gap:18px;margin-top:18px}.gj-chart{display:flex;align-items:flex-end;gap:12px;height:190px;padding:20px 8px 0;border-bottom:1px solid #d9c88a44;position:relative;background:repeating-linear-gradient(to top,transparent 0 46px,#d8c58c12 47px 48px);border-radius:12px}.gj-bar-wrap{flex:1;display:flex;align-items:center;justify-content:flex-end;flex-direction:column;height:100%;min-width:0;gap:7px}.gj-bar{width:65%;max-width:52px;min-height:4px;border-radius:8px 8px 0 0;background:linear-gradient(#e5cc80,#4d9d86);box-shadow:0 0 14px #e5cc8030;transition:height .6s}.gj-bar-label{font-size:10px;color:#b8c8c3}.gj-empty{min-height:180px;display:grid;place-content:center;text-align:center;color:#a8b9b8;line-height:1.6;font-size:13px}.gj-empty strong{color:#e8d39b;font:400 21px Georgia,serif}.gj-lotus{width:82px;color:#d6bb70;margin:0 auto 12px;opacity:.75}.gj-achievement{display:flex;gap:13px;align-items:center;border-bottom:1px solid #d8c58c20;padding:12px 0}.gj-achievement:last-child{border-bottom:0}.gj-ach-icon{width:44px;height:44px;flex:0 0 44px;border-radius:50%;display:grid;place-items:center;border:1px solid #d9c17a77;color:#e4ca7d;background:#d9c17a12;font-size:20px}.gj-achievement h3{font-size:14px;margin:0 0 5px;color:#f2e9c9}.gj-achievement p{font-size:12px;color:#a8b8b8;margin:0;line-height:1.4}.gj-locked{opacity:.55}.gj-activity{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:13px 0;border-bottom:1px solid #d8c58c20}.gj-activity:last-child{border-bottom:0}.gj-activity strong{font-size:14px;color:#eee6c9}.gj-activity p{font-size:11px;color:#a8b8b8;margin:5px 0 0}.gj-score{color:#e5cb80;font-family:Georgia,serif;font-size:20px;white-space:nowrap}.gj-foot{text-align:center;margin-top:32px;color:#a7b9b3;font:italic 14px Georgia,serif}.gj-foot svg{display:block;width:64px;color:#d9c17a;margin:0 auto 12px}.gj-skip{position:absolute;left:-9999px}.gj-skip:focus{position:fixed;left:15px;top:15px;background:#fff;color:#111;padding:12px;z-index:100}.gj :focus-visible{outline:2px solid #e4ca7d;outline-offset:4px}.gj-loading{min-height:100vh;background:#090f20;color:#e2c780;display:grid;place-items:center;font:22px Georgia,serif}.gj-note{font-size:11px;color:#a5b3bc;margin-top:12px;line-height:1.5}@media(max-width:850px){.gj-grid{grid-template-columns:repeat(2,1fr)}.gj-realms{grid-template-columns:repeat(3,1fr)}.gj-columns{grid-template-columns:1fr}.gj-feather{opacity:.4;right:-15px}}@media(max-width:500px){.gj{padding:18px 12px 40px}.gj-top{align-items:flex-start;flex-direction:column}.gj-hero{padding:27px 21px;min-height:330px}.gj-hero h1{font-size:42px}.gj-hero p{max-width:85%}.gj-feather{right:-45px;top:30px;opacity:.28}.gj-grid{gap:9px}.gj-stat{padding:15px;min-height:120px}.gj-stat strong{font-size:29px}.gj-stat-icon{font-size:22px;right:10px}.gj-panel{padding:16px}.gj-realms{grid-template-columns:repeat(2,1fr)}.gj-realm:last-child{grid-column:1/-1}.gj-section-head h2{font-size:22px}.gj-chart{gap:6px}.gj-bar-label{font-size:9px}}@media(prefers-reduced-motion:reduce){.gj *,.gj *:before,.gj *:after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`;

export default function DashboardPage() {
  const [mounted, setMounted] = useState(false);
  const crystals = useAppStore(state => state.crystals);
  const streak = useAppStore(state => state.streakDays);
  const sessions = useAppStore(state => state.sessions);
  const achievements = useAppStore(state => state.achievements);
  const awarded = useAppStore(state => state.crystalsAwardedByGame);
  useEffect(() => { setMounted(true); }, []);

  if (!mounted) return <main className="gj-loading">Preparing your journey…</main>;

  const completedRealms = realms.filter(realm => Object.entries(awarded).some(([gameId, value]) => value && sessions.some(s => s.gameId === gameId && s.islandSlug === realm.id)));
  const memorySessions = sessions.filter(s => s.gameId === 'memory-garden' && typeof s.accuracy === 'number');
  const latestMemory = memorySessions.slice(0, 8).reverse();
  const latestAccuracy = memorySessions[0]?.accuracy;
  const unlocked = achievements.filter(a => a.unlockedAt).length;
  const stats = [
    { label: 'Divine crystals', value: String(crystals), detail: 'Unique rewards collected', icon: '✧' },
    { label: 'Rhythm of practice', value: `${streak} ${streak === 1 ? 'day' : 'days'}`, detail: 'Current recorded streak', icon: '☼' },
    { label: 'Completed sessions', value: String(sessions.length), detail: 'Across your journey', icon: '◎' },
    { label: 'Realms completed', value: `${completedRealms.length}/5`, detail: 'Panchabhoomi progress', icon: '❖' },
  ];

  return (
<<<<<<< HEAD
    <main className="gj">
      <style>{css}</style>
      <a className="gj-skip" href="#gj-content">Skip to dashboard content</a>
      <div className="gj-inner" id="gj-content">
        <header className="gj-top">
          <div className="gj-brand">✦ GYANNVERSE / KRISHNA'S JOURNEY</div>
          <nav className="gj-nav" aria-label="Journey navigation"><Link href="/world">Explore world</Link></nav>
        </header>
        <section className="gj-hero">
          <Feather />
          <div className="gj-hero-content"><div className="gj-kicker">The inner observatory · Panchabhoomi</div><h1>The Journey <em>Within.</em></h1><p>Discover your rhythm through mindful play, thoughtful challenges and small moments of practice across the five elements.</p><div className="gj-quote">Growth is a journey, not a race.</div></div>
        </section>
        <div className="gj-grid">{stats.map(stat=><article className="gj-stat" key={stat.label}><span className="gj-stat-icon" aria-hidden="true">{stat.icon}</span><small>{stat.label}</small><strong>{stat.value}</strong><p>{stat.detail}</p></article>)}</div>
        <section className="gj-panel"><div className="gj-section-head"><div><h2>Panchabhoomi</h2><p>Five elements. Five realms. One evolving journey.</p></div><span className="gj-tag">{completedRealms.length} of 5</span></div><div className="gj-realms">{realms.map(realm=>{const done=completedRealms.some(item=>item.id===realm.id);return <Link key={realm.id} href={`/island/${realm.id}`} className="gj-realm" style={{'--realm':realm.color} as React.CSSProperties}><div className="gj-orb"><span>{realm.symbol}</span></div><h3>{realm.name}</h3><p>{realm.element}</p><div className="gj-progress" aria-hidden="true"><span style={{width:done?'100%':'0%'}}/></div><div className="gj-status">{done?'Crystal earned':'Awaiting discovery'}</div></Link>;})}</div><p className="gj-note">A realm is shown as complete when a recorded crystal reward can be linked to that realm.</p></section>
        <div className="gj-columns">
          <section className="gj-panel"><div className="gj-section-head"><div><h2>The Garden Remembers</h2><p>Memory Garden · matching accuracy</p></div><span className="gj-tag">{latestAccuracy == null ? 'No sessions' : `Latest ${Math.round(latestAccuracy)}%`}</span></div>{latestMemory.length ? <><div className="gj-chart" role="img" aria-label={`Memory Garden accuracy for ${latestMemory.length} recorded sessions: ${latestMemory.map(s=>`${Math.round(s.accuracy ?? 0)} percent`).join(', ')}`}>{latestMemory.map((session,i)=><div className="gj-bar-wrap" key={session.id}><span className="gj-bar-label">{Math.round(session.accuracy ?? 0)}%</span><div className="gj-bar" style={{height:`${Math.max(3,Math.min(100,session.accuracy ?? 0))}%`}}/><span className="gj-bar-label">{i+1}</span></div>)}</div><p className="gj-note">Showing up to eight recent sessions. Compare sessions at the same difficulty for a fairer view. Scores reflect gameplay, not intelligence or mental health.</p></> : <div className="gj-empty"><div><div className="gj-lotus"><Lotus/></div><strong>Your garden awaits.</strong><p>Complete a Memory Garden session to see your real performance here.</p><Link href="/play/memory-garden" className="gj-tag">Enter the garden</Link></div></div>}</section>
          <section className="gj-panel"><div className="gj-section-head"><div><h2>Milestones of Growth</h2><p>Quiet achievements along the way.</p></div><span className="gj-tag">{unlocked}/{achievements.length}</span></div>{achievements.length ? achievements.map(a=><div className={`gj-achievement ${a.unlockedAt?'':'gj-locked'}`} key={a.id}><div className="gj-ach-icon" aria-hidden="true">{a.unlockedAt?'✦':'◇'}</div><div><h3>{a.title}</h3><p>{a.description}</p></div></div>) : <div className="gj-empty"><div><div className="gj-lotus"><Lotus/></div><strong>Every journey begins somewhere.</strong><p>Your milestones will appear here.</p></div></div>}</section>
=======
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
                Yukti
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
                    collect crystals as you progress through Yukti.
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
                  Enter Yukti
                </Link>
              </section>

            </div>
          </div>

          <footer className="mt-8 flex flex-wrap justify-between gap-2 border-t border-white/5 pt-5 text-xs text-slate-500">

            <span>© Yukti • Beyond Learning</span>

            <span>Explore. Learn. Evolve. ✦</span>

          </footer>

>>>>>>> origin/main
        </div>
        <section className="gj-panel" style={{marginTop:18}}><div className="gj-section-head"><div><h2>Footsteps of the Journey</h2><p>Your recent recorded activity.</p></div><span className="gj-tag">{sessions.length} sessions</span></div>{sessions.length ? sessions.slice(0,6).map(s=><div className="gj-activity" key={s.id}><div><strong>{titleFromId(s.gameId)}</strong><p>{s.islandSlug.toUpperCase()} · {s.difficulty} · {formatTime(s.durationSeconds)}</p></div><span className="gj-score">{typeof s.accuracy==='number'?`${Math.round(s.accuracy)}%`:'Completed'}</span></div>) : <div className="gj-empty"><div><div className="gj-lotus"><Lotus/></div><strong>No footsteps yet.</strong><p>Your first completed activity will begin your personal history.</p></div></div>}</section>
        <footer className="gj-foot"><Lotus/>Small steps, taken with awareness, become a journey.</footer>
      </div>
    </main>
  );
}
