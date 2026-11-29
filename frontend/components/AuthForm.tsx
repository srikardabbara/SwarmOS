'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { SiteHeader } from '@/components/SiteHeader';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react';

export function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const router = useRouter();
  const signup = mode === 'signup';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    try {
      setPending(true);
      setError(null);
      if (signup) await api.signup(name.trim(), email.trim(), password);
      else await api.login(email.trim(), password);
      router.push('/runs');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <SiteHeader />
      <main className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_440px] lg:py-20">
        <section className="flex flex-col justify-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-purple-300">
            {signup ? 'Create your workspace' : 'Welcome back'}
          </p>
          <h1 className="mt-4 max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl">
            {signup ? 'Your agent runs, saved under your account.' : 'Pick up right where your agents left off.'}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-400">
            SwarmOS reads LangGraph handoffs from LangSmith, shows what was passed, catches facts that changed, and turns every issue into a concrete next step.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-slate-300">
            {['Runs stay scoped to your account', 'CLI project keys remain separate for each project', 'Your LangSmith key is never stored by SwarmOS'].map((item) => (
              <li key={item} className="flex gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-emerald-400" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl shadow-black/30 sm:p-8">
          <h2 className="text-2xl font-semibold">{signup ? 'Create account' : 'Log in'}</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            {signup ? 'Create an account, then add your first LangGraph project.' : 'Use the account that owns your SwarmOS projects.'}
          </p>
          <form onSubmit={submit} className="mt-7 space-y-4">
            {signup && (
              <label className="block">
                <span className="text-sm font-medium text-slate-300">Name</span>
                <span className="mt-2 flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 focus-within:border-purple-400">
                  <UserRound className="h-4 w-4 text-slate-500" />
                  <input value={name} onChange={(event) => setName(event.target.value)} required autoComplete="name" placeholder="Your name" className="w-full bg-transparent text-sm outline-none placeholder:text-slate-600" />
                </span>
              </label>
            )}
            <label className="block">
              <span className="text-sm font-medium text-slate-300">Email</span>
              <span className="mt-2 flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 focus-within:border-purple-400">
                <Mail className="h-4 w-4 text-slate-500" />
                <input value={email} onChange={(event) => setEmail(event.target.value)} required type="email" autoComplete="email" placeholder="you@company.com" className="w-full bg-transparent text-sm outline-none placeholder:text-slate-600" />
              </span>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-300">Password</span>
              <span className="mt-2 flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 focus-within:border-purple-400">
                <LockKeyhole className="h-4 w-4 text-slate-500" />
                <input value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} type={showPassword ? 'text' : 'password'} autoComplete={signup ? 'new-password' : 'current-password'} placeholder="At least 8 characters" className="w-full bg-transparent text-sm outline-none placeholder:text-slate-600" />
                <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="text-slate-500 hover:text-slate-300">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
            </label>
            {error && <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</p>}
            <button disabled={pending} className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-purple-400 disabled:opacity-50">
              {pending ? 'Please wait…' : signup ? 'Create account' : 'Log in'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-400">
            {signup ? 'Already have an account?' : 'New to SwarmOS?'}{' '}
            <Link href={signup ? '/login' : '/signup'} className="font-medium text-purple-300 hover:text-purple-200">
              {signup ? 'Log in' : 'Create an account'}
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
