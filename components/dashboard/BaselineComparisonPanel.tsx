'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, HeartHandshake, Sparkles } from 'lucide-react';
import { FlowLink } from '@/components/layout/FlowLink';
import { useAppStore } from '@/store/useAppStore';

export function BaselineComparisonPanel() {
  const assessments = useAppStore((s) => s.assessments);
  const mindfulnessSessions = useAppStore((s) => s.mindfulnessSessions);

  const initial = assessments[0] ?? null;
  const latest = assessments.length > 1 ? assessments[assessments.length - 1] : null;
  const latestCalm = mindfulnessSessions[0] ?? null;

  if (!initial) {
    return (
      <section className="yukti-hud-frame yukti-glass relative z-10 space-y-4 rounded-3xl p-6">
        <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
        <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
        <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
        <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#D8B978]">
              <Activity className="h-4 w-4" aria-hidden="true" />
              Baseline vs Current Performance
            </p>
            <h2 className="text-xl font-semibold text-white">
              Start with Your Five-Part Baseline Assessment
            </h2>
            <p className="max-w-2xl text-xs text-slate-300">
              No baseline recorded yet—YUKTI never invents placeholder progress.
              Complete your 2-minute starting snapshot to unlock Initial vs Latest
              charts and earn +{25} XP.
            </p>
          </div>
          <FlowLink
            href="/assessment"
            flowLabel="Opening Baseline Assessment"
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#D8B978] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A]"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Take Baseline Assessment
          </FlowLink>
        </div>
      </section>
    );
  }

  const chartData = [
    {
      domain: 'Memory',
      Initial: initial.memoryAccuracy,
      Latest: latest ? latest.memoryAccuracy : initial.memoryAccuracy,
    },
    {
      domain: 'Focus',
      Initial: initial.focusAccuracy,
      Latest: latest ? latest.focusAccuracy : initial.focusAccuracy,
    },
    {
      domain: 'Logic',
      Initial: initial.logicAccuracy,
      Latest: latest ? latest.logicAccuracy : initial.logicAccuracy,
    },
  ];

  return (
    <section className="yukti-hud-frame yukti-glass relative z-10 space-y-5 rounded-3xl p-6">
      <span className="yukti-hud-corner yukti-hud-corner-tl" aria-hidden="true" />
      <span className="yukti-hud-corner yukti-hud-corner-tr" aria-hidden="true" />
      <span className="yukti-hud-corner yukti-hud-corner-bl" aria-hidden="true" />
      <span className="yukti-hud-corner yukti-hud-corner-br" aria-hidden="true" />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#D8B978]">
            <Activity className="h-4 w-4" aria-hidden="true" />
            Baseline vs Latest Assessment ({assessments.length} recorded)
          </p>
          <h2 className="mt-1 text-xl font-semibold text-white">
            Measured Task Performance vs Self-Reported Well-Being
          </h2>
          <p className="text-xs text-slate-300">
            Comparing initial baseline ({new Date(initial.completedAt).toLocaleDateString()})
            {latest
              ? ` with follow-up (${new Date(latest.completedAt).toLocaleDateString()})`
              : ' — take a follow-up check-in later to compare growth over time'}
            .
          </p>
        </div>

        <FlowLink
          href="/assessment"
          flowLabel="Opening Follow-up Assessment"
          className="inline-flex min-h-9 items-center rounded-full border border-[#D8B978]/50 bg-[#D8B978]/15 px-4 py-1.5 text-xs font-semibold text-[#EFE4C8] hover:bg-[#D8B978]/25"
        >
          Take Follow-Up Assessment
        </FlowLink>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        {/* Measured Game / Assessment Performance Chart */}
        <div className="rounded-2xl border border-white/10 bg-[#080B20]/75 p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-cyan-200">
            Measured Task Accuracy (%)
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="domain" stroke="#CBD5E1" fontSize={12} />
                <YAxis domain={[0, 100]} stroke="#CBD5E1" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#090B1A',
                    borderColor: 'rgba(216,185,120,0.4)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#F8FAFC',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Initial" fill="#38BDF8" radius={[6, 6, 0, 0]} />
                {latest ? (
                  <Bar dataKey="Latest" fill="#D8B978" radius={[6, 6, 0, 0]} />
                ) : null}
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            Focus Avg Response: Baseline {initial.focusAvgResponseMs} ms
            {latest ? ` -> Latest ${latest.focusAvgResponseMs} ms` : ''}.
          </p>
        </div>

        {/* Clearly Separated Self-Reported Well-Being Box */}
        <div className="flex flex-col justify-between space-y-3 rounded-2xl border border-teal-400/25 bg-[#071826]/75 p-4">
          <div className="space-y-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-300">
              <HeartHandshake className="h-4 w-4" aria-hidden="true" />
              Self-Reported Well-Being (Separate Metric)
            </p>
            <div className="space-y-2 text-xs text-slate-200">
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/25 px-3 py-2">
                <span>Emotional Awareness Clarity</span>
                <strong className="text-[#EFE4C8]">
                  {initial.emotionSkipped
                    ? 'Skipped'
                    : `${initial.emotionalAwarenessRating}/5`}
                  {latest && !latest.emotionSkipped
                    ? ` → ${latest.emotionalAwarenessRating}/5`
                    : ''}
                </strong>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/25 px-3 py-2">
                <span>Perceived Calmness</span>
                <strong className="text-teal-200">
                  {initial.mindfulnessSkipped
                    ? 'Skipped'
                    : `${initial.calmnessRating}/5`}
                  {latest && !latest.mindfulnessSkipped
                    ? ` → ${latest.calmnessRating}/5`
                    : ''}
                </strong>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/25 px-3 py-2">
                <span>Latest Shanti Breath Calmness Shift</span>
                <strong className="text-emerald-200">
                  {latestCalm && latestCalm.beforeCalmness && latestCalm.afterCalmness
                    ? `${latestCalm.beforeCalmness}/5 → ${latestCalm.afterCalmness}/5`
                    : 'Not logged yet'}
                </strong>
              </div>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-400">
            Higher game scores show task familiarity within these exercises—they do
            not claim improved intelligence or clinical mental health.
          </p>
        </div>
      </div>
    </section>
  );
}
