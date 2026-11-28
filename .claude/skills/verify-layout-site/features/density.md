# Poster size (大图 / 小图)

A two-option segmented control at the end of the gallery toolbar (`#atlas-density`) switches the poster grid between 大图 (large) and 小图 (small). The choice is saved in `localStorage["xxd-layout-view"]` as `{ "density": "large" | "small" }`; any other stored shape (including the old `{ view, cols, group }`) reads as large. Grouping is always by category with headings.

| width | 大图 | 小图 |
| --- | --- | --- |
| ≥ 1200 px | 4 | 6 |
| 900–1199 px | 4 | 5 |
| 640–899 px | 3 | 4 |
| < 640 px | 2 | 3 |

## Sub-features

- `density-default` shows 大图, 4 columns at 1440.
- `density-small` switches to 小图 and stores `{ density: "small" }`.
- `density-persist` keeps the choice after a reload.
- `density-phone` gives 2 / 3 columns at 390 and shows a poster card on the first screen.
- `density-legacy` reads an old stored shape as 大图.

## How to get to it (user POV)

- On `/` or any locale home, choose 大图 or 小图 at the end of the toolbar (on a phone it sits next to the search box).

## Driving it with verify.mjs

Preconditions:

- Doctor passes; fresh profile (default 大图).

- **Whole flow.** Run `node $V drive density`. Default is 4 columns; 小图 gives 6 and the stored value; a reload keeps it; the phone viewport gives 3, then 2 after choosing 大图, with a card above the fold; an old `{ view, cols, group }` value reads as 4-column 大图.
- **Proof.** `small.png`, `phone-large.png`, and the grid state logged with each check in `steps.jsonl`.

## Gotchas

- Columns are counted from the computed `grid-template-columns`, so the check depends on the viewport width; keep 1440 and 390.
