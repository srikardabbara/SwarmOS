/** Public site and API URLs for Instructions / CLI copy. */

export function apiUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/$/, '');
}

export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, '');
  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, '')}`;
  return 'http://localhost:3000';
}

/** Terminal exports users paste after creating a project key. */
export function connectionExports(projectKey?: string | null): string {
  const keyLine = projectKey ? `export SWARMOS_API_KEY=${projectKey}` : 'export SWARMOS_API_KEY=';
  return `pip install swarmos
export LANGSMITH_API_KEY=
export LANGSMITH_PROJECT="your agent name"
export SWARMOS_API_URL=${apiUrl()}
export SWARMOS_DASHBOARD_URL=${siteUrl()}
${keyLine}`;
}
