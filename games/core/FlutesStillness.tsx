'use client';
import { useEffect, useState } from 'react';
import Stage, { type RoundProps } from './Stage';
import s from './stage.module.css';

function Round({ level, answer }: RoundProps) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setPhase((n) => (n + 1) % 8), 600);
    return () => clearInterval(t);
  }, []);
  const distance = Math.abs(phase - 4); // 0 means the lantern is at its largest
  return (
    <>
      <p>Breathe with the lantern. Tap when it is largest.</p>
      <span aria-hidden style={{ fontSize: '4rem', margin: 30, transition: 'transform 0.6s linear', transform: `scale(${1.8 - distance * 0.25})` }}>🏮</span>
      <p aria-live="polite">{distance === 0 ? 'Full' : phase < 4 ? 'Rising' : 'Settling'}</p>
      <button className={s.choice} onClick={() => answer(distance <= (level === 1 ? 1 : 0))}>Now</button>
    </>
  );
}

export default function FlutesStillness() {
  return <Stage title="Flute’s Stillness" hint="Calm timing, not speed." gameId="focus-finder" render={(p) => <Round {...p} />} />;
}
