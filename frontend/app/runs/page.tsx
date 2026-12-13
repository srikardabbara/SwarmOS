'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  api,
  getSessionToken,
  Project,
  ProjectKeyError,
  Trace,
  User,
} from '@/lib/api';
import { displayAgentName } from '@/lib/agents';
import { runListLine } from '@/lib/analysis';
import { ConnectWalkthrough } from '@/components/ProjectUnlock';
import { SiteHeader } from '@/components/SiteHeader';
import { ArrowRight, CheckCircle2, Clock, KeyRound, Plus, RefreshCw, XCircle } from 'lucide-react';

const ANALYZE_COMMANDS: [string, string][] = [
  ['swarmos langsmith', 'The newest finished run'],
  ['swarmos langsmith --last 10', 'The 10 newest runs, up to 50'],
  ['swarmos langsmith --watch', 'Each new run as it finishes, until Ctrl+C'],
];

function AnalyzeMore() {
  const [copied, setCopied] = useState<string | null>(null);
  return (
    <div className="mb-4 rounded-lg border border-slate-700/40 bg-slate-900/40 p-4">
      <p className="text-sm font-medium text-slate-200">Analyze more runs</p>
      <p className="mt-1 text-xs text-slate-500">
        Run one of these in the terminal where the exports from{' '}
        <Link href="/start" className="text-blue-300 hover:text-blue-200">Instructions</Link> are set.
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {ANALYZE_COMMANDS.map(([command, label]) => (
          <button
            key={command}
            type="button"
            onClick={() => navigator.clipboard.writeText(command).then(() => setCopied(command)).catch(() => setCopied(null))}
            className="rounded-md border border-slate-700/50 bg-slate-950/60 px-3 py-2 text-left transition-colors hover:border-slate-500/60"
          >
            <code className="block font-mono text-xs text-slate-100">{command}</code>
            <span className="mt-1 block text-xs text-slate-500">{copied === command ? 'Copied' : label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function RunsPage() {
  const [traces, setTraces] = useState<Trace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [projectName, setProjectName] = useState<string | null>(null);
  const [account, setAccount] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [newProjectName, setNewProjectName] = useState('');
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [claimKey, setClaimKey] = useState('');
  const [accountBusy, setAccountBusy] = useState(false);
  const [accountError, setAccountError] = useState<string | null>(null);

  useEffect(() => {
    void initialize();
  }, []);

  useEffect(() => {
    if (!unlocked) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void loadTraces(true);
    }, 20000);
    return () => window.clearInterval(timer);
  }, [unlocked]);

  async function initialize() {
    if (!getSessionToken()) {
      setUnlocked(false);
      setLoading(false);
      return;
    }
    try {
      const [user, ownedProjects] = await Promise.all([api.me(), api.listAccountProjects()]);
      setAccount(user);
      setProjects(ownedProjects);
      setProjectName(ownedProjects[0]?.name || null);
      setUnlocked(true);
      await loadTraces();
    } catch {
      setUnlocked(false);
      setAccount(null);
      setLoading(false);
    }
  }

  async function loadTraces(quiet = false) {
    try {
      if (!quiet) setLoading(true);
      const data = await api.listTraces({ limit: 50 });
      setTraces(data);
      setError(null);
    } catch (err) {
      if (err instanceof ProjectKeyError) {
        setUnlocked(false);
        setAccount(null);
        return;
      }
      if (quiet) return;
      setError('Failed to load traces. Is the backend running?');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function createProject(event: FormEvent) {
    event.preventDefault();
    try {
      setAccountBusy(true);
      setAccountError(null);
      const project = await api.createAccountProject(newProjectName.trim());
      if (!project.api_key) throw new Error('The API did not return a project key');
      setProjects((current) => [...current, project]);
      setProjectName(project.name);
      setCreatedKey(project.api_key);
      setNewProjectName('');
    } catch (err) {
      setAccountError(err instanceof Error ? err.message : 'Failed to create project');
    } finally {
      setAccountBusy(false);
    }
  }

  async function rotateKey(project: Project) {
    try {
      setAccountBusy(true);
      setAccountError(null);
      const rotated = await api.rotateProjectKey(project.id);
      if (!rotated.api_key) throw new Error('The API did not return a project key');
      setCreatedKey(rotated.api_key);
      setProjectName(rotated.name);
    } catch (err) {
      setAccountError(err instanceof Error ? err.message : 'Failed to create a new key');
    } finally {
      setAccountBusy(false);
    }
  }

  async function claimProject(event: FormEvent) {
    event.preventDefault();
    try {
      setAccountBusy(true);
      setAccountError(null);
      const project = await api.claimProject(claimKey.trim());
      setProjects((current) => current.some((item) => item.id === project.id) ? current : [...current, project]);
      setProjectName(project.name);
      setClaimKey('');
      await loadTraces(true);
    } catch (err) {
      setAccountError(err instanceof Error ? err.message : 'Failed to link project');
    } finally {
      setAccountBusy(false);
    }
  }

  function getStatusIcon(status: string) {
    switch (status) {
      case 'completed': return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'failed': return <XCircle className="h-5 w-5 text-red-500" />;
      default: return <Clock className="h-5 w-5 text-blue-500" />;
    }
  }

  function getStatusColor(status: string) {
    switch (status) {
      case 'completed': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'failed': return 'bg-red-500/10 text-red-500 border-red-500/20';
      default: return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <SiteHeader
        actions={unlocked ? (
          <>
            {account && <span className="hidden px-2 text-sm text-slate-400 lg:block">{account.email}</span>}
            <button onClick={() => loadTraces()} className="rounded-lg border border-blue-500/20 bg-blue-500/10 px-4 py-2 text-blue-400 transition-colors hover:bg-blue-500/20">
              Refresh
            </button>
          </>
        ) : null}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {!unlocked && (
          <section className="mx-auto max-w-3xl rounded-3xl border border-purple-400/30 bg-purple-500/10 p-6 text-center sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-purple-300">Account required</p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-50">Create an account to create projects and save runs.</h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
              SwarmOS stores every project and LangGraph analysis under your account. The CLI still receives a separate key for each project after you sign in.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/signup" className="rounded-lg bg-purple-500 px-5 py-2.5 font-medium text-white hover:bg-purple-400">Create account</Link>
              <Link href="/login" className="rounded-lg border border-slate-600 bg-slate-900/70 px-5 py-2.5 text-slate-100 hover:bg-slate-800">Log in</Link>
            </div>
            <p className="mx-auto mt-5 max-w-lg text-xs leading-relaxed text-slate-400">
              Already have a project key from an earlier setup? Log in first, then link that project to your account from this page.
            </p>
          </section>
        )}

        {unlocked && (
          <>
            {error && (
              <div className="mb-6 rounded-lg border border-red-500/20 bg-red-500/10 p-4">
                <div className="flex items-start">
                  <XCircle className="mr-3 mt-0.5 h-5 w-5 text-red-500" />
                  <div>
                    <h3 className="font-medium text-red-400">Error</h3>
                    <p className="mt-1 text-sm text-red-300/70">{error}</p>
                    <p className="mt-2 text-xs text-red-300/50">Make sure the backend is running on port 8000.</p>
                  </div>
                </div>
              </div>
            )}

            {account && (
              <section className="mb-6 rounded-2xl border border-slate-700/50 bg-slate-900/50 p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-purple-300">Signed in</p>
                    <h2 className="mt-1 text-xl font-semibold text-slate-100">{account.name}’s projects</h2>
                    <p className="mt-1 text-sm text-slate-400">Runs from every project below appear in this account.</p>
                  </div>
                  {projects.length > 0 && (
                    <form onSubmit={createProject} className="flex flex-wrap gap-2">
                      <input
                        value={newProjectName}
                        onChange={(event) => setNewProjectName(event.target.value)}
                        placeholder="Project name"
                        aria-label="SwarmOS project name"
                        className="rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-slate-100"
                      />
                      <button disabled={accountBusy || !newProjectName.trim()} className="flex items-center gap-1 rounded-lg border border-purple-400/30 bg-purple-500/15 px-3 py-2 text-sm text-purple-100 disabled:opacity-50">
                        <Plus className="h-4 w-4" /> Create project
                      </button>
                    </form>
                  )}
                </div>

                {projects.length === 0 && !createdKey && (
                  <form
                    onSubmit={createProject}
                    className="mt-5 rounded-xl border border-purple-400/35 bg-purple-500/10 p-5"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-purple-200">Start here</p>
                    <h3 className="mt-2 text-lg font-semibold text-slate-50">Create your first SwarmOS project</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-300">
                      Pick any name to get a CLI key. You do not need LangSmith yet — connect it after.
                    </p>
                    <label htmlFor="new-project-name" className="mt-4 block text-sm font-medium text-slate-200">
                      Project name
                    </label>
                    <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                      <input
                        id="new-project-name"
                        value={newProjectName}
                        onChange={(event) => setNewProjectName(event.target.value)}
                        placeholder="e.g. research-agents"
                        aria-label="SwarmOS project name"
                        autoFocus
                        className="min-w-0 flex-1 rounded-lg border border-purple-300/40 bg-slate-950/80 px-4 py-3 text-base text-slate-100 placeholder:text-slate-500"
                      />
                      <button
                        disabled={accountBusy || !newProjectName.trim()}
                        className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-purple-500 px-5 py-3 text-sm font-medium text-white hover:bg-purple-400 disabled:opacity-50"
                      >
                        <Plus className="h-4 w-4" /> Create project
                      </button>
                    </div>
                  </form>
                )}

                {projects.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {projects.map((project) => (
                      <span key={project.id} className="flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950/60 py-1 pl-3 pr-1 text-sm text-slate-200">
                        {project.name}
                        <button type="button" disabled={accountBusy} onClick={() => rotateKey(project)} title="Create a new CLI key and replace the old one" className="flex items-center gap-1 rounded-full bg-slate-800 px-2 py-1 text-xs text-slate-300 hover:bg-slate-700 disabled:opacity-50">
                          <KeyRound className="h-3 w-3" /> New key
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <form onSubmit={claimProject} className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-800 pt-4">
                  <label htmlFor="claim-project-key" className="text-sm text-slate-400">Have an existing project key?</label>
                  <input id="claim-project-key" value={claimKey} onChange={(event) => setClaimKey(event.target.value)} placeholder="swarmos_..." className="min-w-64 flex-1 rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 font-mono text-sm text-slate-100" />
                  <button disabled={accountBusy || !claimKey.trim()} className="rounded-lg border border-blue-400/30 bg-blue-500/10 px-3 py-2 text-sm text-blue-200 disabled:opacity-50">Link project</button>
                </form>
                {accountError && <p className="mt-3 text-sm text-red-300">{accountError}</p>}
                {createdKey && (
                  <div className="mt-5 space-y-4">
                    <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/5 p-4">
                      <p className="font-medium text-emerald-200">Your SwarmOS project key</p>
                      <p className="mt-1 text-sm text-slate-400">
                        Copy this now. SwarmOS stores only a hash, so it cannot be shown again. “New key” replaces it.
                      </p>
                      <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-950 p-3 text-sm text-slate-100">{createdKey}</pre>
                    </div>
                    <div className="rounded-xl border border-slate-700/50 bg-slate-950/40 p-4">
                      <p className="font-medium text-slate-100">Next: connect LangSmith</p>
                      <p className="mt-1 text-sm text-slate-400">
                        Your SwarmOS project is ready. Paste your LangSmith details in the terminal when you want to analyze a run.
                      </p>
                      <ConnectWalkthrough projectKey={createdKey} />
                    </div>
                  </div>
                )}
              </section>
            )}

            {loading && (
              <div className="py-12 text-center">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-b-2 border-blue-500" />
                <p className="mt-4 text-slate-400">Loading traces...</p>
              </div>
            )}

            {!loading && !error && traces.length === 0 && !(account && projects.length === 0 && !createdKey) && (
              <div className="mx-auto max-w-2xl rounded-lg border border-slate-700/40 bg-slate-800/40 p-6">
                <h2 className="text-xl font-semibold text-slate-100">Finish connecting LangSmith</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Analyses show up here after you run swarmos langsmith. The list refreshes itself while this page is open.
                </p>
                {account && projects.length > 0 && !createdKey && (
                  <p className="mt-4 text-sm text-slate-400">Need the terminal setup? Create a new CLI key for a project above, or follow <Link href="/start" className="text-blue-300 hover:text-blue-200">Instructions</Link>.</p>
                )}
              </div>
            )}

            {!loading && !error && traces.length > 0 && (
              <div>
                <h2 className="mb-4 text-xl font-semibold text-slate-200">Recent Test Runs ({traces.length})</h2>
                <AnalyzeMore />
                <p className="mb-3 flex items-center gap-1 text-xs text-slate-500"><RefreshCw className="h-3 w-3" /> This list checks for new analyses every 20 seconds.</p>
                <div className="space-y-3">
                  {traces.map((trace) => {
                    const summary = runListLine(trace);
                    return (
                      <Link key={trace.id} href={`/traces/${trace.id}`} className="group block rounded-lg border border-slate-700/30 bg-slate-800/30 p-4 transition-all hover:border-slate-600/50 hover:bg-slate-800/50">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="mb-2 flex items-center gap-3">
                              {getStatusIcon(trace.status)}
                              <h3 className="text-lg font-medium text-slate-200 transition-colors group-hover:text-white">{displayAgentName(trace)}</h3>
                              <span className={`rounded border px-2 py-1 text-xs font-medium ${getStatusColor(trace.status)}`}>{trace.status}</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-400">
                              <span>ID: {trace.id.slice(0, 8)}...</span><span>•</span>
                              <span>{new Date(trace.started_at).toLocaleString()}</span>
                              {trace.test_id && <><span>•</span><span>Test: {trace.test_id}</span></>}
                              {typeof trace.metadata?.checks_total === 'number' && <><span>•</span><span className={trace.metadata.passed ? 'text-green-400' : 'text-red-400'}>{trace.metadata.checks_passed}/{trace.metadata.checks_total} checks</span></>}
                              {summary && <><span>•</span><span className={summary.includes('error') || summary.includes('tighten') ? 'text-amber-200' : 'text-slate-300'}>{summary}</span></>}
                            </div>
                          </div>
                          <ArrowRight className="h-5 w-5 text-slate-500 transition-all group-hover:translate-x-1 group-hover:text-blue-400" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
