'use client';
import Stage, { useSequence, type RoundProps } from './Stage';
import s from './stage.module.css';

function makePath(length: number) {
  const path = [Math.floor(Math.random() * 4) + 12];
  while (path.length < length) {
    const at = path[path.length - 1];
    const options = [at - 4, at % 4 ? at - 1 : -1, at % 4 < 3 ? at + 1 : -1].filter((c) => c >= 0 && !path.includes(c));
    if (!options.length) break;
    path.push(options[Math.floor(Math.random() * options.length)]);
  }
  return path;
}

function Round({ level, answer }: RoundProps) {
  const q = useSequence(() => makePath(level + 2), answer);
  return (
    <>
      <p>{q.playing ? 'Watch the path to the chariot wheel ☸️' : `Retrace it: ${q.taps} of ${q.total}`}</p>
      <div className={s.grid}>
        {Array.from({ length: 16 }, (_, i) => (
          <button key={i} aria-label={`Stone row ${Math.floor(i / 4) + 1}, column ${(i % 4) + 1}`} onClick={() => q.tap(i)} className={`${s.tile} ${q.lit === i ? s.lit : ''}`}>{q.lit === i ? '✨' : ''}</button>
        ))}
      </div>
      <button className={s.link} onClick={q.replay} disabled={q.playing}>Show again</button>
    </>
  );
}

export default function KurukshetraPath() {
  return <Stage title="Kurukshetra Path" hint="Remember the stepping stones." gameId="memory-garden" render={(p) => <Round {...p} />} />;
}
