---
name: verify-mount-replay
description: "Drives the Mount Kinabalu hike replay (mount-replay) in headless Chrome: timeline playback, camera views, language switching, panels and photo import. Use after changing src/ or index.html to prove the replay still loads and responds."
---

# Verify mount-replay

Primary surface: a Vite + TypeScript + Three.js page that replays the Kinabalu climb on 3D terrain, with an elevation panel and client-side photo import (IndexedDB).

Use the verification port only. Imported media is stored in IndexedDB per origin, so a fresh port starts empty. Do not drive the dev server or the public site.

Read [features/README.md](features/README.md) before driving. One convenient control is not proof of the other entry points listed there.

## Launch

```bash
export VERIFY_RUN=/tmp/verify-mount-replay VERIFY_EVIDENCE=/tmp/verify-mount-replay-evidence
rm -rf "$VERIFY_RUN"
.cursor/skills/verify-mount-replay/launch.sh 4828
```

`launch.sh` runs `npm ci` if needed, `npm run build`, and serves `dist/` with `vite preview` on 127.0.0.1. It refuses a taken port, records the pid and URL, and waits for HTTP 200.

## Doctor

```bash
.cursor/skills/verify-mount-replay/doctor.sh
```

Read-only. Exits 0 only when the recorded pid is alive, the URL returns a page containing `Kinabalu`, and that pid still owns the port. If it fails, relaunch on a free port.

## Drive

Harness: [`verify-browser.mjs`](verify-browser.mjs). `node $B help` lists commands. Chrome is found via PATH, the macOS app, `$CHROME`, or `$CHROME_PATH`. WebGL uses SwiftShader.

```bash
B=.cursor/skills/verify-mount-replay/verify-browser.mjs
URL=$(cat "$VERIFY_RUN/url")
node $B start
node $B goto "$URL/"
node $B aria
node $B click '#some-id'
node $B shot after.png
node $B log
node $B stop
```

Stable handles: `button[data-view=auto|follow|oblique|top|reset]`, `#btn-colour` / `#btn-mono`, `button[data-lang=en|zh|ms]`, `#aside-tab` / `#bottom-tab`, `#play`, `#scrub`, `#speed`, `#loop`, `#btn-back` / `#btn-next` / `#btn-trace`, `#file`, `#clear-media`.

## Evidence

Write proof under `$VERIFY_EVIDENCE/<feature-id>/`. Drive the real user path. Keep a screenshot, an `aria` outline or `state.json`, and `node $B log`. Do not report a skipped entry point as verified through a different one.

## Cleanup

```bash
.cursor/skills/verify-mount-replay/cleanup.sh
```

Stops this run's Chrome and recorded server, removes the Chrome profile, and never deletes `$VERIFY_EVIDENCE`.
