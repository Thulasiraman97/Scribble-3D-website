# Scribbles website

Run it: `npm install`, then `npm run dev`. Make the files to upload: `npm run build` (they land in `dist`).

## Change first
- `src/data.js`: the 20 names, prices and descriptions are samples.
- `public/pieces/<id>-m.webp` (720 x 900) and `<id>-l.webp` (1400 x 1750): product photographs. Five are from the Scribbles Instagram: triple-rainfall, tidal-star, bougainvillea-lariat, pale-blossom, daisy-moon. The other 15 were generated and show pieces that may not exist. Replace them before taking orders.
- `index.html`: the making steps (gold frame, violet lamp) and the care list describe common resin practice. Correct them to match the real workshop.

## Films
All are in `public/film`, no sound: rain, ocean, bloom, ember, field (6 s loops), bench (pouring), worn-rain. Keep the same file name to replace one, with a `.jpg` of its first frame beside it. The people and hands in them are generated.
`public/turn/<id>/01.webp` to `48.webp` is one full turn of a piece; `src/turns.json` lists which pieces have one.
Prompts: `flow/images.mjs` and `flow/videos.mjs`. Running `flow/videos.mjs` spends Google Flow credits (15 to 24 a film).

## Checks
`npm run check` uses the page like a visitor. `node tools/shots.mjs 390x844` saves screenshots to `shots/`.
