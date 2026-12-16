# MsmeBooks Web — Project Rules

These rules apply to EVERY page and EVERY change (new pages, edits, fixes, copy changes).
Check all three before calling any task done.

## 1. Always responsive
- Must work at phone (~360px), tablet (768px), laptop (1024–1280px) and wide desktop.
- No horizontal page scroll, no overlapping or clipped text, no "floating" elements that wrap awkwardly.
- Breakpoints used in `src/shell/shell.css`: `max-width: 767px` (mobile), `768–1079px` (tablet), `1080px+` (full desktop header).
- Long text in bars/headers: keep it on one line (truncate or hide secondary text on small screens) rather than letting it wrap into a broken layout.

## 2. Always good UI
- Consistent spacing, alignment and typography (Plus Jakarta Sans) with the rest of the site.
- Elements in a row should be vertically centred and line up with their neighbours.
- Reuse existing shell classes and components (`msme-tb-*`, `msme-gh-*`, etc.) before inventing new styles.

## 3. Dark mode, currency and language switchers must always work
- **Dark mode**: the `dark` class on `<html>`, saved in localStorage `msmebooks-theme`, broadcast via the `msme:theme` event. Every new element needs readable dark-mode styles (`dark:` variants or `.dark` selectors).
- **Currency**: use `broadcastGlobalCurrency` / listen for `msme:currency` (`src/shell/globalSync.ts`). Prices must update when the currency changes. Mark elements that must not be converted with `data-no-currency-convert="true"`.
- **Language**: use `broadcastGlobalLanguage` / listen for `msme:language`. Any new visible UI string in the shell needs an entry in `EXACT_PHRASES` in `src/shell/globalDictionary.ts` (key is lowercase, exact text including punctuation; values are FR, PT, ES). Mark untranslatable elements with `data-no-translate="true"`.
