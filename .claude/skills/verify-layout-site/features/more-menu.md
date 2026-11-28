# More menu

The 「…」 button at the top right opens a menu for appearance (light, dark, system) and language. Switching language keeps the user on the same layout or gallery filter. Arabic pages render right to left.

## Sub-features

- `more-theme` sets light, dark or system and keeps it across reloads.
- `more-lang` switches language and lands on the same page in the new locale.
- `more-rtl` lays Arabic pages out right to left.
- `more-banner` offers the visitor's browser language on the Chinese home once, dismissible.

## How to get to it (user POV)

- Choose 「…」 (`#frame-more-btn`) on any page, then the appearance radio or the language submenu.

## Driving it with verify.mjs

Preconditions:

- Doctor passes; fresh profile (theme follows the system).

- **Theme and language.** Run `node $V drive more-menu`. Dark applies to `<html data-theme>` and survives a reload; the language submenu → English lands on `/en/001/` with `lang="en"`; `/ar/001/` has `dir="rtl"`.
- **Proof.** `dark-001.png`, `ar-001.png`, `ar-001.aria.txt`.

## Gotchas

- The language banner depends on the browser language; drive it with `page.emulate({ locale: "en-US" })` before opening `/`. It is not in the ready journey.
- The language submenu opens on click of `[data-submenu="frame-langs"]`, not hover.
