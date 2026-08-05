# TikTok module

Vertical (1080×1920, 9:16) videos, structured exactly like `src/demos` but kept
separate. Linear project: [TikTok Content](https://linear.app/remocn/project/tiktok-content-1d256ea75abf/overview).

## Layout

- `src/tiktoks/<id>/` — one folder per video: `index.tsx` (exports the
  composition component + `<ID>_DURATION`) and `prompt.md`.
- `catalog.ts` — component-free `{ id, title, description }` list; the `/tiktok`
  list page imports only this.
- `index.ts` — attaches the components; imported by the player and
  `src/remotion/Root.tsx` (every entry is registered as a Studio composition
  under its `id`).
- `tiktok-meta.json` — per-video meta (`usesShaders` drives the `--gl=angle`
  flag on the render command shown on the page).

## Adding a video

1. Create `src/tiktoks/<id>/index.tsx` + `prompt.md`.
2. Add the entry to `catalog.ts` and `index.ts`, and a row to `tiktok-meta.json`.
3. Render the list-page thumbnail (360×640) into `public/thumbnails/tiktok/`:

   ```sh
   npx remotion still src/remotion/index.ts <id> --frame=<n> --scale=0.3334 --gl=angle public/thumbnails/tiktok/<id>.png
   ```

## Rendering

Compositions are authored at delivery resolution, so no `--scale=2`:

```sh
npx remotion render <id> out/tiktok/<id>.mp4 --crf=15 --x264-preset=slower --jpeg-quality=95
```

Rendered files live in `out/tiktok/` (gitignored, like all mp4s in this repo).
