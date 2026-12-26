# Photo import

Users drop their own photos; those with GPS near the trail are placed on it and kept in IndexedDB.

## Sub-features

- `import` adds files through the file input.
- `persist` imported photos survive reload.
- `clear` removes them.

## How to get to it (user POV)

- Open the side panel and choose the file button.
- Click `Clear my photos`.

## Driving it with verify-browser

Preconditions:

- The instance passed `doctor.sh`, and `verify-browser.mjs start` has run.
- Fixture: `scripts/fixtures/heic-iphone7.heic` (Italy GPS; expected "not placed"). For an on-trail JPEG the smoke check builds its own EXIF file.

- **Import.** open `#aside-tab` if needed, `node $B upload '#file' scripts/fixtures/heic-iphone7.heic`.
- **Proof.** media list text and screenshot.

## Gotchas

- Only files with GPS within 300 m of the trail are placed.
- Media never leaves the browser.
