'use client';
import { useState } from 'react';
import Stage, { type RoundProps } from './Stage';
import s from './stage.module.css';

function Round({ level, answer }: RoundProps) {
  const [cells] = useState(() => {
    const size = [9, 16, 20][level - 1];
    const target = Math.floor(Math.random() * size);
    return Array.from({ length: size }, (_, i) => (i === target ? '🪷' : ['🌸', '🌺', '🍃'][Math.floor(Math.random() * 3)]));
  });
  return (
    <div className={s.grid}>
      {cells.map((c, i) => (
        <button key={i} className={`${s.tile} ${s.float}`} style={{ animationDelay: `${(i % 5) * -0.5}s` }} onClick={() => answer(c === '🪷')}>{c}</button>
      ))}
    </div>
  );
}

export default function ChariotsReins() {
  return <Stage title="The Chariot’s Reins" hint="Find the lotus 🪷 among the drifting distractions." gameId="focus-finder" render={(p) => <Round {...p} />} />;
}
