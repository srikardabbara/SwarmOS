# Host SwarmOS for free

This puts SwarmOS on the public internet with free tiers:

## 0. Commit and push this repo first

Render and Vercel deploy from GitHub. Before you start, commit the hosting files on your machine and push them to `https://github.com/srikardabbara/SwarmOS` (include at least `DEPLOY.md`, `render.yaml`, `frontend/vercel.json`, `frontend/lib/site.ts`, and the CLI `SWARMOS_DASHBOARD_URL` change).

After deploy, you can sanity-check the API with:

```bash
python scripts/verify_live.py https://<api>.onrender.com https://<site>.vercel.app
```


| Piece | Host | Live URL |
|---|---|---|
| Website | [Vercel](https://vercel.com) project `swarmos` | `https://www.spareround.com` (also `https://spareround.com`, `https://swarmos-phi.vercel.app`) |
| API | [Render](https://render.com) service `swarmos-api` | `https://swarmos-api-j78h.onrender.com` |
| Database | [Neon](https://neon.tech) via Vercel Marketplace `swarmos-db` | private Postgres URL |

### Preview / development (never touches live data)

| Piece | Host | URL |
|---|---|---|
| Website | Vercel **Preview** deploys (each PR) | `https://swarmos-….vercel.app` |
| API | Render `swarmos-api-dev` | `https://swarmos-api-dev.onrender.com` |
| Database | Neon `swarmos-db-dev` | private Postgres URL |

Vercel **Preview** and **Development** set `NEXT_PUBLIC_API_URL` to the dev API. Production keeps the live API. The dev API sets `SWARMOS_ALLOW_VERCEL_PREVIEWS=true` so unique PR origins can call it.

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

## Preview workflow (PRs)

Use this so feature work never writes to production users or runs.

1. Create a branch and open a PR against `main`.
2. Vercel builds a Preview URL automatically. That build uses `NEXT_PUBLIC_API_URL=https://swarmos-api-dev.onrender.com`.
3. Sign up / create projects / post traces on the Preview site — data lands in **Neon `swarmos-db-dev`**, not production.
4. Merge to `main` only when the Preview looks good. Production (`www.spareround.com` + `swarmos-api`) stays untouched until then.

CLI against the preview API:

```bash
export SWARMOS_API_URL=https://swarmos-api-dev.onrender.com
export SWARMOS_DASHBOARD_URL=https://<your-preview>.vercel.app
export SWARMOS_API_KEY=swarmos_...
```

Cold-start tip: free Render services sleep. Hit `https://swarmos-api-dev.onrender.com/health` once before testing a Preview.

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

## Custom domain: spareround.com (full cutover)

Canonical site: **`https://www.spareround.com`**. Apex `https://spareround.com` also serves the same SwarmOS deployment. The API stays on Render (`https://swarmos-api-j78h.onrender.com`).

This domain was previously attached to the TeeTime/SpareRound Vercel project. Moving it to SwarmOS takes TeeTime offline on this hostname.

### A. Deploy SwarmOS on a temporary URL first

Complete sections 1–4 above so the SwarmOS Vercel project works on `*.vercel.app` before you move DNS.

### B. Move the domain off TeeTime onto SwarmOS

1. In Vercel, open the old **`spareround`** (TeeTime) project → **Domains**.
2. Remove `spareround.com` and `www.spareround.com`.
3. Open the **SwarmOS** Vercel project → **Domains** → add both:
   - `www.spareround.com` (set as primary)
   - `spareround.com`
4. DNS is managed in **Wix → Domains → spareround.com → Manage DNS Records**. Keep the Resend email records (`resend._domainkey`, `send`, `resend`, `_dmarc`). Only change A/`www` CNAME if Vercel shows new target values.
5. Wait until both domains show **Valid** in Vercel.

### C. Production env after the domain is Valid

**Vercel (SwarmOS)**

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_API_URL` | `https://<api>.onrender.com` |
| `NEXT_PUBLIC_SITE_URL` | `https://www.spareround.com` |

**Render (API)**

| Variable | Value |
|---|---|
| `SWARMOS_DASHBOARD_ORIGIN` | `https://www.spareround.com,https://spareround.com` |

Redeploy both services after changing env vars.

**CLI**

```bash
export SWARMOS_API_URL=https://<api>.onrender.com
export SWARMOS_DASHBOARD_URL=https://www.spareround.com
export SWARMOS_API_KEY=swarmos_...
```

### D. Verify

```bash
python scripts/verify_live.py https://<api>.onrender.com https://www.spareround.com
```

Then open `https://www.spareround.com`, create an account, create a project, run `swarmos langsmith`, and confirm a run appears.
