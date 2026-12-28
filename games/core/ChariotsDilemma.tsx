'use client';
import { useState } from 'react';
import Stage, { type RoundProps } from './Stage';
import s from './stage.module.css';

function makePuzzle(level: number) {
  const start = 1 + Math.floor(Math.random() * 8);
  const step = 2 + Math.floor(Math.random() * 3);
  // level 1 adds, level 2 adds a growing step, level 3 doubles and adds
  const terms = [start];
  for (let i = 0; i < 4; i++) {
    const last = terms[i];
    terms.push(level === 1 ? last + step : level === 2 ? last + step + i : last * 2 + step);
  }
  const answer = terms.pop() as number;
  const options = [answer, answer + step, answer - 1].sort(() => Math.random() - 0.5);
  return { terms, answer, options };
}

function Round({ level, answer }: RoundProps) {
  const [p] = useState(() => makePuzzle(level));
  return (
    <>
      <p>🪔 Clear the smoke: which number comes next?</p>
      <div className={s.row}>{p.terms.map((t, i) => <span key={i} className={`${s.tile} ${s.float}`} style={{ animationDelay: `${i * -0.5}s` }}>{t}</span>)}<span className={`${s.tile} ${s.lit}`}>?</span></div>
      <div className={s.row}>{p.options.map((o) => <button key={o} className={s.choice} onClick={() => answer(o === p.answer, o === p.answer ? undefined : `The next number was ${p.answer}.`)}>{o}</button>)}</div>
    </>
  );
}

export default function ChariotsDilemma() {
  return <Stage title="Chariot’s Dilemma" hint="Find the pattern." gameId="logic-forge" render={(p) => <Round {...p} />} />;
}
