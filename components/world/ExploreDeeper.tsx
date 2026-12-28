'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useHydrated } from '@/components/games/useHydrated';
import { ISLAND_GAMES } from '@/games/core';
import { playTone, syncCosmicPad } from '@/lib/audio/soundEffects';
import { useAppStore } from '@/store/useAppStore';

const box = 'rounded-2xl border border-white/10 bg-[#090B1A]/60 p-4 text-left';
const btn = 'min-h-11 rounded-full border border-white/20 px-5 text-sm text-slate-200 hover:bg-white/10';

const WISDOM = [
  ['Do your part', 'Study today’s chapter well, even before you know the exam result.'],
  ['Stay steady in change', 'Plans moved? Pause, then pick the next useful step.'],
  ['Start small', 'Ten minutes of practice beats waiting for a free weekend.'],
  ['Notice, then choose', 'A sharp message arrives. Read it twice before replying.'],
  ['Effort is yours', 'Prepare your part of the team talk; reactions are not yours to control.'],
  ['Begin again', 'Missed a habit yesterday? Restart today without scolding yourself.'],
];
const STORIES = [
  ['🪷', 'The lotus leaf', ['A lotus leaf rests on the pond.', 'Water touches it, then rolls away.', 'You can feel a hard comment without carrying it all day.']],
  ['🪔', 'The steady lamp', ['A lamp in a windless room burns without flickering.', 'A busy mind is like a lamp in the wind.', 'One quiet minute can close a window.']],
  ['🐢', 'The tortoise', ['A tortoise draws in its limbs when it needs to.', 'You can draw your attention in too.', 'Put the phone away for one task.']],
] as const;
const QUOTES = ['One difficult moment is not the whole journey.', 'Give your best effort, and let the result arrive in its time.', 'A calm mind is trained gently, again and again.', 'Be a friend to yourself today.'];

/** Unified global sound toggle wired to Sanctuary audio + cosmic pad. */
function Sound() {
  const hydrated = useHydrated();
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const active = hydrated && soundEnabled;

  useEffect(() => {
    syncCosmicPad(active);
    return () => syncCosmicPad(false);
  }, [active]);

  return (
    <button
      type="button"
      className={btn}
      aria-pressed={active}
      onClick={() => updateSettings({ soundEnabled: !soundEnabled })}
    >
      Sound: {active ? 'on' : 'off'}
    </button>
  );
}

function Morpankh() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {WISDOM.map(([idea, example], i) => (
        <button key={idea} type="button" aria-pressed={open === i} className={`${box} min-h-28`} onClick={() => setOpen(open === i ? null : i)}>
          {open === i ? <span className="text-sm text-slate-200">{example}</span> : <span className="font-semibold text-[#D8B978]">🪶 {idea}</span>}
        </button>
      ))}
    </div>
  );
}

function Spark() {
  const hydrated = useHydrated();
  const [text, setText] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [skipped, setSkipped] = useState(false);
  if (skipped) return <p className="text-sm text-slate-300">Skipped. That is completely fine.</p>;
  let saved = '';
  if (hydrated) try { saved = localStorage.getItem('yukti-spark') ?? ''; } catch {}
  return (
    <div className="space-y-3">
      <label className="block text-sm text-slate-200">
        What can you give your best effort to today, without worrying about the result?
        <textarea value={text ?? saved} onChange={(e) => setText(e.target.value)} rows={3} className="mt-2 w-full rounded-xl bg-[#090B1A] p-3" />
      </label>
      <div className="flex gap-3">
        <button type="button" className={btn} onClick={() => { try { localStorage.setItem('yukti-spark', text ?? saved); setStatus('Saved on this device only.'); } catch { setStatus('Could not save on this device.'); } }}>Save</button>
        <button type="button" className={btn} onClick={() => setSkipped(true)}>Skip</button>
      </div>
      <p aria-live="polite" className="text-xs text-slate-400">{status}</p>
    </div>
  );
}

/** Lotus stories swipe through pages; the quote deck reuses the same card. */
function Deck({ pages, copy }: { pages: string[]; copy?: boolean }) {
  const [i, setI] = useState(0);
  const [x, setX] = useState(0);
  const [copied, setCopied] = useState('');
  const go = (d: number) => { setI((n) => (n + d + pages.length) % pages.length); setCopied(''); };
  return (
    <div className="space-y-3">
      <p aria-live="polite" className={`${box} min-h-24 text-slate-100`} onTouchStart={(e) => setX(e.touches[0].clientX)} onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 40) go(d < 0 ? 1 : -1); }}>{pages[i]}</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" className={btn} onClick={() => go(-1)}>Back</button>
        <button type="button" className={btn} onClick={() => go(1)}>Next</button>
        {copy && <button type="button" className={btn} onClick={() => navigator.clipboard.writeText(pages[i]).then(() => setCopied('Copied'), () => setCopied('Copy failed'))}>{copied || 'Copy'}</button>}
        {copy && <Sound />}
      </div>
    </div>
  );
}

function Breath() {
  const hydrated = useHydrated();
  const untimedMode = useAppStore((s) => s.settings.untimedMode);
  const soundEnabled = useAppStore((s) => s.settings.soundEnabled);
  const recordShantiSession = useAppStore((s) => s.recordShantiSession);

  const [minutes, setMinutes] = useState(1);
  const [pattern, setPattern] = useState<'box' | '4-6'>('box');
  const [left, setLeft] = useState(0);
  const [elapsedOpen, setElapsedOpen] = useState(0);
  const [running, setRunning] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const isUntimed = hydrated && untimedMode;

  useEffect(() => {
    if (!running) return;
    if (isUntimed) {
      const t = setTimeout(() => setElapsedOpen((s) => s + 1), 1000);
      return () => clearTimeout(t);
    }
    if (left <= 1) {
      const t = setTimeout(() => {
        setLeft(0);
        setRunning(false);
        recordShantiSession(minutes * 60);
        playTone(587.33, 0.4, 0.05, 'triangle', soundEnabled);
        setSavedNotice('Mindful breath logged to Dashboard.');
      }, 1000);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [running, left, isUntimed, elapsedOpen, minutes, recordShantiSession, soundEnabled]);

  const t = isUntimed ? elapsedOpen : minutes * 60 - left;
  const phase =
    pattern === 'box'
      ? ['Breathe in', 'Hold', 'Breathe out', 'Hold'][Math.floor(t / 4) % 4]
      : t % 10 < 4
      ? 'Breathe in'
      : 'Breathe out';

  function handleToggle() {
    if (running) {
      const logged = isUntimed ? Math.max(15, elapsedOpen) : Math.max(15, minutes * 60 - left);
      if (logged >= 15) {
        recordShantiSession(logged);
        setSavedNotice('Breath pause saved to Dashboard.');
      }
      setRunning(false);
      setLeft(0);
      setElapsedOpen(0);
      return;
    }
    setSavedNotice('');
    setElapsedOpen(0);
    setLeft(isUntimed ? 0 : minutes * 60);
    setRunning(true);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {!isUntimed ? (
          [1, 2, 5].map((m) => (
            <button
              key={m}
              type="button"
              disabled={running}
              aria-pressed={minutes === m}
              className={`${btn} aria-pressed:border-[#D8B978]`}
              onClick={() => setMinutes(m)}
            >
              {m} min
            </button>
          ))
        ) : (
          <span className="rounded-full border border-[#D8B978]/45 bg-[#D8B978]/12 px-3 py-1 text-xs font-medium text-[#EFE4C8]">
            Untimed Calm Pace
          </span>
        )}
        {(['box', '4-6'] as const).map((p) => (
          <button
            key={p}
            type="button"
            disabled={running}
            aria-pressed={pattern === p}
            className={`${btn} aria-pressed:border-[#D8B978]`}
            onClick={() => setPattern(p)}
          >
            {p === 'box' ? '4-4-4-4' : '4-6'}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="text-2xl text-[#D8B978]">
        {running ? phase : 'Ready when you are'}
      </p>
      {running && !isUntimed ? (
        <p className="text-sm text-slate-300">{left} seconds left</p>
      ) : null}
      {running && isUntimed ? (
        <p className="text-sm text-slate-300">Open-ended calm breath · {elapsedOpen}s</p>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <button type="button" className={btn} onClick={handleToggle}>
          {running ? 'Finish & Save' : 'Start'}
        </button>
        <Link href="/world" className={`${btn} inline-flex items-center`}>
          Exit
        </Link>
        <Sound />
      </div>
      {savedNotice ? (
        <p aria-live="polite" className="text-xs text-teal-200">
          {savedNotice}
        </p>
      ) : null}
    </div>
  );
}

const COMPANIONS: Record<string, [string, () => React.ReactNode]> = {
  prithvi: ['Morpankh Wisdom Cards', () => <Morpankh />],
  agni: ['Daily Spark Prompt', () => <Spark />],
  jal: ['Lotus Leaf Story Cards', () => <div className="space-y-4">{STORIES.map(([icon, name, pages]) => <div key={name}><h3 className="mb-2 text-white">{icon} {name}</h3><Deck pages={[...pages]} /></div>)}</div>],
  vayu: ['Vrindavan Breath Timer', () => <Breath />],
  akash: ['Gita-Inspired Quote Deck', () => <Deck pages={QUOTES} copy />],
};

export function ExploreDeeper({ slug }: { slug: string }) {
  const [name, render] = COMPANIONS[slug] ?? [];
  return (
    <details className="yukti-glass rounded-3xl p-6">
      <summary className="cursor-pointer text-lg font-semibold text-[#D8B978]">Explore Deeper</summary>
      <div className="mt-4 space-y-4">
        <div className="flex flex-wrap gap-3">
          {ISLAND_GAMES.filter((g) => g.island === slug).map((g) => <Link key={g.id} href={`/island/${slug}/${g.id}`} className={`${btn} inline-flex items-center`}>{g.title}</Link>)}
        </div>
        {render && <><h2 className="text-xl font-semibold text-white">{name}</h2>{render()}</>}
      </div>
    </details>
  );
}
