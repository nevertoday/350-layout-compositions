# Detail page guide

Each layout's detail page explains the technique beyond the poster: a one-line hook, why it works, three steps, when to use and when to skip, how it differs from neighbouring layouts, keywords, and a copyable image prompt. Every locale with a translated guide shows it in that language; locales without one fall back to the poster text.

## Sub-features

- `guide-hook` shows the hook of this locale's guide.
- `guide-steps` lists the steps, numbered 01–03.
- `guide-advice` shows the "use" and "avoid" cards.
- `guide-compare` links neighbouring layouts in the same locale.
- `guide-copy` copies the prompt to the clipboard.
- `guide-fallback` shows poster text only when the locale has no guide for this layout.

## How to get to it (user POV)

- Open a card in the gallery (`/`, `/en/` …) and read below the title.
- Open `/<locale>/<id>/` directly, or follow a 「不要混淆」 / "Don't Confuse With" link from another detail page.

## Driving it with verify.mjs

Preconditions:

- Doctor passes, and lists the locales whose guides you need (e.g. `en:350`).
- `site/dist` was built after the last `translate.py assemble` (doctor shows no `!`).

- **Every translated locale.** Run `node $V drive detail-guide --arg id=003`. For `zh` and each locale whose `src/i18n/guides/<code>.json` has 003, the page's `<html lang>` matches, the hook text equals the file's hook, the step, advice and compare counts match, and Latin, Hangul, Cyrillic and Arabic pages show no Chinese in the guide.
- **Copy prompt.** Same run clicks the copy button and reads the clipboard; it equals the prompt shown on the page.
- **Compare link.** Same run clicks the first compare link; the URL becomes `/<locale>/<neighbour>/` and the language stays.
- **Specific locales or layouts.** `node $V drive detail-guide --arg id=350 --arg langs=ru,ar`.
- **Proof.** `<locale>-<id>-guide.png` per locale, `zh-<id>.aria.txt` and `en-<id>.aria.txt`, `result.json`.

## Gotchas

- `translate.py run` writes `src/i18n/guides/<code>.json` only when it finishes (its `assemble` step). While a run is going, run `python3 scripts/translate.py assemble` and rebuild to test partial work.
- A locale missing from `src/i18n/guides/` is not an error on the page (it falls back), so `detail-guide` skips it unless `langs=` names it; naming it then fails with `guide source exists`.
- Japanese legitimately shares many words with Chinese (焦点, 秩序), so it is not checked for Han characters.
