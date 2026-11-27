"""AI Image Studio Web - a free prompt builder, and the static site.

Run locally:   uvicorn app.main:app --reload --port 8800
Production:    see workflows/deploy.md

Two read-only endpoints. Nothing here calls an image or text provider, so
there are no API keys anywhere: a visitor builds the prompt and pastes it into
whichever image generator they use.
"""
from typing import Dict

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from app import engine
from app.engine import la, scrub

DIST = engine.ROOT / "web" / "dist"
MAX_BODY = 64 * 1024
ASPECTS = ("1:1", "4:5", "3:4", "2:3", "3:2", "4:3", "16:9", "9:16", "21:9")


class Shot(BaseModel):
    subject: str = Field(..., max_length=600)
    action: str = Field("", max_length=600)
    setting: str = Field("", max_length=600)
    details: str = Field("", max_length=1200)
    look: Dict[str, dict] = {}
    realism: bool = True
    kind: str = ""
    switches: Dict[str, bool] = {}
    aspect: str = ""


def scene_text(shot):
    """The visitor's fields as one scene sentence."""
    text = shot.subject.strip().rstrip(".")
    if shot.action.strip():
        text += ", " + shot.action.strip().rstrip(".")
    if shot.setting.strip():
        setting = shot.setting.strip().rstrip(".")
        first = setting.lower().split(" ")[0]
        text += (" " if first in ("in", "at", "on", "inside", "outside", "under", "by", "near")
                 else " in ") + setting
    text += "."
    if shot.details.strip():
        details = shot.details.strip()
        text += " " + (details if details.endswith(".") else details + ".")
    return text


def engine_body(shot):
    body = {"prompt": scene_text(shot), "look": shot.look or None}
    if shot.realism:
        realism = {"subject": shot.subject, "action": shot.action, "setting": shot.setting}
        if shot.kind:
            realism["kind"] = shot.kind
        realism.update({key: bool(value) for key, value in shot.switches.items()
                        if key in la.REALISM_SWITCHES})
        body["realism"] = realism
    return body


app = FastAPI(title="AI Image Studio Web", docs_url=None, redoc_url=None)


@app.middleware("http")
async def limit_body(request: Request, call_next):
    length = request.headers.get("content-length")
    if length and length.isdigit() and int(length) > MAX_BODY:
        return JSONResponse({"detail": "That request is too large."}, status_code=413)
    response = await call_next(request)
    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


@app.get("/api/health")
def health():
    return {"ok": True, "app": "AI Image Studio Web"}


@app.get("/api/options")
def options():
    return {
        "look": la.look_options(),
        "switches": list(la.REALISM_SWITCHES),
        "layers": list(la.rl.LAYER_ORDER),
        "kinds": list(la.SUBJECT_KINDS),
        "aspects": list(ASPECTS),
    }


@app.post("/api/prompt")
def build_prompt(shot: Shot):
    if shot.aspect and shot.aspect not in ASPECTS:
        raise HTTPException(status_code=400, detail="Pick an aspect ratio from the list.")
    try:
        _base, text, phrases, warnings, report = la.parse_prompt_request(
            engine_body(shot), lambda: {})
    except (ValueError, la.LookError) as exc:
        raise HTTPException(status_code=400, detail=scrub(exc))
    if shot.aspect:
        text = la.insert_before_tail(text, ["aspect ratio " + shot.aspect])
    text = text[:1].upper() + text[1:]
    return {"prompt": text, "scene": scene_text(shot), "look": phrases, "warnings": warnings,
            "realism": report}


@app.get("/studio", include_in_schema=False)
@app.get("/studio/", include_in_schema=False)
def old_studio_link(request: Request):
    """The builder used to live at /studio/. It is the home page now."""
    query = request.url.query
    return RedirectResponse("/" + ("?" + query if query else ""), status_code=308)


if DIST.is_dir():
    app.mount("/", StaticFiles(directory=str(DIST), html=True), name="site")
