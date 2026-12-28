'use client';
import Stage, { useSequence, type RoundProps } from './Stage';
import s from './stage.module.css';

const ICONS = ['🪷', '🪈', '🦚', '🐚'];

function Round({ level, answer }: RoundProps) {
  const q = useSequence(() => Array.from({ length: level + 2 }, () => Math.floor(Math.random() * 4)), answer);
  return (
    <>
      <p>{q.playing ? 'Watch the lanterns…' : `Your turn: ${q.taps} of ${q.total}`}</p>
      <div className={s.row}>
        {ICONS.map((icon, i) => (
          <button key={icon} aria-label={`Lantern ${i + 1}`} onClick={() => q.tap(i)} className={`${s.tile} ${s.float} ${q.lit === i ? s.lit : ''}`} style={{ animationDelay: `${i * -0.6}s` }}>{icon}</button>
        ))}
      </div>
      <button className={s.link} onClick={q.replay} disabled={q.playing}>Show again</button>
    </>
  );
}

export default function VrindavanEchoes() {
  return <Stage title="Vrindavan Echoes" hint="Repeat the glowing lanterns in order." gameId="memory-garden" render={(p) => <Round {...p} />} />;
}
