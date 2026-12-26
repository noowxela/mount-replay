# DESIGN.md: visual and interaction reference

Inspiration: the Hakkoda replay demo (https://demo.pa-to-po.com/demos/hakkoda-replay/), studied 2026-10-14/15. Ideas only; no code or assets were copied. Tokens live in `src/styles.css`.

## Principles

The page is an expedition instrument panel at night: near-black, hairlines, monospace readouts, one warm orange accent.

1. **The map is the stage.** Terrain fills the viewport; other elements sit in docks or light overlays.
2. **One accent colour, used sparingly.** Orange marks the live state: travelled route, current position, pressed toggle, primary button, hover.
3. **Instrument typography.** Uppercase monospace labels, numbered sections, tabular figures.
4. **Hairlines instead of fills.** 1 px outlines, no cards, radii 0–3 px except pills and pins.
5. **Quiet decoration with meaning.** Decorative layers are muted, `aria-hidden`, and ignore the pointer.
6. **Time is the main axis.** Map, chart, clock, media and labels follow one playback clock.
7. **Explain the data honestly.** Sources, vertical exaggeration, and estimated values are labelled.

## Tokens in use

From `src/styles.css`: `--bg #0b0d0e`, `--panel #111416`, `--line #2a2f33`, `--ink #e9e6df`, `--mute #8d918f`, `--acc #ff8a3d`, `--sand #d9c7a3`. Type is `ui-monospace` plus a system sans that covers CJK. Spacing scale: 4, 6, 8, 12, 16, 18, 22 px.

## Layout of this app

Desktop: 52 px header, stage + collapsible aside, bottom strip with elevation and a 280 px location column. Mobile (≤ 820 px): stacked stage, bottom strip, aside. The document itself does not scroll. DESIGN's floating dock and floating mobile inset were not adopted; collapse behaviour from SDD 002/003 stays.

## Motion

Camera fly 1.3 s smoothstep. Follow smoothing rate 6/s. Scan band period 20 s. `prefers-reduced-motion`: no autoplay, no sweep, no twinkle, instant camera, follow snaps.

## Do / Don't

- Do keep orange for the live state only. Do describe the data honestly. Do keep "not placed" muted, never red.
- Don't add card shadows or rounded panels. Don't animate UI chrome. Don't let decoration intercept the pointer.

## Deliberate deviations

| Area | Choice |
| --- | --- |
| Height exaggeration | **1.6×**, not the demo's 2.4×. Kinabalu's relief already reads; credits say so. |
| Checkpoint labels | Short codes **START, CP1–CP9, SUMMIT** on the map; full names in the list, tooltips and chapter line. |
| Elevation grid | Light gridline every **100 m**, labels thinned as space shrinks. Contours every 25 m, 100 m index. |
| Languages | EN / 中文 / BM via `src/i18n.ts`. |
| Time model | Typical two-day itinerary with an overnight gap and night card. |
| Media | User uploads, HEIC in a worker, 300 m trail filter, 90 min time margin, IndexedDB. |
| Location | World globe + Malaysia map (`src/inset.ts`), not a Borneo clip. |
| Keyboard | Space play/pause; Esc closes the viewer. |
| Mobile | Stacked layout; demo floating dock is not used. |
