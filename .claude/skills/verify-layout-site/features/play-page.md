# Interactive page

Every layout has an interactive single-file page at `/<id>/play/` (built from `interactive/`), reached from the detail page's 「互动版」 entry and marked on gallery cards. The pages are Chinese only; localized detail pages link to the same page and say so with `hreflang="zh-CN"`.

## Sub-features

- `play-entry` links the detail page to `/<id>/play/`.
- `play-render` draws the page (a canvas) without errors.
- `play-localized-entry` links from `/<locale>/<id>/` with `hreflang="zh-CN"`.
- `play-card-mark` marks the gallery card.

## How to get to it (user POV)

- Choose 「互动版」 on `/<id>/`, or the same entry (`#play`) on `/en/<id>/`.
- Open `/<id>/play/` directly.

## Driving it with verify.mjs

Preconditions:

- Doctor passes, including `GET /001/play/ → 200`.

- **Whole flow.** Run `node $V drive play-page --arg id=001`. The entry's `href` is `/001/play/`; clicking it lands there; after 2.5 s a canvas exists and no page error was logged; `/en/001/` links to the same URL with `hreflang="zh-CN"`; card 001 in the gallery has `.atlas-card__play`.
- **Proof.** `play-001.png`, `result.json` with empty `pageErrors`.

## Gotchas

- Some pages draw with WebGL (three.js). Headless Chrome here has WebGL; if `canvas` is missing, check `page.errors` for a WebGL context failure before blaming the page.
- `/en/<id>/play/` does not exist (404) by design.
