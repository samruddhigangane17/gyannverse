'use client';
import { useState } from 'react';
import Stage, { type RoundProps } from './Stage';
import s from './stage.module.css';

const SCENES = [['🦚', 'Peacock'], ['🏔️', 'Mountain'], ['🪷', 'Lotus'], ['🐚', 'Conch'], ['🏮', 'Lantern'], ['🌍', 'Earth']];

function Round({ level, turn, answer }: RoundProps) {
  const [{ target, choices }] = useState(() => {
    const picked = SCENES[turn % SCENES.length];
    const mixed = [picked, ...SCENES.filter((x) => x !== picked).sort(() => Math.random() - 0.5).slice(0, 2)];
    return { target: mixed[0], choices: [...mixed].sort(() => Math.random() - 0.5) };
  });
  return (
    <>
      <div aria-label="A close-up of one picture" role="img" className={s.card} style={{ width: 170, height: 170, overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
        <span className={s.float} style={{ fontSize: '6rem', scale: String(1.5 + level) }}>{target[0]}</span>
      </div>
      <p>What is the bigger picture?</p>
      <div className={s.row}>
        {choices.map(([, name]) => <button key={name} className={s.choice} onClick={() => answer(name === target[1], `It was the ${target[1].toLowerCase()}.`)}>{name}</button>)}
      </div>
    </>
  );
}

export default function CosmicZoomOut() {
  return <Stage title="Cosmic Zoom-Out" hint="Look closely, then think wider." gameId="cosmic-shapes" render={(p) => <Round {...p} />} />;
}
