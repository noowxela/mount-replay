# Architecture

Vite + TypeScript app. One page (`index.html`) renders a Three.js terrain, an SVG elevation chart, and side panels. No backend. Photos stay in the browser.

## Stack

- Vite 6, TypeScript, Three.js
- `exifr` for photo and video metadata; `libheif-js` in a worker for HEIC
- IndexedDB for imported files on this device
- GitHub Pages at `https://noowxela.github.io/mount-replay/` (`base: './'`)

## Data flow

`scripts/bake.py` writes terrain and trail into `out/` (then copied to `public/data/`). `world.json` and `malaysia.json` are committed Natural Earth outlines. `src/data.ts` loads those files and builds the typical two-day itinerary. `src/main.ts` owns the clock, cameras, labels, and photo placement. `src/terrain.ts` draws the DEM. `src/chart.ts` draws the elevation panel. `src/inset.ts` draws the world globe and the Malaysia map. `npm run lint` checks `public/data/MANIFEST.sha256`.

## Screen

One page, three regions: the stage (3D map), the aside (info), and the bottom strip (elevation, the location column, and transport). A reload starts with the aside and the chart closed, and every panel toggle on.

The numbers are the reading order of the climb, not the sidebar order. The aside is 01, 02, 05, 06. Module 03 is the bottom strip, and 04 sits on its right.

| # | Panel | Where | Role |
| --- | --- | --- | --- |
| | Stage | Map | Terrain, trail, labels, cameras, night card. Does not own the clock. |
| 01 | Live data | Aside | Typical time, elevation, distance, elapsed. Not a recorded hike. |
| 02 | Checkpoints | Aside | START, CP1–CP9, SUMMIT. Click jumps the replay. Codes stay on the map. |
| 03 | Elevation | Bottom strip | Profile, chapter line, play and timeline. Collapsed on load. |
| 04 | Location | Right of 03 | World globe, dotted Malaysia, Kinabalu. Does not change camera or clock. |
| 05 | Your photos | Aside and viewer | Client-side import, Day 1 date, camera-clock offset. Does not upload. |
| 06 | Sources & credits | Aside | Terrain, trail, height, and outline credits. |

Header: mountain mark, title, five toggles (`01 Record`, `02 Checkpoints`, `05 Photos`, `04 Location`, `06 Credits`), EN / 中文 / BM. The **info** tab opens the aside. On a phone, 04 stacks under the play row.

## Page identity

The header mark and favicon share one monoline ridge (`#ff8a3d` on `#0b0d0e`). The Open Graph image is a 1200×630 crop of the 3D trail view. Share tags live in `index.html` because crawlers do not run the script that localizes `document.title`.
