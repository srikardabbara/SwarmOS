import Link from 'next/link';
import { connectionExports } from '@/lib/site';

export function ConnectWalkthrough({
  projectKey,
  includeKey = false,
}: {
  projectKey?: string | null;
  includeKey?: boolean;
}) {
  const langsmithStep = includeKey ? 2 : 1;
  const terminalStep = includeKey ? 3 : 2;
  const runStep = includeKey ? 4 : 3;

  return (
    <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-300">
      {includeKey && (
        <div>
          <p className="font-medium text-slate-100">1. Your SwarmOS project key</p>
          <p className="mt-1 text-slate-400">
            This is <span className="text-slate-200">SWARMOS_API_KEY</span>. It is already filled in below.
          </p>
          {projectKey && (
            <pre className="mt-2 overflow-x-auto rounded-lg border border-slate-700/40 bg-slate-950/70 p-4 text-slate-200">
              {projectKey}
            </pre>
          )}
        </div>
      )}
      <div>
        <p className="font-medium text-slate-100">
          {langsmithStep}. Copy the LangSmith API key and project name
        </p>
        <p className="mt-1 text-slate-400">
          In LangSmith, open Settings, then API Keys. Choose Personal Access Token so SwarmOS can read your workspace traces when you run the command. Service Key is for an unattended job. Tracing Only writes new traces. Copy the key, then copy the agent name, the ID beside it, or the Tracing page address.
        </p>
      </div>
      <div>
        <p className="font-medium text-slate-100">{terminalStep}. Paste into Terminal</p>
        <p className="mt-1 text-slate-400">
          Run this in any folder. Put your LangSmith key on the blank line, and put the agent name, or the ID beside it, in quotes.
        </p>
        <pre className="mt-2 overflow-x-auto rounded-lg border border-slate-700/40 bg-slate-950/70 p-4 text-slate-200">{connectionExports(projectKey)}</pre>
      </div>
      <div>
        <p className="font-medium text-slate-100">{runStep}. Run an analysis whenever you want one</p>
        <pre className="mt-2 overflow-x-auto rounded-lg border border-slate-700/40 bg-slate-950/70 p-4 text-slate-200">swarmos langsmith</pre>
        <p className="mt-2 text-slate-400">
          This reads the newest finished row on that Tracing page and posts it here. Add{' '}
          <span className="font-mono text-slate-200">--last 10</span> to analyze the 10 newest runs, or{' '}
          <span className="font-mono text-slate-200">--watch</span> to keep the terminal open and analyze each new run as it finishes.
        </p>
      </div>
      <p>
        The same steps, with each LangSmith click, are on{' '}
        <Link href="/start" className="text-blue-300 hover:text-blue-200">Instructions</Link>.
      </p>
    </div>
  );
}
