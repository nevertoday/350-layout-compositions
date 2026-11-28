# Gallery filters

The home page lists all 350 layouts as cards. Users search, pick a category and a sub-theme, mark favourites, and view only favourites; the state lives in the URL query and survives reloads and the back button.

## Sub-features

- `filter-search` narrows cards and writes `?q=`.
- `filter-category` adds `?c=` from the category tabs.
- `filter-sub` adds `&s=` from the sub-theme chips.
- `filter-fav` toggles a favourite stored in `localStorage["xxd-layout-fav"]`.
- `filter-fav-tab` shows only favourites (`?fav=1`).
- `filter-history` restores state on reload and back.
- `filter-empty` shows the empty state for a query with no match.

## How to get to it (user POV)

- Open `/` (or `/en/`, `/ja/` …) and use the search box and tabs above the cards.
- Open a filtered URL such as `/?c=04-type-grid-cjk&s=grid-systems`.
- A keyword chip on a detail page links to `/?q=<keyword>#atlas`.

## Driving it with verify.mjs

Preconditions:

- Doctor passes; fresh Chrome profile (no favourites).

- **Chinese gallery.** Run `node $V drive gallery-filter`. 350 cards at first; typing 网格 leaves fewer and the URL is `/?q=网格`; the category tab, sub-theme, favourite, favourites tab, reload, back and `zzzz` steps each check the URL and the visible card count.
- **English gallery.** Run `node $V drive gallery-filter --arg base=/en/ --arg term=grid`.
- **Proof.** `favourites.png`, `empty.png`, `empty.aria.txt`, and the URL and card count logged after every step in `steps.jsonl`.

## Gotchas

- Card count means cards without `hidden`, not all `.atlas-card` elements.
- The search box filters as you type; the journey waits 250 ms after typing.
- The favourites tab keeps the query (`?fav=1&q=…`), so one favourite plus a query shows one card.
