# Sync the engine from the desktop app

**Input:** the AI Image Studio desktop project beside this one. **Output:** an updated `tools/`.

1. See what changed: `python tools/sync_engine.py`
   (or `--source "<path>/AI Image Studio/tools"` for another checkout).
2. Read the list. A changed `local_api.py` or `generate_image.py` matters most:
   `app/engine.py` patches `generate_image.read_env` and `local_api.record_history`, and
   `app/main.py` calls `local_api.parse_prompt_request`, `insert_before_tail`, `look_options`,
   `REALISM_SWITCHES` and `rl.LAYER_ORDER`. Check those names still exist.
3. Copy: `python tools/sync_engine.py --apply`
4. Run [test.md](test.md). If `test_api.py` reports an outbound call, stop: the new engine
   reaches the network somewhere, and the site must not.
5. If `look_options()` gained or renamed a list, update `web/src/api.ts` (`LookOptions`)
   and `LookPanel` in `web/src/App.tsx`.

Never edit an engine file in `tools/` by hand. The next sync would silently undo it.
Fix it in the desktop project and sync, or adapt it in `app/engine.py`.
