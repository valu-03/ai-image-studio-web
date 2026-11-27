"""API suite.

    python tests/test_api.py

Checks the prompt builder end to end and the one rule that makes it safe to
host: it never reaches an image or text provider and never holds a key.
"""
import os
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

os.environ["KIE_API_KEY"] = "SERVER-KEY-MUST-NOT-EXIST"
os.environ["OPENROUTER_API_KEY"] = "SERVER-KEY-MUST-NOT-EXIST"

# Any outbound HTTP call is a failure: a prompt builder has no reason to make one.
OUTBOUND = []


def _refuse(*args, **kwargs):
    OUTBOUND.append(args[0] if args else kwargs)
    raise RuntimeError("outbound call refused by the test")


urllib.request.urlopen = _refuse

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402

client = TestClient(app)
FAILS = []


def check(name, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + name + ("" if ok else "  " + str(detail)))
    if not ok:
        FAILS.append(name)


SHOT = {"subject": "a woman in her 30s", "action": "reading a paperback",
        "setting": "a busy cafe", "kind": "human"}

opts = client.get("/api/options").json()
check("options lists every look part",
      set(opts["look"]) >= {"style", "lighting", "camera", "composition", "color", "posing",
                            "capture"}, list(opts))
check("options names the eight realism switches and layers",
      len(opts["switches"]) == 8 and len(opts["layers"]) == 8)
check("no secret is left in the environment",
      "KIE_API_KEY" not in os.environ and "OPENROUTER_API_KEY" not in os.environ)

setup = opts["look"]["lighting"]["setups"][0]["key"]
built = client.post("/api/prompt", json=dict(SHOT, look={"lighting": {"setup": setup}})).json()
check("the prompt carries the three fields",
      "reading a paperback" in built["prompt"] and "busy cafe" in built["prompt"], built)
check("the lighting choice lands in the prompt", built["look"].get("lighting", "") in built["prompt"])
check("realism brings the prompt to 8/8", built["realism"]["score"] == 8, built["realism"])

plain = client.post("/api/prompt", json=dict(SHOT, realism=False)).json()
check("realism off adds nothing", plain["realism"] is None and len(plain["prompt"]) < len(built["prompt"]))

framed = client.post("/api/prompt", json=dict(SHOT, aspect="9:16")).json()
check("the aspect ratio is written into the prompt", "aspect ratio 9:16" in framed["prompt"].lower())
check("an unknown aspect is refused", client.post("/api/prompt", json=dict(SHOT, aspect="7:1")).status_code == 400)
check("an unknown look option is a 400",
      client.post("/api/prompt", json=dict(SHOT, look={"lighting": {"setup": "nope"}})).status_code == 400)
check("an empty subject is refused", client.post("/api/prompt", json={}).status_code == 422)
check("there is no generate endpoint", client.post("/api/images", json=SHOT).status_code in (404, 405))
check("the look phrases come back keyed by part", isinstance(built.get("look"), dict) and "lighting" in built["look"])
if (ROOT / "web" / "dist" / "index.html").exists():
    home = client.get("/")
    check("the builder is served at /", home.status_code == 200 and 'id="root"' in home.text)
    old = client.get("/studio/?subject=a%20cat", follow_redirects=False)
    check("old /studio/ links redirect home and keep the subject",
          old.status_code == 308 and old.headers.get("location") == "/?subject=a%20cat", old.headers)
    check("/studio without a slash redirects home",
          client.get("/studio", follow_redirects=False).status_code == 308)
else:
    print("SKIP site checks: run `npm --prefix web run build` first")

check("nothing called out to a provider", not OUTBOUND, OUTBOUND)

print("\n{} failed".format(len(FAILS)) if FAILS else "\nall passed")
sys.exit(1 if FAILS else 0)
