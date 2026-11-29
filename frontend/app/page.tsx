import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import {
  ArrowRight,
  BadgeCheck,
  Braces,
  FileSearch,
  GitBranch,
  KeyRound,
  MessagesSquare,
  Play,
  Quote,
  Radar,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
  TrendingDown,
  TriangleAlert,
  Workflow,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'SwarmOS · See what your LangGraph agents hand off',
  description:
    'SwarmOS analyzes agent-to-agent communication in LangGraph and LangSmith: unused context, changed facts, and the exact action to fix each handoff.',
};

const problems = [
  {
    icon: Trash2,
    title: 'Useful work gets thrown away',
    body: 'A researcher gathers ten pages. The next agent uses two lines. You still pay to generate, send, and read all of it.',
  },
  {
    icon: TriangleAlert,
    title: 'Facts quietly change',
    body: '“Spend grew 18%” becomes “spend fell 11%” two agents later. The final answer sounds confident—and is wrong.',
  },
  {
    icon: FileSearch,
    title: 'Debugging starts at the wrong end',
    body: 'A bad output rarely tells you which handoff lost, ignored, or rewrote the fact that mattered.',
  },
];

const catches = [
  {
    icon: TrendingDown,
    eyebrow: 'Token waste',
    title: 'Text that was passed and never used',
    body: 'SwarmOS names the field, shows what was sent, and points to the later output that ignored it.',
  },
  {
    icon: Radar,
    eyebrow: 'Root cause',
    title: 'The exact handoff where output went wrong',
    body: 'Follow the fact from one agent to the next and see where a number, direction, or conclusion changed.',
  },
  {
    icon: BadgeCheck,
    eyebrow: 'Clear action',
    title: 'What to change, and what improves',
    body: 'Every confirmed issue becomes a short action with the expected result—not a vague warning or another dashboard to interpret.',
  },
];

const steps = [
  {
    icon: KeyRound,
    title: 'Create an account and project',
    body: 'Your runs stay under your account. Each project gets its own CLI key.',
  },
  {
    icon: Terminal,
    title: 'Run one command',
    body: 'Use swarmos langsmith for the newest run, --last 10 for history, or --watch while you build.',
  },
  {
    icon: MessagesSquare,
    title: 'Read the handoff, fix the cause',
    body: 'See the message, the reply, the evidence, and the next instruction to change.',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <SiteHeader />

      <main>
        <section className="relative overflow-hidden border-b border-slate-800">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.18),transparent_35%),radial-gradient(circle_at_top_right,rgba(217,70,239,0.14),transparent_30%),linear-gradient(180deg,rgba(15,23,42,0.2),rgba(2,6,23,0))]" />
          <div className="relative mx-auto grid max-w-7xl gap-14 px-4 py-16 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:px-8 lg:py-24">
            <div className="flex flex-col justify-center">
              <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.22em] text-purple-300">
                <Sparkles className="h-4 w-4" /> LangGraph handoff observability
              </p>
              <h1 className="mt-6 text-5xl font-semibold leading-[1.03] tracking-tight text-white sm:text-6xl lg:text-7xl">
                See what your agents pass.
                <span className="block bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
                  Catch what they lose.
                </span>
              </h1>
              <p className="mt-7 max-w-2xl text-lg leading-relaxed text-slate-300">
                SwarmOS analyzes agent-to-agent communication inside LangGraph runs. It shows what information was handed off, what the next agent ignored, and where a fact changed—so every handoff becomes{' '}
                <span className="font-semibold text-white">cheaper, more efficient, and more accurate.</span>
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/signup" className="flex items-center gap-2 rounded-xl bg-purple-500 px-6 py-3.5 font-semibold text-white shadow-lg shadow-purple-950/40 transition hover:bg-purple-400">
                  Create free account <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/flow" className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-6 py-3.5 font-semibold text-slate-100 transition hover:bg-slate-800">
                  <Play className="h-4 w-4" /> See how it works
                </Link>
              </div>
              <p className="mt-5 text-sm text-slate-500">Already use the CLI? <Link href="/login" className="text-purple-300 hover:text-purple-200">Log in</Link> or <Link href="/runs" className="text-purple-300 hover:text-purple-200">open your runs</Link>.</p>

              <dl className="mt-12 grid grid-cols-3 gap-4 border-t border-slate-800 pt-7">
                {[
                  ['Cheaper', 'Stop paying for context nobody uses'],
                  ['More efficient', 'Only useful information moves to the next agent'],
                  ['More accurate', 'Catch facts that change before they reach the output'],
                ].map(([value, label]) => (
                  <div key={value}>
                    <dt className="font-semibold text-white">{value}</dt>
                    <dd className="mt-1 text-xs leading-relaxed text-slate-500">{label}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative">
              <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-blue-500/20 via-purple-500/10 to-pink-500/20 blur-2xl" />
              <div className="relative overflow-hidden rounded-[1.75rem] border border-slate-700/80 bg-slate-900/90 shadow-2xl shadow-black/50">
                <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-purple-300">Live run analysis</p>
                    <h2 className="mt-1 font-semibold text-white">Executive research report</h2>
                  </div>
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">Completed</span>
                </div>

                <div className="p-5">
                  <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-2 text-center">
                    {['Researcher', 'Analyst', 'Presenter'].map((agent, index) => (
                      <div key={agent} className="contents">
                        <div className={`rounded-2xl border p-3 ${index === 1 ? 'border-amber-400/50 bg-amber-400/10' : index === 2 ? 'border-red-400/50 bg-red-400/10' : 'border-emerald-400/40 bg-emerald-400/10'}`}>
                          <Workflow className="mx-auto h-5 w-5 text-slate-200" />
                          <p className="mt-2 text-xs font-semibold sm:text-sm">{agent}</p>
                          <p className="mt-1 hidden text-[11px] text-slate-400 sm:block">{index === 0 ? 'Source brief' : index === 1 ? 'Unused context' : 'Changed figure'}</p>
                        </div>
                        {index < 2 && <ArrowRight className={`h-5 w-5 ${index === 0 ? 'text-amber-300' : 'text-red-300'}`} />}
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 space-y-3">
                    <article className="rounded-2xl border border-amber-400/30 bg-amber-400/5 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-amber-300">Inefficiency · Researcher → Analyst</p>
                      <p className="mt-2 text-sm leading-relaxed text-slate-200">The research brief was handed off, but most of it never appears in the analysis.</p>
                      <p className="mt-3 flex gap-2 text-xs leading-relaxed text-slate-400"><Quote className="mt-0.5 h-3.5 w-3.5 shrink-0" /> “Cloud infrastructure spend grew 18% year over year…”</p>
                    </article>
                    <article className="rounded-2xl border border-red-400/30 bg-red-400/5 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-red-300">Error · Analyst → Presenter</p>
                      <p className="mt-2 text-sm leading-relaxed text-slate-200">The conclusion changed direction without new evidence.</p>
                      <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                        <p className="rounded-lg bg-slate-950/70 p-2 text-slate-300">Analyst: “Spend grew 18%.”</p>
                        <p className="rounded-lg bg-slate-950/70 p-2 text-slate-300">Presenter: “Spend fell 11%.”</p>
                      </div>
                    </article>
                  </div>

                  <div className="mt-5 rounded-2xl bg-slate-950/80 p-4 font-mono text-xs leading-relaxed text-slate-300">
                    <p><span className="text-slate-600">$</span> swarmos langsmith --watch</p>
                    <p className="mt-2 text-emerald-300">New run analyzed · 1 error · 1 to tighten</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-purple-300">The blind spot</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Your final answer can look right while the handoff is already broken.</h2>
            <p className="mt-4 leading-relaxed text-slate-400">LangSmith shows the trace. SwarmOS reads the communication inside it: the fields, claims, and context moving between agents.</p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {problems.map((item) => (
              <article key={item.title} className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
                <item.icon className="h-7 w-7 text-purple-300" />
                <h3 className="mt-5 text-lg font-semibold text-white">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-slate-800 bg-slate-900/40">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-purple-300">What SwarmOS catches</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Evidence first. Then a precise next step.</h2>
              </div>
              <Link href="/signup" className="flex items-center gap-2 font-medium text-purple-300 hover:text-purple-200">Analyze your first run <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className="mt-10 grid gap-5 lg:grid-cols-3">
              {catches.map((item) => (
                <article key={item.title} className="rounded-3xl border border-slate-800 bg-slate-950/70 p-6">
                  <item.icon className="h-7 w-7 text-emerald-300" />
                  <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-purple-300">{item.eyebrow}</p>
                  <h3 className="mt-2 text-lg font-semibold leading-snug text-white">{item.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">{item.body}</p>
                </article>
              ))}
            </div>

            <div className="mt-8 grid gap-5 rounded-3xl border border-emerald-400/20 bg-emerald-400/5 p-6 lg:grid-cols-[auto_1fr_auto] lg:items-center">
              <ShieldCheck className="h-9 w-9 text-emerald-300" />
              <div>
                <h3 className="font-semibold text-white">Model findings must prove themselves</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-400">Every LLM finding must quote an event that actually exists. If SwarmOS cannot verify the agent, event, and exact words, the finding is labeled <span className="text-slate-200">Unconfirmed</span> and excluded from counts and actions.</p>
              </div>
              <span className="rounded-full border border-emerald-400/30 px-3 py-1 text-xs font-medium text-emerald-300">Verified against the trace</span>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-purple-300">From trace to fix</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Keep LangGraph. Keep LangSmith. Add the missing reading layer.</h2>
              <p className="mt-4 leading-relaxed text-slate-400">No agent rewrite and no new tracing system. SwarmOS works from the runs you already produce.</p>
              <Link href="/start" className="mt-7 inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 font-medium hover:bg-slate-800">Read the setup guide <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <ol className="space-y-4">
              {steps.map((step, index) => (
                <li key={step.title} className="flex gap-5 rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-300"><step.icon className="h-5 w-5" /></div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Step {index + 1}</p>
                    <h3 className="mt-1 font-semibold text-white">{step.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-400">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2rem] border border-purple-400/30 bg-gradient-to-br from-blue-600/25 via-purple-600/25 to-pink-600/20 px-6 py-12 text-center sm:px-12">
            <GitBranch className="mx-auto h-9 w-9 text-purple-200" />
            <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">Make the next agent run easier to trust.</h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-300">Create an account, connect LangSmith, and see the handoffs behind your next output.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/signup" className="rounded-xl bg-white px-6 py-3 font-semibold text-slate-950 hover:bg-slate-200">Create account</Link>
              <Link href="/login" className="rounded-xl border border-white/30 px-6 py-3 font-semibold text-white hover:bg-white/10">Log in</Link>
            </div>
            <p className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400"><Braces className="h-3.5 w-3.5" /> Built for LangGraph workflows traced in LangSmith</p>
          </div>
        </section>
      </main>
    </div>
  );
}
