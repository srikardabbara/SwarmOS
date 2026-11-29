'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { api, hasAccountSession } from '@/lib/api';

const links = [
  { href: '/', label: 'Home' },
  { href: '/runs', label: 'Runs' },
  { href: '/flow', label: 'How it works' },
  { href: '/start', label: 'Instructions' },
];

function isCurrent(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  if (href === '/runs') return pathname === '/runs' || pathname.startsWith('/traces');
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader({ actions }: { actions?: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    setSignedIn(hasAccountSession());
  }, [pathname]);

  async function logout() {
    await api.logout();
    setSignedIn(false);
    router.push('/');
    router.refresh();
  }

  return (
    <div className="border-b border-slate-700/50 bg-slate-900/50 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-3xl font-bold text-transparent"
            >
              SwarmOS
            </Link>
            <p className="mt-1 text-slate-400">The handoff layer on LangGraph and LangSmith</p>
          </div>
          <nav className="flex flex-wrap items-center justify-end gap-3">
            {links.map((link) => {
              const current = isCurrent(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={current ? 'page' : undefined}
                  className={
                    current
                      ? 'rounded-lg border border-purple-400/40 bg-purple-500/20 px-4 py-2 text-purple-100'
                      : 'rounded-lg border border-slate-700/50 bg-slate-800/80 px-4 py-2 text-slate-200 transition-colors hover:bg-slate-700/80'
                  }
                >
                  {link.label}
                </Link>
              );
            })}
            {signedIn ? (
              <button
                type="button"
                onClick={logout}
                className="rounded-lg border border-slate-700/50 bg-slate-800/80 px-4 py-2 text-slate-200 transition-colors hover:bg-slate-700/80"
              >
                Log out
              </button>
            ) : (
              <>
                <Link href="/login" className="rounded-lg border border-slate-700/50 bg-slate-800/80 px-4 py-2 text-slate-200 transition-colors hover:bg-slate-700/80">
                  Log in
                </Link>
                <Link href="/signup" className="rounded-lg bg-purple-500 px-4 py-2 font-medium text-white transition-colors hover:bg-purple-400">
                  Create account
                </Link>
              </>
            )}
            {actions}
          </nav>
        </div>
      </div>
    </div>
  );
}
