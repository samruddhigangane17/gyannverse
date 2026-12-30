'use client';
import Link from 'next/link';
import { loadCheckIns, type CheckIn } from './storage';

const ROWS: [string, (c: CheckIn) => string][] = [
  ['Accuracy', (c) => `${c.accuracy}%`],
  ['Recall length', (c) => `${c.recall} digits`],
  ['Average response', (c) => `${c.seconds} s`],
  ['Focus / calm', (c) => (c.calm ? `${c.calm} of 5` : 'Skipped')],
];

/** Rendered only after hydration, because it reads this device's storage. */
export function ImpactPanel() {
  const all = loadCheckIns();
  const first = all[0];
  const latest = all.length > 1 ? all[all.length - 1] : null;
  return (
    <section className="yukti-glass relative z-10 space-y-3 rounded-3xl p-6">
      <h2 className="text-xl font-semibold text-white">Session 1 vs Latest</h2>
      {first && (
        <table className="w-full text-left text-sm text-slate-200">
          <thead><tr><th>Measure</th><th>Session 1</th><th>Latest</th></tr></thead>
          <tbody>
            {ROWS.map(([name, show]) => (
              <tr key={name}><th className="py-1 font-normal">{name}</th><td>{show(first)}</td><td>{latest ? show(latest) : 'Not yet'}</td></tr>
            ))}
          </tbody>
        </table>
      )}
      <Link href="/check-in" className="inline-block text-sm font-semibold text-[#D8B978] underline">{first ? 'Check in again' : 'Take your first check-in'}</Link>
      <p className="text-xs text-slate-400">These reflect personal practice and engagement, not a clinical or IQ measure.</p>
    </section>
  );
}
