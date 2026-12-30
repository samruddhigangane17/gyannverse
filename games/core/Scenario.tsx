'use client';
import { useState } from 'react';
import type { RoundProps } from './Stage';
import s from './stage.module.css';

/** situation, balanced choice, two reactive choices, takeaway */
export type Item = [string, string, string, string, string];

export default function Scenario({ items, turn, answer }: { items: Item[]; turn: number; answer: RoundProps['answer'] }) {
  const [{ item, choices }] = useState(() => {
    const item = items[turn % items.length];
    return { item, choices: [item[1], item[2], item[3]].sort(() => Math.random() - 0.5) };
  });
  return (
    <>
      <p className={`${s.card} ${s.float}`}>{item[0]}</p>
      {choices.map((c) => <button key={c} className={s.choice} onClick={() => answer(c === item[1], item[4])}>{c}</button>)}
    </>
  );
}
