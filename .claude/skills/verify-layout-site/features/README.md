# 350-layout site verification map

This directory is the maintained source for verifying what users can do on layout.xiaoxiaodong.ai. Read the index, then use the matching feature file as the recipe. Every recipe has a journey in `../journeys/` that drives it.

## Baseline preconditions

- `site/dist` is built from the change under test (`node $V build`; first time in a checkout `npm ci && npm run build` in `site/`).
- An instance started by this run: `node $V start --port 4431`, and `node $V doctor --port 4431` exits 0.
- `V=../.claude/skills/verify-layout-site/scripts/verify.mjs`, commands run from `site/`.
- Never drive a server this run did not start (the production site included).

## Driving conventions

- Each `drive` gets a fresh Chrome profile: no favourites, no theme, no display settings.
- Prefer ids and `data-*` attributes over CSS position or text; text changes per locale.
- Default viewport 1440×900 light; mobile is `page.go(path, { w: 390, h: 844, mobile: true })`.
- A locale's home is `/` for Simplified Chinese and `/<path>/` otherwise (`zh-hant`, `en`, `ja`, `ko`, `es`, `fr`, `de`, `pt`, `ru`, `ar`).

## Proof and skip reporting

- Proof is the run folder: `steps.jsonl`, `result.json` with `"pass": true`, screenshots and ARIA text.
- Record which entry point and locale a proof used; a check on `/` does not prove `/en/`.
- Report an entry point you could not reach with the command and the unmet precondition; never count it as verified through another path.

## Features

- [Detail page guide](./detail-guide.md): the editorial guide in every translated locale, compare links, copy prompt.
- [Gallery filters](./gallery-filter.md): search, category, sub-theme, favourites, URL state, empty state.
- [Display settings](./display-settings.md): grid / poster wall / list, columns, persistence, reset.
- [Poster versions and viewer](./poster-viewer.md): second version, full-screen viewer, keyboard paging.
- [More menu](./more-menu.md): appearance, language switch on the same layout, right-to-left Arabic.
- [Interactive page](./play-page.md): the 互动版 entry, the play page drawing, localized entries.
