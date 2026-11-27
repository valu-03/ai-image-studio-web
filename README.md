<div align="center">

<img src="web/public/favicon.svg" alt="AI Image Studio logo" width="96" />

# AI Image Studio Web

**Prompts that read like photographs.**

[![Python](https://img.shields.io/badge/Python-FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React_18-Vite-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)](#deploy-to-vercel)

[Features](#features) • [How it works](#how-it-works) • [Getting started](#getting-started) • [Deploy](#deploy-to-vercel) • [Project structure](#project-structure)

<img src="docs/screenshot.png" alt="The prompt builder: look choices on the left, the finished prompt and its 8 of 8 realism check on the right" width="900" />

</div>

A free prompt builder for realistic AI images. Describe a scene, choose the light, lens and film, and copy a finished prompt into any image generator: Midjourney, Nano Banana, ChatGPT, Flux or your own.

No account, no API key, nothing to pay. It runs the same prompt engine as the [AI Image Studio desktop app](https://github.com/valu-03/ai-image-studio).

## Features

- **Three short fields to start.** Type who is in the frame, what they are doing and where. That is enough for a full prompt.
- **Direct it like a cinematographer.** Pick lighting (Rembrandt, split, butterfly…), shot size, colour grade, style and film. Anything left on *Auto* is chosen to suit the scene.
- **A visible realism check.** Every prompt is scored against the eight things a real photograph has: photo words, camera, lens, light, texture, colour, framing and grain. The builder fills in whatever your words left out, so the score reaches 8 of 8.
- **See what came from where.** Your own words are **bold**, each look you picked is underlined in its layer's colour, and the rest is what the builder added.
- **Saved prompts, kept by you.** Copied prompts are saved in your browser. Click one to restore the form that made it.
- **Phone friendly.** On small screens the copy bar stays under your thumb. `Ctrl+Enter` copies from anywhere on desktop.

> [!NOTE]
> This site builds prompts only. It never generates images and never calls an image or text provider, so it needs no keys and costs nothing to run.

## How it works

```mermaid
flowchart LR
    A[Browser<br/>React + Vite] -- "POST /api/prompt<br/>(debounced while typing)" --> B[FastAPI<br/>app/main.py]
    B --> C[Prompt engine<br/>tools/local_api.py]
    C -- "prompt + realism score" --> B
    B --> A
    A -- "Copy prompt" --> D[(localStorage<br/>Your saved prompts)]
```

1. As you type, the browser sends the scene fields, look choices and finish settings to `POST /api/prompt`.
2. `app/main.py` turns the fields into a scene sentence and runs the engine: it adds the look phrases, applies the realism switches and fills the missing layers.
3. The page shows the prompt and the eight-layer check. **Copy prompt** puts it on your clipboard and saves it in your browser.

The engine in [tools/](tools/) is a copy of the desktop app's engine, not a rewrite. [app/engine.py](app/engine.py) adapts it for a public, keyless site: it strips every API key from the environment at startup and turns off server-side history.

## Getting started

### Prerequisites

- [Python](https://www.python.org/downloads/) 3.10+
- [Node.js](https://nodejs.org/) 20+

### Run the built site

```bash
pip install -r requirements.txt
npm --prefix web ci
npm --prefix web run build
uvicorn app.main:app --port 8800
```

Open http://localhost:8800.

### Develop with live reload

Run the API and the site in two terminals:

```bash
# Terminal 1: API
uvicorn app.main:app --reload --port 8800

# Terminal 2: site (proxies /api to port 8800)
npm --prefix web run dev
```

Open http://localhost:5180.

> [!TIP]
> No `.env` is needed. `.env.example` documents the settings, and any API key placed there is ignored on purpose.

### Test

```bash
python tests/test_api.py      # end to end, and fails if any request leaves the server
npm --prefix web run build    # typecheck + production build
```

The full checklist, including the manual walkthrough, is in [workflows/test.md](workflows/test.md).

## Deploy to Vercel

The project is set up for Vercel out of the box: the pages are built to static files in `web/dist`, and every `/api/*` request goes to one Python function, [api/index.py](api/index.py). Everything is configured in [vercel.json](vercel.json), so there are no dashboard settings and no environment variables.

1. On [vercel.com](https://vercel.com), choose **Add New → Project** and import this repository.
2. Leave *Framework Preset* on **Other** and press **Deploy**.
3. Open the URL and check `/`, `/api/health`, and that `/studio/` redirects to `/`.

Every push to `main` redeploys. To deploy from your machine instead, run `vercel` (preview) or `vercel --prod`. See [workflows/deploy.md](workflows/deploy.md) for troubleshooting.

## Project structure

```
api/index.py      Vercel entry point, loads the FastAPI app
app/
  engine.py       strips keys from the environment, disables shared history
  main.py         the API (/api/options, /api/prompt) and the static site
tools/            the prompt engine (synced from the desktop app) + sync_engine.py
web/              React + Vite + TypeScript front end
  src/            App.tsx, api.ts, history.ts, design tokens and styles
  public/         icons and web manifest
tests/            API test suite
workflows/        step-by-step procedures: run, test, deploy, sync the engine
DESIGN.md         the design system (theme "Gel Swatchbook")
PRODUCT.md        who the site is for and what it must keep true
```

> [!IMPORTANT]
> Don't edit the engine files in `tools/` by hand. Fix them in the desktop project, then refresh them here with `python tools/sync_engine.py` (see [workflows/sync-engine.md](workflows/sync-engine.md)).

## Privacy

Nothing you type is stored on the server. Prompts you copy are kept only in your own browser under *Your saved prompts*, and you can clear them at any time.

## Related

- [AI Image Studio](https://github.com/valu-03/ai-image-studio): the desktop app this site's prompt engine comes from, with image generation, refinement and an MCP server.
