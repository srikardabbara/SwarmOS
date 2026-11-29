# Host SwarmOS for free

This puts SwarmOS on the public internet with free tiers:

## 0. Commit and push this repo first

Render and Vercel deploy from GitHub. Before you start, commit the hosting files on your machine and push them to `https://github.com/srikardabbara/SwarmOS` (include at least `DEPLOY.md`, `render.yaml`, `frontend/vercel.json`, `frontend/lib/site.ts`, and the CLI `SWARMOS_DASHBOARD_URL` change).

After deploy, you can sanity-check the API with:

```bash
python scripts/verify_live.py https://<api>.onrender.com https://<site>.vercel.app
```


| Piece | Host | Example URL |
|---|---|---|
| Website | [Vercel](https://vercel.com) | `https://swarmos.vercel.app` |
| API | [Render](https://render.com) | `https://swarmos-api.onrender.com` |
| Database | [Neon](https://neon.tech) | private Postgres URL |

A `*.vercel.app` address is a normal public HTTPS site. Anyone with the link can open it.

**Free-tier tradeoffs:** the Render API sleeps after about 15 minutes idle (first request can take 30–60 seconds). Neon can also pause. That is fine before you have traffic.

## 1. Neon Postgres

1. Sign up at [neon.tech](https://neon.tech) and create a project (name it `swarmos`).
2. Open **Connection details** and copy the connection string.
3. Prefer the URI that includes `sslmode=require`.
4. Keep it private. You will paste it into Render as `DATABASE_URL`.

## 2. Render API

1. Push this repo to GitHub (if it is not already there).
2. In Render, choose **New → Blueprint** and select the SwarmOS repo.
3. Render reads [`render.yaml`](render.yaml) and creates `swarmos-api` on the free plan.
4. Set these environment variables on the service:

| Variable | Value |
|---|---|
| `DATABASE_URL` | Neon connection string |
| `SWARMOS_DASHBOARD_ORIGIN` | Your Vercel URL, for example `https://swarmos.vercel.app` (you can update this after step 3 if the Vercel name is not final yet) |

Optional later:

| Variable | Value |
|---|---|
| `SWARMOS_LLM_API_KEY` | OpenAI-compatible key for model review |
| `SWARMOS_LLM_MODEL` | `gpt-4o-mini` (default) |

5. Deploy. When it is up, open `https://<your-service>.onrender.com/health`. You should see `{"status":"healthy",...}`.

**Manual service (if you skip Blueprint):**

- Runtime: Python 3.12
- Build: `pip install -e ".[backend]"`
- Start: `PYTHONPATH=. uvicorn backend.api.main:app --host 0.0.0.0 --port $PORT`
- Health check path: `/health`

## 3. Vercel website

1. Sign up at [vercel.com](https://vercel.com) and import the SwarmOS GitHub repo.
2. Set **Root Directory** to `frontend`.
3. Framework preset: Next.js (auto-detected via [`frontend/vercel.json`](frontend/vercel.json)).
4. Add environment variable:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_API_URL` | `https://<your-service>.onrender.com` (no trailing slash) |

5. Deploy. Open the `*.vercel.app` URL.
6. Go back to Render and set `SWARMOS_DASHBOARD_ORIGIN` to that exact Vercel origin (scheme + host, no path). Redeploy the API if needed so CORS allows the browser.

## 4. First live check

1. Open the Vercel site → **Create account**.
2. Open **Runs** → create a project → copy the `swarmos_...` key.
3. On your laptop, against the live API:

```bash
export LANGSMITH_API_KEY=...
export LANGSMITH_PROJECT="your agent name"
export SWARMOS_API_URL=https://<your-service>.onrender.com
export SWARMOS_DASHBOARD_URL=https://<your-site>.vercel.app
export SWARMOS_API_KEY=swarmos_...
swarmos langsmith
```

4. Open the printed link (or **Runs** on the live site) and confirm the analysis appears.

Cold start tip: if the API has been idle, wait for the first `/health` request to finish before running `swarmos langsmith`.

## Local development (unchanged)

Keep using SQLite and localhost as in the [README](README.md). Do not set `DATABASE_URL` locally unless you intentionally want Postgres.

```bash
# API
cd backend
PYTHONPATH=.. ../.venv/bin/python -m uvicorn api.main:app --reload --port 8000

# Site
cd frontend
npm run dev
```

## Custom domain later

Attach a domain in the Vercel project settings, then:

1. Update `SWARMOS_DASHBOARD_ORIGIN` on Render to `https://yourdomain.com`
2. Update CLI exports to use that host for `SWARMOS_DASHBOARD_URL`
3. Redeploy the API
