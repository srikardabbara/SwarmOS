'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, getProjectKey, ProjectKeyError } from '@/lib/api';

export function LangSmithConnect() {
  const [url, setUrl] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [traceId, setTraceId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(Boolean(getProjectKey()));
  }, []);

  async function readTrace() {
    setPending(true);
    setError(null);
    setTraceId(null);
    try {
      const trace = await api.importLangSmith(apiKey.trim(), url.trim());
      setApiKey('');
      setTraceId(trace.id);
    } catch (err) {
      if (err instanceof ProjectKeyError) {
        setError('Create a project on Runs first, then paste the LangSmith key here.');
      } else {
        setError(err instanceof Error ? err.message : 'Could not read that trace');
      }
    } finally {
      setPending(false);
    }
  }

  if (!ready) {
    return (
      <p className="mt-3 text-sm text-slate-300">
        Create a project on <Link href="/runs" className="text-blue-300 hover:text-blue-200">Runs</Link> first.
        Then come back and paste the trace address here.
      </p>
    );
  }

  return (
    <div className="mt-3 space-y-3">
      <label htmlFor="langsmith-url" className="block text-xs text-slate-300">
        Trace address
      </label>
      <input
        id="langsmith-url"
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        placeholder="https://smith.langchain.com/..."
        className="w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100"
      />
      <label htmlFor="langsmith-key" className="block text-xs text-slate-300">
        LangSmith API key
      </label>
      <input
        id="langsmith-key"
        type="password"
        value={apiKey}
        onChange={(event) => setApiKey(event.target.value)}
        placeholder="Paste the key LangSmith just showed you"
        className="w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100"
      />
      <button
        type="button"
        onClick={readTrace}
        disabled={pending || !url.trim() || !apiKey.trim()}
        className="px-4 py-2 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/30 rounded-lg text-amber-100 disabled:opacity-50"
      >
        {pending ? 'Reading the trace…' : 'Read this trace'}
      </button>
      {error && <p className="text-sm text-red-300">{error}</p>}
      {traceId && (
        <p className="text-sm text-slate-200">
          The run is ready.{' '}
          <Link href={`/traces/${traceId}`} className="text-blue-300 hover:text-blue-200">
            Open it
          </Link>
          . The LangSmith key was not saved.
        </p>
      )}
    </div>
  );
}
