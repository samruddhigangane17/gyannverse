'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useHydrated } from '@/components/games/useHydrated';
import RewardPopup from '@/components/rewards/RewardPopup';
import { playCrystalChime, playTone } from '@/lib/audio/soundEffects';
import { getIslandBySlug } from '@/lib/data/islands';
import { useAppStore } from '@/store/useAppStore';
import type { GameId } from '@/types';
import s from './stage.module.css';

export type RoundProps = {
  turn: number;
  level: number;
  answer: (ok: boolean, note?: string) => void;
};
const ROUNDS = 6;

const THEMES: Partial<Record<GameId, { name: string; items: string[]; ground: string }>> = {
  'memory-garden': { name: 'earth', items: ['🍃', '🌿', '🌸'], ground: '🌳🌿🌷🌲🌱🌻🌳' },
  'logic-forge': { name: 'fire', items: ['🔥', '✨', '🟠'], ground: '🪔🔥🏹☸️🏹🔥🪔' },
  'emotion-match': { name: 'water', items: ['💧', '🫧', '💦'], ground: '🌊🪷🌊🐟🌊🪷🌊' },
  'focus-finder': { name: 'air', items: ['🪶', '☁️', '🍂'], ground: '☁️🎐🪁☁️🪈🎐☁️' },
  'cosmic-shapes': { name: 'space', items: ['⭐', '✦', '🪐'], ground: '🌌✨🌙🪐🌠✨🌌' },
};

const GAME_TO_ISLAND: Record<GameId, string> = {
  'memory-garden': 'prithvi',
  'emotion-match': 'jal',
  'logic-forge': 'agni',
  'focus-finder': 'vayu',
  'cosmic-shapes': 'akash',
};

/** Shows a sequence one item at a time, then accepts the player's taps. */
export function useSequence(make: () => number[], answer: RoundProps['answer']) {
  const [seq] = useState(make);
  const [tick, setTick] = useState(0);
  const [taps, setTaps] = useState(0);
  const playing = tick < seq.length * 2;
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setTick((n) => n + 1), tick % 2 ? 250 : 650);
    return () => clearTimeout(t);
  }, [tick, playing]);
  const lit = playing && tick % 2 === 0 ? seq[tick / 2] : -1;
  const tap = (i: number) => {
    if (playing || taps >= seq.length) return;
    if (i !== seq[taps]) {
      setTaps(seq.length);
      answer(false);
      return;
    }
    setTaps(taps + 1);
    if (taps + 1 === seq.length) answer(true);
  };
  const replay = () => {
    setTick(0);
    setTaps(0);
  };
  return { lit, tap, playing, taps, total: seq.length, replay };
}

export default function Stage({
  title,
  hint,
  gameId,
  render,
}: {
  title: string;
  hint: string;
  gameId: GameId;
  render: (p: RoundProps) => ReactNode;
}) {
  const record = useAppStore((st) => st.recordGameCompletion);
  const soundEnabled = useAppStore((st) => st.settings.soundEnabled);
  const untimedMode = useAppStore((st) => st.settings.untimedMode);
  const updateSettings = useAppStore((st) => st.updateSettings);
  const hydrated = useHydrated();

  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 60));
  const [round, setRound] = useState(0);
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const [streak, setStreak] = useState({ good: 0, bad: 0 });
  const [awardedCrystal, setAwardedCrystal] = useState<boolean | null>(null);
  const started = useRef(0);
  useEffect(() => {
    started.current = Date.now();
  }, []);

  const theme = THEMES[gameId] ?? THEMES['memory-garden']!;
  const island = getIslandBySlug(GAME_TO_ISLAND[gameId] ?? 'prithvi');

  const answer = (ok: boolean, text?: string) => {
    if (note !== null) return;
    setStreak((r) => ({ good: ok ? r.good + 1 : 0, bad: ok ? 0 : r.bad + 1 }));
    if (ok) {
      setScore((n) => n + 1);
      playTone(659.25, 0.22, 0.05, 'triangle', soundEnabled);
    } else {
      playTone(246.94, 0.18, 0.03, 'sine', soundEnabled);
    }
    setNote(
      text ??
        (ok
          ? 'Well done. Steady and clear.'
          : 'Not this time. Take a breath and try the next one.')
    );
  };

  const next = () => {
    if (streak.good >= 3) {
      setLevel((l) => Math.min(3, l + 1));
      setStreak({ good: 0, bad: 0 });
    }
    if (streak.bad >= 2) {
      setLevel((l) => Math.max(1, l - 1));
      setStreak({ good: 0, bad: 0 });
    }
    if (round + 1 === ROUNDS) {
      const { awardedCrystal: unlocked } = record(
        gameId,
        {
          score,
          accuracy: Math.round((score / ROUNDS) * 100),
          durationSeconds: Math.round((Date.now() - started.current) / 1000),
        },
        (['easy', 'medium', 'hard'] as const)[level - 1]
      );
      playCrystalChime(soundEnabled);
      setAwardedCrystal(unlocked);
    }
    setRound(round + 1);
    setNote(null);
  };

  return (
    <section className={`${s.world} ${s[theme.name]}`}>
      {awardedCrystal !== null ? (
        <RewardPopup
          awarded={awardedCrystal}
          gameTitle={title}
          colorHex={island?.accentHex}
          onClose={() => setAwardedCrystal(null)}
        />
      ) : null}

      {Array.from({ length: 18 }, (_, n) => (
        <i
          key={n}
          className={s.particle}
          style={{
            left: `${(n * 41) % 96}%`,
            top: `${(n * 57) % 92}%`,
            animationDelay: `${n * -0.7}s`,
          }}
          aria-hidden
        >
          {theme.items[n % theme.items.length]}
        </i>
      ))}

      <div className="relative z-10 mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2>{title}</h2>
          {hydrated && untimedMode ? (
            <span className="rounded-full border border-[#D8B978]/45 bg-[#090B1A]/75 px-2.5 py-0.5 text-[11px] font-medium text-[#EFE4C8]">
              Untimed Calm Pace
            </span>
          ) : null}
        </div>
        {hydrated ? (
          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !soundEnabled })}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            aria-pressed={soundEnabled}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/20 bg-[#090B1A]/75 px-3 py-1 text-xs font-medium text-slate-200 hover:border-[#D8B978]/50"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {soundEnabled ? 'Sound On' : 'Muted'}
          </button>
        ) : null}
      </div>

      {round < ROUNDS ? (
        <>
          <p>
            {hint} Round {round + 1} of {ROUNDS}, level {level}.
          </p>
          <div className={s.view}>
            <div key={round} className={s.floor}>
              {hydrated && render({ level, answer, turn: seed + round })}
            </div>
          </div>
          <p aria-live="polite" className={s.note}>
            {note}
          </p>
          {note !== null && (
            <button className={s.next} onClick={next}>
              Continue
            </button>
          )}
        </>
      ) : (
        <div className={s.done}>
          <span aria-hidden>🪷</span>
          <p>
            You completed {score} of {ROUNDS} rounds. This reflects your practice
            today.
          </p>
          <button
            className={s.next}
            onClick={() => {
              setSeed((n) => n + ROUNDS);
              setRound(0);
              setScore(0);
              setAwardedCrystal(null);
              started.current = Date.now();
            }}
          >
            Play again
          </button>
        </div>
      )}
      <div className={s.ground} aria-hidden>
        {Array.from(new Intl.Segmenter().segment(theme.ground), (g, n) => (
          <span key={n} style={{ animationDelay: `${n * -0.5}s` }}>
            {g.segment}
          </span>
        ))}
      </div>
    </section>
  );
}
