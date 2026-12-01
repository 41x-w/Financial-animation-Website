# Financial Animation Website

Motion graphics portfolio of Bill Wong — bilingual financial explainer films, visual system and production process.

## Structure
- `index.html` — the whole site (one file, no build step).
- Video list lives in the `V` array (`F`) inside `index.html`. Each entry points to a Google Drive file id; the player embeds Drive's preview.

## Add a video
1. Upload the video to Google Drive and set sharing to **Anyone with the link → Viewer**.
2. Copy the file id from the link (`https://drive.google.com/file/d/<ID>/view`).
3. Add an entry to `F` in `index.html`: `{id:"<ID>",t:"中文標題",en:"English title",c:"dom|structure|concept|channel",f:"9:16",d:"Short",m:"candle",s:"一句簡介"}`.

## Hosting
GitHub Pages: Settings → Pages → Deploy from branch → `main` / root.
