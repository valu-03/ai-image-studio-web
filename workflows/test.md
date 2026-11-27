# Test

Run all four before calling a change done.

1. `python tests/test_api.py`: the prompt builder end to end, plus the check that no request
   ever leaves the server. Must end with `all passed`.
2. `npm --prefix web run build`: typechecks the site, then builds it.
3. Run the design detector on the files you changed and fix what it reports:
   `~/.claude/skills/impeccable/scripts/impeccable detect --json web/index.html web/src/App.tsx web/src/styles.css`
   It must print `[]`.
4. Look at it (run-locally.md). Press Try an example, change a Light and a Colour chip, and
   confirm the prompt updates, your words show in bold and the picked look is underlined in
   its layer's colour, and the eight strips fill. Press Copy prompt and confirm it lands under
   Your saved prompts and that clicking it restores the form. Read the prompt itself:
   contradictory light sources or repeated phrases are a regression. Check a phone-width
   window too: the bottom bar must offer Copy. Open `/studio/?subject=a%20cat` and confirm it
   lands on `/` with the subject filled in.
