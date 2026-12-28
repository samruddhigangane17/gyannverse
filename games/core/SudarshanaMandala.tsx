'use client';
import { useState } from 'react';
import Stage, { type RoundProps } from './Stage';
import s from './stage.module.css';

const COLORS = [['Gold', '#f2c879'], ['Teal', '#1fb5c4'], ['Violet', '#8b5cf6'], ['Rose', '#f472b6']];

function Round({ level, answer }: RoundProps) {
  const [{ wheel, gap }] = useState(() => {
    const period = level === 1 ? 2 : 4;
    const order = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
    return { wheel: Array.from({ length: 8 }, (_, i) => order[i % period]), gap: Math.floor(Math.random() * 8) };
  });
  const slices = wheel.map((c, i) => `${i === gap ? '#0d0b33' : COLORS[c][1]} ${i * 45}deg ${(i + 1) * 45 - 2}deg, #fff4dc ${(i + 1) * 45 - 2}deg ${(i + 1) * 45}deg`);
  return (
    <>
      <div role="img" aria-label={`Wheel clockwise from top: ${wheel.map((c, i) => (i === gap ? 'missing' : COLORS[c][0])).join(', ')}`} style={{ width: 210, height: 210, borderRadius: '50%', background: `conic-gradient(${slices.join(', ')})`, boxShadow: '0 12px 0 #120c3a, 0 0 30px #f2c879' }} />
      <p>Which colour completes the wheel?</p>
      <div className={s.row}>
        {COLORS.map(([name, hex], i) => (
          <button key={name} className={s.choice} style={{ background: hex, color: '#120c3a', textShadow: 'none' }} onClick={() => answer(i === wheel[gap])}>{name}</button>
        ))}
      </div>
    </>
  );
}

export default function SudarshanaMandala() {
  return <Stage title="Sudarshana Mandala" hint="See how the pieces form a whole." gameId="cosmic-shapes" render={(p) => <Round {...p} />} />;
}
