# Deploy to Vercel

**Input:** this project and a free Vercel account. **Output:** a public HTTPS URL.

Vercel builds the pages (`web/dist`) and serves them as static files. Every `/api/*`
request goes to one Python function, `api/index.py`, which loads the FastAPI app in
`app/main.py`. All of this is set in `vercel.json`, so the Vercel dashboard needs no
settings and no environment variables: the site has no keys, no database and writes nothing.

1. Run [test.md](test.md). Do not deploy a red run.
2. Pick one way in:
   - **GitHub (recommended, redeploys on every push).** Put this folder in a GitHub
     repository (`.gitignore` keeps `.env`, `temp/` and build output out). On vercel.com
     choose Add New, then Project, import the repository and press Deploy. Leave
     Framework Preset on Other and the build settings untouched; `vercel.json` sets them.
   - **From this PC.** Run `vercel login` once, then `vercel` in the project root for a preview
     URL, and `vercel --prod` for the live one. `.vercelignore` keeps `.env`, `temp/` and
     `tests/` from being uploaded.
3. Open the URL. Check `/` (the builder), that `/studio/` redirects to `/`, and `/api/health`.
4. Build one prompt and copy it to confirm the whole path works.

If `/api/*` returns 404 or 500, open the deployment's Functions log on Vercel: the usual
cause is a file under `tools/` missing from the bundle (`includeFiles` in `vercel.json`).
