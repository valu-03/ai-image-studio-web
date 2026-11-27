"""Vercel entry point: the FastAPI app as one Python function.

Vercel serves the built pages (web/dist) as static files and sends every
/api/* request here (see vercel.json). Locally, run `uvicorn app.main:app` instead.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.main import app  # noqa: E402,F401
