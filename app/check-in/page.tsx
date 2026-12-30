'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { saveCheckIn } from '@/components/baseline/storage';

const LENGTHS = [4, 5, 6];
const btn = 'inline-flex min-h-11 items-center rounded-full border border-white/20 px-5 text-sm text-slate-200 hover:bg-white/10';
const digits = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join('');

function CheckInInner() {
  const searchParams = useSearchParams();
  const rawReturnTo = searchParams.get('returnTo');
  const returnTo =
    rawReturnTo && rawReturnTo.startsWith('/') ? rawReturnTo : null;

  const [round, setRound] = useState(-1);
  const [seq, setSeq] = useState('');
  const [shown, setShown] = useState(0);
  const [value, setValue] = useState('');
  const [results, setResults] = useState<{ ok: boolean; seconds: number }[]>([]);
  const [since, setSince] = useState(0);
  const [status, setStatus] = useState('');
  const showing = shown < seq.length;
  const finished = round === LENGTHS.length;

  useEffect(() => {
    if (!showing) return;
    const t = setTimeout(() => { setShown(shown + 1); setSince(Date.now()); }, 900);
    return () => clearTimeout(t);
  }, [showing, shown]);

  const start = (next: number) => {
    setRound(next);
    setValue('');
    setShown(0);
    setSeq(next < LENGTHS.length ? digits(LENGTHS[next]) : '');
  };

  const submit = () => {
    setResults([...results, { ok: value.trim() === seq, seconds: (Date.now() - since) / 1000 }]);
    start(round + 1);
  };

  const finish = (calm: number | null) => {
    const right = results.filter((r) => r.ok).length;
    const ok = saveCheckIn({
      date: new Date().toISOString(),
      accuracy: Math.round((right / LENGTHS.length) * 100),
      recall: Math.max(0, ...results.map((r, i) => (r.ok ? LENGTHS[i] : 0))),
      seconds: Math.round((results.reduce((sum, r) => sum + r.seconds, 0) / results.length) * 10) / 10,
      calm,
    });
    setStatus(ok ? 'Saved on this device.' : 'Could not save on this device.');
  };

  return (
    <section className="yukti-glass mx-auto max-w-xl space-y-4 rounded-3xl p-6">
      <h1 className="text-3xl font-semibold text-white">Quick check-in</h1>
      <p className="text-sm text-slate-300">About 30 seconds. A personal practice indicator, not a clinical or IQ score.</p>
      {round < 0 && <button type="button" className={btn} onClick={() => start(0)}>Start</button>}
      {round >= 0 && !finished && (showing ? (
        <p aria-live="assertive" className="text-center text-6xl text-[#D8B978]"><span key={shown}>{seq[shown]}</span></p>
      ) : (
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <label className="block text-slate-200">
            Type the digits in order
            <input autoFocus inputMode="numeric" autoComplete="off" value={value} onChange={(e) => setValue(e.target.value)} className="mt-2 w-full rounded-xl bg-[#090B1A] p-3 text-2xl" />
          </label>
          <button type="submit" className={btn}>Submit</button>
        </form>
      ))}
      {finished && !status && (
        <div className="space-y-3">
          <p className="text-slate-200">How focused and calm do you feel? 1 is low, 5 is high.</p>
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" className={btn} onClick={() => finish(n)}>{n}</button>)}
            <button type="button" className={btn} onClick={() => finish(null)}>Skip</button>
          </div>
        </div>
      )}
      <p aria-live="polite" className="text-slate-200">{status}</p>
      <div className="flex flex-wrap gap-3">
        {returnTo ? (
          <Link href={returnTo} className={btn}>
            {finished ? 'Continue to Game →' : 'Skip & Go to Game'}
          </Link>
        ) : (
          <Link href="/world" className={btn}>{finished ? 'World Map' : 'Skip for now'}</Link>
        )}
        <Link href="/dashboard" className={btn}>Dashboard</Link>
      </div>
    </section>
  );
}

export default function CheckInPage() {
  return (
    <Suspense
      fallback={
        <div className="yukti-glass mx-auto max-w-xl rounded-3xl p-6 text-sm text-slate-300">
          Preparing check-in…
        </div>
      }
    >
      <CheckInInner />
    </Suspense>
  );
}
