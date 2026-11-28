# Display settings

The 「显示」 / "Display" button above the gallery opens a popover where users switch between grid, poster wall and list, change cards per row, and reset. The choice is saved in `localStorage["xxd-layout-view"]`.

## Sub-features

- `view-open` opens the popover.
- `view-wall` switches to the poster wall, captions hidden.
- `view-cols` changes columns; `=` adds one.
- `view-list` shows one card per row with its one-line definition, and disables the column control.
- `view-persist` keeps the choice after a reload.
- `view-reset` returns to a 4-column grid grouped by category.

## How to get to it (user POV)

- On `/` or any locale home, choose 「显示」 at the right of the category tabs.
- Press `=` while focus is outside the search box.

## Driving it with verify.mjs

Preconditions:

- Doctor passes; fresh profile (default view).

- **Whole flow.** Run `node $V drive display-settings`. Default grid has 4 columns; the popover opens; wall plus `=` gives 5 columns; a reload keeps it; list is 1 column with the control disabled; reset gives the 4-column grid.
- **Proof.** `wall.png`, `list.png`, and the grid state logged in `steps.jsonl` for each check.

## Gotchas

- `=` only works with focus outside inputs; the journey blurs the active element first.
- Close the popover with `Escape` before pressing `=`.
