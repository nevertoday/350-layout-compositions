---
name: verify-layout-site
description: Drive the 350-layout website (layout.xiaoxiaodong.ai, Astro static site in site/, 11 locales, plus the interactive /<id>/play/ pages) in headless Chrome and keep proof. Use to confirm a change works in the real built site — gallery filters, poster size (大图 / 小图), detail-page guide and translations, poster viewer, More menu (theme, language, RTL), interactive pages and their back link — before a release or after translating, rebuilding or editing site/.
---

# Verify the 350-layout site

The surface is a static website. Users browse a gallery of 350 layout posters (`/`: one title line, a search-first toolbar with category tabs and 大图 / 小图, then the grid), open a detail page (`/<id>/`) with the poster, an editorial guide ("深度解说"), a copyable prompt and links to neighbours, switch among 11 locales (`/en/`, `/ja/`, `/ar/` …, `/` is Simplified Chinese), and open an interactive page per layout (`/<id>/play/`, Chinese only, with a back link to the detail page). Production is Cloudflare Workers static assets; locally we serve `site/dist` with `scripts/serve.mjs`, which routes the way Workers does (directory → `index.html`, `/x` → 307 `/x/`, missing → nearest `404.html`).

All commands below run from `site/`, with `V=../.claude/skills/verify-layout-site/scripts/verify.mjs`.

## Launch

1. **Build once per checkout.** A fresh checkout has no posters, thumbnails or interactive pages (all gitignored), so run `npm ci && npm run build` in `site/` the first time (it builds `../interactive/dist`, `public/p`, `public/t`, `public/og`, then `site/dist`; slow, minutes). After that, `node $V build` re-runs only `astro build` (≈10 s on an idle machine, far longer when the machine is swapping) and refuses with a clear message if those inputs are missing.
2. **Start.** `node $V start [--port 4431]`. It refuses a port it did not start, serves `site/dist` on `127.0.0.1:<port>` in its own process group, and waits up to 2 minutes until `/` (with `lang="zh-CN"`) and `/001/` both answer 200 and the listener belongs to that process group. Ready line: `✓ ready at http://127.0.0.1:4431/ (pgid N, listener N, log …)`. State goes to `site/.build/verify/server-<port>.json`, the server log beside it.
3. Several instances can run side by side on different `--port`s; they only read `dist`. Rebuilding `dist` while one runs is fine: the server reads files per request, no restart needed.

## Doctor

`node $V doctor [--port 4431]` is read-only. Exit 0 means the instance is worth driving: our process group is alive, the port's listener is in it, `/`, `/en/001/` and `/001/play/` answer, and the HTML language is right. It also prints `!` when `site/dist` is older than the newest file in `site/src` or `site/public` (rebuild with `node $V build`), and lists how many translated guides each locale has (`src/i18n/guides/<code>.json`, of 350). Run it first whenever anything looks off.

## Drive

`node $V drive <journey> [--port 4431] [--arg key=value …] [--out DIR]` runs `journeys/<journey>.mjs` in a fresh headless Chrome (new profile each run, so localStorage starts empty; launched through `interactive/tools/cdp.mjs`, which kills Chrome and deletes the profile on exit). Exit 0 only when every check passed, no journey code threw, and at least one check ran.

Ready journeys, one per feature in `features/`:

| journey | feature | args |
| --- | --- | --- |
| `detail-guide` | [Detail page guide](features/detail-guide.md) | `id=003`, `langs=zh,en,ar` |
| `gallery-filter` | [Gallery filters](features/gallery-filter.md) | `base=/en/`, `term=grid` |
| `density` | [Poster size](features/density.md) | — |
| `poster-viewer` | [Poster versions and viewer](features/poster-viewer.md) | `id=196` |
| `more-menu` | [More menu](features/more-menu.md) | — |
| `play-page` | [Interactive page](features/play-page.md) | `id=001` |

A new journey is a module whose default export receives `page`:

```js
export default async function (page) {
  await page.go("/en/042/");                       // viewport 1440×900; page.go(path, { w: 390, h: 844, mobile: true })
  await page.click("#play", { nav: true });        // real mouse click at the element's centre; nav waits for the load
  page.check("lands on the play page", (await page.url()) === "/042/play/", await page.url());
  await page.shot("play-042");                     // PNG into the evidence folder
}
```

`page` also has `type(text)`, `press(key, { nav })` (`Escape`, `ArrowLeft/Right`, `Enter`, `=`), `reload()`, `emulate({ colorScheme, reducedMotion, locale })`, `text/texts/count/attr(selector…)`, `waitFor(selector, ms)`, `js(expression)`, `send(cdpMethod, params)`, `aria(name)` (accessibility tree as text), `args`, `errors` (page exceptions and `console.error`), `sleep(ms)`.

Stable handles in this site: ids (`#atlas-q`, `#atlas-tabs`, `#atlas-grid`, `#atlas-density`, `#poster`, `#poster-version`, `#poster-open`, `#dl`, `#dl-menu`, `#dl-webp`, `#png`, `#play`, `#frame-more-btn`, `#frame-theme`, `#frame-langs`, and `#xxd-play-back` on play pages), `data-value` / `data-id` / `data-cat` / `data-sub` / `data-lang` attributes, `a[rel="prev"]` / `a[rel="next"]`, and the `detail-*` classes of the detail page. The site's own full regression is `npm run check` (static checks on `dist`) and `npm run check:browser` (one long browser pass); journeys are the per-feature probes.

## Evidence

Each drive writes `site/.build/verify/runs/<journey>-<UTC time>/` (or `--out`):

- `steps.jsonl`: every action with the URL after it, and every check with pass/fail and detail.
- `result.json`: journey, base URL, git HEAD, args, check count, failed labels, page errors, crash, `pass`.
- `*.png` screenshots and `*.aria.txt` accessibility snapshots named by the journey.

Proof standards: drive the user path (click the real control, type in the real box), not internal functions; record the action and the resulting state, not only a final screen; check side effects too (URL query, `localStorage`, the clipboard, the page a link lands on, `<html lang dir>`). A translated-guide claim is proven by comparing the text on the page with `src/i18n/guides/<code>.json`, as `detail-guide` does, not by the file existing. Nothing here is mocked; there is no backend.

## Cleanup

`node $V stop [--port 4431]` kills the process group that `start` recorded (SIGTERM, then SIGKILL), deletes the state file, and fails if anything still listens on the port. It never kills by name and leaves a foreign listener alone. Chrome is already gone when `drive` returns. Evidence under `site/.build/verify/runs/` is kept; delete old run folders by hand when you no longer need them. Per this machine's rules, stop every server you started before you hand over, and confirm with `lsof -nP -iTCP:<port> -sTCP:LISTEN`.

## Helpers

- `scripts/verify.mjs` — `build | start | doctor | drive <journey> | stop`, as above. Run with `node`.
- `scripts/serve.mjs` — `node scripts/serve.mjs <dist> <port>`, the Workers-like static server `start` launches; usable alone for a quick look.
- `journeys/*.mjs` — one per feature; read the header comment for what it proves and its `--arg`s.

## Gotchas

- `astro preview` is not used on purpose: it re-launches itself outside the process group it was started in (even when run with plain `node`), so it could not be stopped by pgid and outlived `stop`.
- On a machine full of batch workers, node and Chrome can take minutes to start. A Chrome that never writes `DevToolsActivePort` fails the drive with `Chrome 没起来`; check `uptime` and memory before blaming the site.
- `/<id>/play/` exists only in Chinese; localized detail pages link to it with `hreflang="zh-CN"`.
- Han characters are expected on Chinese and Japanese pages, in elements marked `lang="zh-CN"` or `lang="ja"`, and in the poster images, which are never translated.
