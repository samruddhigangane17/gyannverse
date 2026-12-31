import {
  AlertTriangle,
  BookOpen,
  Brain,
  Compass,
  Droplets,
  Flame,
  Flower2,
  Sparkles,
  Wind,
} from 'lucide-react';
import { FlowLink } from '@/components/layout/FlowLink';

const REALM_EVIDENCE = [
  {
    realm: 'Prithvi · Memory',
    icon: Brain,
    color: 'text-emerald-300 border-emerald-400/30',
    practised: 'Working memory span, symbol sequencing, and visuospatial pattern recall.',
    purpose:
      'Active recall exercises ask the learner to hold and update short-term sequences briefly before reproducing them, exercising visuospatial sketchpad and phonological rehearsal loops.',
    reference:
      'Baddeley, A. D., & Hitch, G. J. (1974) / Baddeley, A. (2000). The episodic buffer and multicomponent working memory model.',
  },
  {
    realm: 'Vayu · Focus & Attention',
    icon: Wind,
    color: 'text-sky-300 border-sky-400/30',
    practised: 'Selective visual search, distractor inhibition, and sustained attention.',
    purpose:
      'Target-among-distractor scanning and go/no-go restraint train orienting and executive control networks rather than passive scrolling.',
    reference:
      'Posner, M. I., & Petersen, S. E. (1990); Petersen, S. E., & Posner, M. I. (2012). The Attention System of the Human Brain.',
  },
  {
    realm: 'Agni · Logic & Flexibility',
    icon: Flame,
    color: 'text-orange-300 border-orange-400/30',
    practised: 'Pattern deduction, structured consequence weighing, and cognitive set-shifting.',
    purpose:
      'Switching sorting rules mid-task (e.g., from colour to shape) directly illustrates "switch cost" and invites deliberate rule updating under changing conditions.',
    reference:
      'Monsell, S. (2003). Task switching. Trends in Cognitive Sciences — executive control during rule transitions.',
  },
  {
    realm: 'Jal · Emotional Awareness',
    icon: Droplets,
    color: 'text-cyan-300 border-cyan-400/30',
    practised: 'Emotion differentiation (granularity), perspective taking, and pause-before-response.',
    purpose:
      'Putting specific language to mixed feelings ("emotion labeling") and reflecting on constructive responses supports everyday self-regulation without judging emotions as "good" or "bad".',
    reference:
      'Barrett, L. F. et al. (2001). Knowing what you feel and knowing what to do about it; Brackett, M. A. et al. (2012) RULER emotional literacy framework.',
  },
  {
    realm: 'Akash · Mindfulness & Creativity',
    icon: Flower2,
    color: 'text-purple-300 border-purple-400/30',
    practised: 'Unhurried attentional anchoring, mental rehearsal, and divergent idea generation.',
    purpose:
      'Slow visual breathing invites voluntary autonomic settling without forced breath holding, while open-ended brainstorming emphasizes fluency and varied angles over one rigid answer.',
    reference:
      'Tang, Y.-Y., Hölzel, B. K., & Posner, M. I. (2015). The neuroscience of mindfulness meditation; Kabat-Zinn, J. (2003); Runco, M. A. on divergent thinking.',
  },
] as const;

export default function ScienceBehindYuktiPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-10">
      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#D8B978]">
          Evidence, Design &amp; Boundaries
        </p>
        <h1 className="text-3xl font-semibold text-white sm:text-4xl">
          The Science Behind YUKTI
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
          YUKTI blends calm Indian mythological storytelling with structured
          cognitive and socio-emotional practice. This page transparently
          separates peer-reviewed cognitive principles from YUKTI&apos;s own
          design choices and measurement boundaries.
        </p>
      </header>

      {/* Realm Breakdown */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white">
          What Each Panch Tatva Realm Practises
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {REALM_EVIDENCE.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.realm}
                className={`yukti-glass space-y-2.5 rounded-3xl border p-5 ${item.color}`}
              >
                <div className="flex items-center gap-2">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <h3 className="text-base font-semibold text-white">
                    {item.realm}
                  </h3>
                </div>
                <p className="text-xs font-medium text-[#EFE4C8]">
                  Practises: {item.practised}
                </p>
                <p className="text-xs leading-relaxed text-slate-300">
                  {item.purpose}
                </p>
                <p className="border-t border-white/10 pt-2 text-[11px] text-slate-400">
                  <strong className="text-slate-200">Foundational source:</strong>{' '}
                  {item.reference}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Research vs Design Assumptions */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="yukti-hud-frame yukti-glass space-y-3 rounded-3xl p-6">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-300">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Established Research Findings
          </p>
          <ul className="space-y-2 text-xs leading-relaxed text-slate-200">
            <li>
              • Short, structured working-memory, visual-search, and rule-switching
              tasks reliably probe specific attentional and executive processes inside
              that task context.
            </li>
            <li>
              • Differentiating feelings accurately (emotional granularity) helps
              people pick more targeted, less impulsive coping responses.
            </li>
            <li>
              • Slow paced breathing and brief non-judgmental attention pauses help
              many people downshift perceived agitation in the moment.
            </li>
          </ul>
        </div>

        <div className="yukti-hud-frame yukti-glass space-y-3 rounded-3xl p-6">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#D8B978]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            YUKTI Design Assumptions
          </p>
          <ul className="space-y-2 text-xs leading-relaxed text-slate-200">
            <li>
              • Wrapping exercises in serene elemental metaphors (Prithvi, Jal,
              Agni, Vayu, Akash) lowers test-anxiety compared to sterile clinical
              worksheets.
            </li>
            <li>
              • Non-punitive streaks, sound-off defaults, and untimed pacing
              encourage healthier short check-ins rather than compulsive overuse.
            </li>
            <li>
              • Pairing objective game telemetry alongside separate self-reported
              calmness encourages self-reflection without conflating the two.
            </li>
          </ul>
        </div>
      </section>

      {/* Explicit Measurement Limitations */}
      <section className="rounded-3xl border border-amber-400/35 bg-amber-950/20 p-6 space-y-3">
        <div className="flex items-center gap-2 text-amber-300">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-white">
            Limitations of Game-Based Measurement
          </h2>
        </div>
        <ul className="space-y-2 text-xs leading-relaxed text-slate-200 sm:text-sm">
          <li>
            <strong>1. Practice &amp; familiarity effects:</strong> Getting faster
            at Memory Garden or Focus Finder reflects skill inside those specific
            interfaces—it does not guarantee broad IQ gains or clinical changes.
          </li>
          <li>
            <strong>2. Day-to-day noise:</strong> Sleep quality, screen lighting,
            distractions, and mood strongly influence reaction times and accuracy on
            any given day.
          </li>
          <li>
            <strong>3. Non-clinical scope:</strong> YUKTI is an educational
            self-practice and well-being companion. It does not assess, prevent,
            or treat mental disorders, nor replace licensed educators or healthcare
            professionals.
          </li>
        </ul>
      </section>

      <div className="flex flex-wrap gap-3">
        <FlowLink
          href="/assessment"
          flowLabel="Opening Baseline Assessment"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D8B978] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#090B1A]"
        >
          Take 5-Part Assessment
        </FlowLink>
        <FlowLink
          href="/focus-guide"
          flowLabel="Opening Focus Guide"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-5 py-2 text-xs font-semibold text-slate-100 hover:bg-white/10"
        >
          Open Practical Focus Guide
        </FlowLink>
        <FlowLink
          href="/world"
          flowLabel="Entering Panchabhoomi"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-5 py-2 text-xs font-semibold text-slate-100 hover:bg-white/10"
        >
          <Compass className="h-4 w-4 text-[#D8B978]" aria-hidden="true" />
          Return to World Map
        </FlowLink>
      </div>
    </div>
  );
}
