# Alex Wong · Motion Portfolio

Creative and motion graphics portfolio: bilingual financial explainer films, visual system and production process.

## Structure
- `index.html` — the whole site (one file, no build step).
- `media/` — self-hosted films (T+1 settlement, 16:9 and 9:16), poster and style frames.
- Older channel films stream from Google Drive (entries in `F` with an `id`).

## Add a film
- Self-hosted (recommended for key work): put the .mp4 (H.264, under ~25 MB) in `media/` and add `{src:"media/name.mp4", t:"Title", z:"中文", f:"16:9", s:"One-line description"}` to `F`.
- From Google Drive: set sharing to "Anyone with the link → Viewer" and add `{id:"<drive id>", ...}` instead of `src`.

## Hosting
GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root.
