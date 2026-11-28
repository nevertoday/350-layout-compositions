# Interactive page

Every layout has an interactive single-file page at `/<id>/play/` (built from `interactive/`), reached from the detail page's 「互动版」 button. The site serves the `interactive/dist` file with one addition (`src/data/play-page.js`): a small back link `#xxd-play-back` "← <id> <name>" in a 32px band it reserves at the top-left, which fades out once the page scrolls. The pages are Chinese only; localized detail pages link to the same page and say so with `hreflang="zh-CN"` and a short suffix.

## Sub-features

- `play-entry` links the detail page's 互动版 button (`#play`) to `/<id>/play/`.
- `play-render` draws the page (a canvas) without errors.
- `play-localized-entry` links from `/<locale>/<id>/` with `hreflang="zh-CN"`.
- `play-back` the back link points at `/<id>/`, sits in the top band, fades after scrolling, and returns to the detail page.

## How to get to it (user POV)

- Choose 「互动版」 on `/<id>/`, or the same entry (`#play`) on `/en/<id>/`.
- Open `/<id>/play/` directly.

## Driving it with verify.mjs

Preconditions:

- Doctor passes, including `GET /001/play/ → 200`.

- **Whole flow.** Run `node $V drive play-page --arg id=001`. The button's `href` is `/001/play/`; clicking it lands there; after 2.5 s a canvas exists and no page error was logged; `#xxd-play-back` points at `/001/` within the top 32 px, gets `data-away` after scrolling, and on a phone returns to `/001/`; `/en/001/` links to the play page with `hreflang="zh-CN"`.
- **Proof.** `play-001.png`, `play-001-phone.png`, `result.json` with empty `pageErrors`.
- **Static rule.** `node scripts/check-site.mjs` requires each `/<id>/play/index.html` to equal its `interactive/dist` file plus exactly this back link (`playHtml()`).

## Gotchas

- Some pages draw with WebGL (three.js). Headless Chrome here has WebGL; if `canvas` is missing, check `page.errors` for a WebGL context failure before blaming the page.
- `/en/<id>/play/` does not exist (404) by design.
