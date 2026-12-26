# Camera views, terrain colour and language

Users change the camera view, switch terrain colour, and change language.

## Sub-features

- `view-switch` changes camera view.
- `colour-mono` toggles terrain colour.
- `language` switches EN / zh / ms.

## How to get to it (user POV)

- Click a camera view button.
- Click colour or mono.
- Click EN, 中文 or BM.

## Driving it with verify-browser

Preconditions:

- The instance passed `doctor.sh`, and `verify-browser.mjs start` has run.

- **View.** `node $B click 'button[data-view=top]'`; screenshot changes.
- **Language.** `node $B click 'button[data-lang=zh]'`; UI text becomes Chinese.
- **Proof.** screenshots and text.

## Gotchas

- Language is saved; fresh profile starts in the default.
