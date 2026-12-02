# Alex Wong · Motion Portfolio

Creative and motion graphics portfolio: bilingual financial explainer films, visual system and production process.

## Structure
- `index.html` — the whole site (one file, no build step).
- `media/` — self-hosted films (T+1 settlement; copper / LME vs CME, `cu_*`; chart template loop, `chartkit_*`), posters and style frames.
- Older channel films stream from Google Drive (entries in `F` with an `id`).

## Add a film
- Self-hosted (recommended for key work): put the .mp4 (H.264, under ~25 MB) in `media/` and add `{src:"media/name.mp4", t:"Title", z:"中文", f:"16:9", s:"One-line description"}` to `F`.
- From Google Drive: set sharing to "Anyone with the link → Viewer" and add `{id:"<drive id>", ...}` instead of `src`.

## Interactive: nine ML models (`algorithms/`)
- `algorithms/scenes.js` is the master copy of the scene engine shared with the Alpha Trade version of the page. Only the animation content is synced between the two; this site's page text, layout and home page are maintained separately and are never synced.
- `algorithms/data.json` holds the real scikit-learn model outputs.
- The page builds scenes with `ALGO.build(data, 'zh')` (written Chinese); the Alpha Trade page uses `'yue'`.
- `media/algo_loop.mp4` on the home page is a screen recording and must be re-rendered when the visuals change.

## Hosting
GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root.

## Live heatmap (`heatmap/`)
- Tile sizes: `heatmap/constituents.json` (Nasdaq's official NDX weights, as of 2026-11-02). Update it from https://www.nasdaq.com/docs/global-indexes/NDX after each quarterly rebalance (Mar, Jun, Sep, Dec).
- Daily moves: `.github/workflows/heatmap.yml` runs `scripts/update_heatmap.py` Mon–Fri at 21:20 UTC and commits `heatmap/data.json`. If prices can't be fetched, the last good file stays.
- Run it by hand: Actions → "Update NQ heatmap data" → Run workflow.
