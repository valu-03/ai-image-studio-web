# AI Image Studio Web

A free web prompt builder based on AI Image Studio. A visitor describes a scene, picks the
light, lens and film, and gets a finished prompt that reads like a real photograph's
description, which they paste into any image generator (Midjourney, Nano Banana, ChatGPT,
Flux). It generates no images and uses no API keys.

The prompt engine is not reimplemented here. `tools/` is a copy of the desktop app's
engine (`../AI Image Studio/tools`), and the web app calls the same functions the
desktop app and its MCP server do.

Read this file at the start of every session. It is the map.

## The WAT framework

Everything in this project belongs to one of three parts.

### W = Workflows
Step-by-step procedures that orchestrate the work. They live in `/workflows/`, one
Markdown file per job, indexed in `workflows/README.md`. A workflow names its inputs and
outputs, numbers its steps, and names the tool or command each step runs. Workflows are
the source of truth for how a job is done, so the same job comes out the same way twice.

### A = Agent
Claude Code: the agent that reads, plans and executes. In this project the agent:

1. Reads this file.
2. Matches the request to a workflow in `workflows/README.md`.
3. Reads that workflow in full and follows it step by step.
4. Calls tools from `/tools/` and the commands the workflow names, instead of rewriting
   their logic inline.
5. Writes scratch results to `/temp/outputs/` and reports the path.

If no workflow matches, say so and offer to write one. A procedure that only exists in a
chat is gone when the session ends.

### T = Tools
Scripts and integrations the agent uses to get things done. They live in `/tools/`. Each
does one job, runs from the command line, and is deterministic. In this project `tools/`
holds two kinds of file:

- **The engine copy**: every `build_*.py`, `*_bank.json`, `realism_lint.py`,
  and `local_api.py` (Look options, prompt assembly, realism fill). The provider clients
  (`generate_image.py`, `ask_llm.py`) are present only because the engine imports them;
  this site never calls them.
  Never edit these by hand; `tools/sync_engine.py` refreshes them from the desktop app.
- **This project's own tools**: `sync_engine.py`.

### The website is a front end over T, not a fourth letter
`app/` (FastAPI) and `web/` (React + Vite + TypeScript) let a person use the tools from a
browser. New image logic goes in the desktop project's engine and arrives here by sync.
The web layer only adapts the engine for a public, keyless site.

## Folder map

```
AI Image Studio Web\
  CLAUDE.md            this file
  .env                 server settings (none needed today). NEVER commit. No API keys, ever.
  .env.example         committed template of every setting
  requirements.txt     fastapi, uvicorn, httpx
  vercel.json          Vercel: builds web/ to static files, sends /api/* to api/index.py
  .vercelignore        keeps .env, temp/ and tests/ out of the upload
  api\index.py         Vercel's Python function: loads app/main.py
  workflows\           W: step-by-step procedures (index: workflows/README.md)
  tools\               T: the engine copy + sync_engine.py
  app\
    engine.py          strips every key from the environment, turns off shared history
    main.py            the API (/api/options, /api/prompt) + the static site
  PRODUCT.md           who the site is for and what it must keep true (impeccable)
  web\
    index.html         the one page at / (React entry). /studio/ redirects here.
    src\               App.tsx (builder, prompt card, realism check, How it works, saved
                       prompts), api.ts, history.ts, styles.css + tokens.css + base.css
    public\            the icon: favicon.svg (source drawing, a fanned gel swatchbook) and the
                       PNG/ICO sizes and site.webmanifest made from it
  tests\
    test_api.py        API suite; fails if anything calls out to a provider
  temp\
    outputs\           scratch. Disposable.
    resources\         inputs you have invested in. NOT disposable.
```

## How a request flows

1. The browser sends the Scene fields, Look choices and Finish settings to `POST /api/prompt`
   while the visitor types (debounced). `app/main.py` turns the fields into a scene sentence
   and runs `local_api.parse_prompt_request()`: the Look phrases, the realism switches and the
   fill to 8/8. An aspect ratio, when chosen, is written into the prompt.
2. The card shows the prompt and the realism check. **Copy prompt** copies it and saves it,
   with the form that made it, under "Your saved prompts" in `localStorage`. Clicking one restores
   the form.

## Rules

- **No API keys, ever.** This site builds prompts; it never generates. `app/engine.py`
  removes every secret variable from the environment and makes `generate_image.read_env`
  return nothing, and `tests/test_api.py` fails if any request reaches the network. Adding
  generation back is a product decision for the owner, not a refactor.
- **Nothing a visitor types is stored on the server.** `local_api.record_history` is a
  no-op. Saved prompts live only in the visitor's browser.
- **Never edit engine files in `tools/`.** Adapt them in `app/engine.py`, or fix them in the
  desktop project and run `workflows/sync-engine.md`.
- **Cinematic by default.** The "Phone-snapshot feel" switch is off in `EMPTY_SHOT`
  (`web/src/api.ts`); a visitor opts into the casual phone look. The owner chose this.
- **The prompt is the product.** A change that makes it longer, contradictory or
  lower-scoring is a regression even if the page looks better. Check the preview.
- Never write outside `temp/` at runtime. Never delete anything in `temp/resources/`
  without being asked.

## Design

One page, theme **Gel Swatchbook** (chosen by the owner on 2026-11-26). The direction contract
is in `.impeccable/surfaces/web-index-html.md`; DESIGN.md records the system. Keep it:

- **Tokens only.** Every colour, font, size and duration comes from `web/src/tokens.css`.
  No literal colour or `font-family` in `styles.css`. Spacing is the 4px scale.
- **Cool white ground, ink text, eight gels.** Each gel colour means one realism layer
  (photo words, camera, lens, light, texture, colour, framing, grain) and nothing else: a picked
  chip, a look phrase underlined in the prompt, and the layer's strip in the check. Auto is never
  gel-filled. The one action, Copy prompt, is the ink pill.
- **Type:** Schibsted Grotesk only; heavy 800 for headings, 400 to 700 for the rest. No all-caps
  labels, no eyebrows.
- **The signature is the realism check:** eight gel strips that overlap when covered, with the
  score set large in tabular figures.
- **Motion is state only:** colour and opacity transitions, the stale prompt dimming while it
  updates. Everything respects `prefers-reduced-motion`.
- **Copy is plain.** Explain like to a friend who has never written a prompt, with a concrete
  example, then run the humanizer over it. Name buttons by what they do.
- After a UI change run the detector (`workflows/test.md`) until it prints `[]`.

## Conventions

- Output naming in `temp/outputs/`: `<workflow>-<slug>-<YYYYMMDD-HHMM>.<ext>`.
- Every tool answers `python tools/<name>.py --help`.
- New capability = a new workflow file plus a row in `workflows/README.md`.
- Paths in workflows are relative to this project root.
- Run `workflows/test.md` before calling anything done.
