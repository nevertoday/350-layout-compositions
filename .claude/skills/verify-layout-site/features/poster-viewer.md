# Poster versions and viewer

Some layouts have two poster versions. On the detail page users switch version (the download button and the WebP item of its format menu follow), open the poster full screen, close it, and page to the next or previous layout with the arrow keys or the compact ← → buttons next to "No.". On touch screens the zoom hint is a small icon in the poster frame below the image, so it never covers poster text.

## Sub-features

- `poster-version` switches the large image and both download links (`#dl`, `#dl-webp`) to another version.
- `poster-viewer` opens a full-screen viewer on the shown version.
- `poster-close` closes the viewer with `Escape`.
- `poster-paging` moves to the next layout with `→` (`←` in Arabic); the ← button (`.detail-pn a[rel="prev"]`, named "上一种 <id> <name>") goes back.
- `poster-hint` on a phone, the zoom icon sits below the image inside the frame.

## How to get to it (user POV)

- Open `/<id>/` of a layout with versions (e.g. `/196/`) and use the segmented control under the poster.
- Choose the poster to open the viewer.
- Press `→` / `←` on the detail page, or choose the ← → buttons on the right of "No. <id>".

## Driving it with verify.mjs

Preconditions:

- Doctor passes; the layout has a second version (`public/p/<id>-2.webp`) and a next layout exists.

- **Whole flow.** Run `node $V drive poster-viewer --arg id=196`. Version 2 shows `196-2.webp` and both download links point at it, the viewer opens on it, `Escape` closes it, `→` lands on `/197/`, the ← button returns to `/196/`, and at 390 the zoom icon is ≤ 32 px and below the image.
- **Proof.** `viewer.png`, and the image sources in `steps.jsonl`.

## Gotchas

- Layouts with one version have no `#poster-version`; the click fails with `no element matches`.
- In Arabic (`/ar/`) the arrows are mirrored; `←` is next.
