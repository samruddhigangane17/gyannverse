'use client';

import Link from 'next/link';
import { useState, type CSSProperties } from 'react';
import { useHydrated } from '@/components/games/useHydrated';
import { playRealm } from '@/components/dashboard/realmSound';
import { ISLAND_GAMES } from '@/games/core';
import { GAMES, ISLANDS } from '@/lib/data/islands';
import { useAppStore } from '@/store/useAppStore';
import s from './dashboard.module.css';

const SCENERY: Record<string, string[]> = {
  prithvi: ['🌳', '🌷', '🌿'], jal: ['🌊', '🪷', '🐟'], agni: ['🔥', '🪔', '☸️'], vayu: ['☁️', '🪶', '🎐'], akash: ['🪐', '⭐', '🌙'],
};

function Gem({ color, earned }: { color: string; earned: boolean }) {
  return (
    <div className={s.gem} style={{ '--c': earned ? color : '#64748b' } as CSSProperties} role="img" aria-label={earned ? 'Crystal collected' : 'Crystal waiting'}>
      {[0, 1, 2, 3].map((i) => <i key={i} style={{ transform: `rotateY(${i * 90}deg) translateZ(28px) rotateX(31deg)`, filter: `brightness(${1.3 - i * 0.18})` }} />)}
      {[0, 1, 2, 3].map((i) => <b key={i} style={{ transform: `rotateY(${i * 90}deg) translateZ(28px) rotateX(-31deg)`, filter: `brightness(${0.95 - i * 0.12})` }} />)}
    </div>
  );
}

export default function DashboardPage() {
  const hydrated = useHydrated();
  const { sessions, achievements, crystals, streakDays, longestStreak, mindfulnessCount, mindfulnessSeconds, crystalsAwardedByGame, settings, updateSettings } = useAppStore();
  const [turn, setTurn] = useState(0);

  if (!hydrated) return <p>Loading your sanctuary progress…</p>;

  const active = ((turn % 5) + 5) % 5;
  const island = ISLANDS[active];
  const realms = ISLANDS.map((i) => ({
    ...i,
    count: sessions.filter((x) => x.islandSlug === i.slug).length,
    earned: Boolean(crystalsAwardedByGame[i.gameId]),
  }));
  const minutes = Math.round((sessions.reduce((n, x) => n + x.durationSeconds, 0) + mindfulnessSeconds) / 60);
  const games = [GAMES[island.gameId].title, ...ISLAND_GAMES.filter((g) => g.island === island.slug).map((g) => g.title)];

  const travel = (next: number) => {
    setTurn(next);
    if (settings.soundEnabled) playRealm(ISLANDS[((next % 5) + 5) % 5].slug);
  };

  return (
    <div className={s.page}>
      {Array.from({ length: 16 }, (_, n) => <span key={n} aria-hidden className={s.drifter} style={{ left: `${(n * 43) % 97}%`, top: `${(n * 29) % 95}%`, animationDelay: `${n * -0.8}s` }}>{Object.values(SCENERY)[n % 5][n % 3]}</span>)}

      <header className={s.head}>
        <h1>Your Journey Across the Five Realms</h1>
        <button className={s.button} aria-pressed={settings.soundEnabled} onClick={() => { updateSettings({ soundEnabled: !settings.soundEnabled }); if (!settings.soundEnabled) playRealm(island.slug); }}>
          {settings.soundEnabled ? '🔊 Sound on' : '🔇 Sound off'}
        </button>
      </header>

      <div className={s.stats}>
        {[['Crystals', `${crystals}/5`], ['Streak', streakDays], ['Best streak', longestStreak], ['Activities', sessions.length], ['Calm pauses', mindfulnessCount], ['Minutes', minutes]].map(([label, value]) => (
          <div key={label} className={s.card}><strong>{value}</strong><span>{label}</span></div>
        ))}
      </div>

      <div className={s.stage}>
        <div className={s.ring} style={{ transform: `translateZ(-320px) rotateY(${-turn * 72}deg)` }}>
          {realms.map((r, i) => (
            <button key={r.slug} className={s.isle} onClick={() => travel(turn + ((i - active + 7) % 5) - 2)} aria-pressed={i === active}
              style={{ transform: `rotateY(${i * 72}deg) translateZ(320px)`, '--c': r.accentHex } as CSSProperties}>
              <span className={s.bob} style={{ animationDelay: `${i * -0.9}s` }}>
                <Gem color={r.accentHex} earned={r.earned} />
                <span className={s.land}>{SCENERY[r.slug].join(' ')}</span>
                <span>{r.name}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className={s.controls}>
        <button className={s.button} onClick={() => travel(turn - 1)}>◀ Previous</button>
        <button className={s.button} onClick={() => playRealm(island.slug)}>♪ Hear {island.name}</button>
        <button className={s.button} onClick={() => travel(turn + 1)}>Next ▶</button>
      </div>

      <section className={s.panel}>
        <h2>{island.name}: {realms[active].earned ? 'crystal collected' : 'crystal waiting'}, {realms[active].count} activities</h2>
        <p>{games.join(' · ')}</p>
        <Link className={s.button} href={`/island/${island.slug}`}>Visit {island.name}</Link>
      </section>

      <section className={s.panel}>
        <h2>Kalpataru of the Five Realms</h2>
        <p>Each branch blooms when you collect that island’s crystal, and grows with practice.</p>
        <div className={s.treeStage}>
          <div className={s.tree}>
            <span className={s.trunk} />
            {realms.map((r, i) => (
              <span key={r.slug} className={s.branch} style={{ transform: `rotateY(${i * 72}deg) translateZ(95px) translateY(${(i % 2) * 34}px)` }}>
                <span className={s.bloom} style={{ background: r.earned ? r.accentHex : '#475569', scale: String(0.8 + Math.min(r.count, 6) * 0.07) }}>
                  {r.earned ? SCENERY[r.slug][1] : '🌱'}
                </span>
                <small>{r.name}</small>
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className={s.two}>
        <section className={s.panel}>
          <h2>Badges</h2>
          {achievements.map((a) => <p key={a.id} style={{ opacity: a.unlockedAt ? 1 : 0.45 }}>{a.unlockedAt ? '🏅' : '🔒'} {a.title}</p>)}
        </section>
        <section className={s.panel}>
          <h2>Recent activity</h2>
          {sessions.length === 0 && <p>Play a game to begin your journey.</p>}
          {sessions.slice(0, 5).map((x) => <p key={x.id}>{GAMES[x.gameId].title}: {Math.round(x.accuracy ?? 0)}%</p>)}
        </section>
      </div>
    </div>
  );
}
