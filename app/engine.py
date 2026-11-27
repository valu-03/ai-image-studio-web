"""The engine, as a prompt builder only.

`tools/` is a copy of AI Image Studio's engine and stays byte-identical to it
(tools/sync_engine.py refreshes it). This site never generates images, so it
never needs an API key: this module makes sure the engine cannot reach one.

- Every secret variable is removed from the process environment at import,
  and `generate_image.read_env` returns nothing, so no code path can find a key.
- History is not written: a shared server must not keep a log of everyone's prompts.
"""
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))

for _name in ("KIE_API_KEY", "OPENROUTER_API_KEY", "HIGGSFIELD_API_KEY_ID",
              "HIGGSFIELD_API_KEY_SECRET"):
    os.environ.pop(_name, None)
os.environ["AIVS_ENV_FILE"] = str(ROOT / "temp" / "no-such.env")

import generate_image as gi  # noqa: E402
import local_api as la  # noqa: E402

gi.read_env = lambda: {}
la.record_history = lambda *args, **kwargs: None


def scrub(text):
    """An engine message with server paths taken out."""
    text = str(text or "")
    for path in (str(ROOT), str(ROOT).replace("\\", "/")):
        text = text.replace(path, "")
    return text
