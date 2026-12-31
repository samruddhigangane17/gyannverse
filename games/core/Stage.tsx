'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { HelpCircle, Volume2, VolumeX } from 'lucide-react';
import { PreGameQuickGuide } from '@/components/games/PreGameQuickGuide';
import { useHydrated } from '@/components/games/useHydrated';
import { playCrystalChime, playTone } from '@/lib/audio/soundEffects';
import { getIslandBySlug } from '@/lib/data/islands';
import { getNowMs } from '@/lib/utils/timing';
import { useAppStore } from '@/store/useAppStore';
import type { ExtraGameId, GameId, IslandSlug } from '@/types';
import s from './stage.module.css';

const EXTRA_GAME_BY_TITLE: Record<string, { id: ExtraGameId; island: IslandSlug }> = {
  'Vrindavan Echoes': { id: 'vrindavan-echoes', island: 'prithvi' },
  'Kurukshetra Path': { id: 'kurukshetra-path', island: 'prithvi' },
  'Chariot’s Dilemma': { id: 'chariots-dilemma', island: 'agni' },
  'The Archer’s Choice': { id: 'archers-choice', island: 'agni' },
  'Yamuna Ripples': { id: 'yamuna-ripples', island: 'jal' },
  'Krishna’s Reframe': { id: 'krishnas-reframe', island: 'jal' },
  'The Chariot’s Reins': { id: 'chariots-reins', island: 'vayu' },
  'Flute’s Stillness': { id: 'flutes-stillness', island: 'vayu' },
  'Sudarshana Mandala': { id: 'sudarshana-mandala', island: 'akash' },
  'Cosmic Zoom-Out': { id: 'cosmic-zoom-out', island: 'akash' },
};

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
  const recordPractice = useAppStore((st) => st.recordPracticeCompletion);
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
  const [guideOpen, setGuideOpen] = useState(true);
  const started = useRef(0);
  useEffect(() => {
    started.current = getNowMs();
  }, []);

  const theme = THEMES[gameId] ?? THEMES['memory-garden']!;
  const extraMeta = EXTRA_GAME_BY_TITLE[title] ?? {
    id: 'vrindavan-echoes' as ExtraGameId,
    island: (GAME_TO_ISLAND[gameId] ?? 'prithvi') as IslandSlug,
  };
  const island = getIslandBySlug(extraMeta.island);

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
      recordPractice(
        extraMeta.id,
        extraMeta.island,
        title,
        {
          score,
          accuracy: Math.round((score / ROUNDS) * 100),
          durationSeconds: Math.max(1, Math.round((getNowMs() - started.current) / 1000)),
        },
        (['easy', 'medium', 'hard'] as const)[level - 1]
      );
      playCrystalChime(soundEnabled);
    }
    setRound(round + 1);
    setNote(null);
  };

  return (
    <section className={`${s.world} ${s[theme.name]}`}>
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
          <span className="rounded-full border border-white/15 bg-[#090B1A]/75 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
            Bonus Practice · {island?.name ?? 'Realm'}
          </span>
          {hydrated && untimedMode ? (
            <span className="rounded-full border border-[#D8B978]/45 bg-[#090B1A]/75 px-2.5 py-0.5 text-[11px] font-medium text-[#EFE4C8]">
              Untimed Calm Pace
            </span>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {round < ROUNDS ? (
            <button
              type="button"
              onClick={() => setGuideOpen((v) => !v)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#D8B978]/40 bg-[#090B1A]/75 px-3 py-1 text-xs font-medium text-[#EFE4C8] hover:bg-[#D8B978]/20"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#D8B978]" aria-hidden="true" />
              {guideOpen ? 'Hide Guide' : '30s Guide'}
            </button>
          ) : null}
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
      </div>

      {guideOpen && round < ROUNDS ? (
        <div className="relative z-10 my-3">
          <PreGameQuickGuide
            gameId={extraMeta.id}
            title={title}
            startLabel={round === 0 ? 'Start Exercise' : 'Resume Exercise'}
            onStart={() => {
              if (round === 0) started.current = getNowMs();
              setGuideOpen(false);
            }}
          />
        </div>
      ) : null}

      {!guideOpen && round < ROUNDS ? (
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
      ) : guideOpen && round < ROUNDS ? null : (
        <div className={s.done}>
          <span aria-hidden>🪷</span>
          <p>
            You completed {score} of {ROUNDS} rounds ({Math.round((score / ROUNDS) * 100)}%).
            This bonus practice session is saved to your Dashboard; main element crystals
            are unlocked in each island&apos;s primary challenge.
          </p>
          <button
            className={s.next}
            onClick={() => {
              setSeed((n) => n + ROUNDS);
              setRound(0);
              setScore(0);
              started.current = getNowMs();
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
