# Timeline playback

The elevation panel plays the typical two-day climb and lets users scrub or step between checkpoints.

## Sub-features

- `play` starts and pauses playback.
- `scrub` moves the timeline.
- `checkpoint-next` / `checkpoint-back` step checkpoints.
- `panels` open the elevation and side panels.

## How to get to it (user POV)

- Open the elevation panel with its tab if closed.
- Press play.
- Drag the timeline.
- Use Back / The next.

## Driving it with verify-browser

Preconditions:

- The instance passed `doctor.sh`, and `verify-browser.mjs start` has run.

- **Open panel.** `node $B goto "$URL/"`, wait 5 s, if `#bottom-tab` has `aria-expanded=false` run `node $B click '#bottom-tab'`.
- **Play.** `node $B click '#play'`; `#scrub` value changes over time.
- **Next.** `node $B click '#btn-next'`.
- **Proof.** screenshots and slider values.

## Gotchas

- Panels start closed on some layouts.
- Reduced motion disables autoplay.
