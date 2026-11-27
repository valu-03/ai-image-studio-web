"""Refresh this project's engine copy from the AI Image Studio desktop app.

tools/ holds a copy of the desktop app's engine (the Look builders, the banks,
realism_lint, generate_image, local_api, ...). The web app never edits those
files; app/engine.py adapts them at runtime instead, so a sync is a plain copy.

Usage:
    python tools/sync_engine.py                 show what would change
    python tools/sync_engine.py --apply         copy the changed files
    python tools/sync_engine.py --source PATH   use another checkout

Default source: ../AI Image Studio/tools (the folder beside this project).
Exit codes: 0 in sync (or applied), 1 out of sync (dry run), 2 source missing.
"""
import argparse
import filecmp
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
DEFAULT_SOURCE = HERE.parent.parent / "AI Image Studio" / "tools"
# Files that belong to this project, never overwritten or reported.
OWN = {"sync_engine.py"}
# Desktop-only helpers that the web app does not need.
SKIP = {"make_app_icon.py", "make_exe_icon.py"}


def engine_files(folder):
    return sorted(p.name for p in folder.iterdir()
                  if p.is_file() and p.suffix in (".py", ".json")
                  and p.name not in OWN and p.name not in SKIP)


def plan(source):
    """(new, changed) file names that differ between source and this copy."""
    new, changed = [], []
    for name in engine_files(source):
        target = HERE / name
        if not target.exists():
            new.append(name)
        elif not filecmp.cmp(source / name, target, shallow=False):
            changed.append(name)
    return new, changed


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    parser.add_argument("--apply", action="store_true", help="copy the changed files")
    args = parser.parse_args(argv)

    source = args.source.resolve()
    if not source.is_dir():
        print("Source not found: {}".format(source), file=sys.stderr)
        return 2
    new, changed = plan(source)
    if not new and not changed:
        print("Engine is in sync with {}".format(source))
        return 0
    for name in new:
        print("new      " + name)
    for name in changed:
        print("changed  " + name)
    if not args.apply:
        print("\n{} file(s) differ. Run again with --apply to copy them.".format(
            len(new) + len(changed)))
        return 1
    for name in new + changed:
        shutil.copy2(source / name, HERE / name)
    print("\nCopied {} file(s). Now run: python tests/test_api.py".format(len(new) + len(changed)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
