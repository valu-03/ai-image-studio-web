# Add a Look control

**Input:** a list from `GET /api/options` → `look` that the page does not show yet
(for example `lighting.techniques` or `capture.optics`). **Output:** a new control on the page.

1. Check how the engine reads it: `_compose_part()` in `tools/local_api.py` names the
   field each part takes (`lighting` takes `setup`, `direction`, `quality`, `source`,
   `techniques`, `custom`).
2. Add the field to `LookChoice` and `EMPTY_LOOK` in `web/src/api.ts`, and map it in
   `lookBody()` to the exact key from step 1. A list field (techniques, optics) is an array.
3. Add the control in `LookPanel` (`web/src/App.tsx`). Label it in plain words for someone
   who has never held a camera; show the option's `phrase` as the hint, as the others do.
4. Run [test.md](test.md), and use the prompt preview to confirm the phrase lands in the prompt.

Keep the page simple: the first screen shows one choice per Look part. A second control for
the same part belongs behind a "More options" disclosure, not in the main grid.
