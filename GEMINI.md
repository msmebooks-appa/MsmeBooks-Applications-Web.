---
description: Permanent quality rules for every page in MsmeBooks Web (responsiveness, UI quality, dark mode, currency switcher, and language switcher).
---

# MsmeBooks Web — Permanent Workspace Rules (All Pages)

These three rules apply permanently to **every page, component, modal, header, footer, and edit** across the entire repository (`src/shell/`, `src/pages/`, and all 26 apps under `src/apps/`). Verify all three before finishing any task.

## 1. Always Make Sure the Website Is Responsive
- Every change must work cleanly across **mobile (`360px–430px`)**, **tablet (`768px–1023px`)**, **laptop (`1024px–1280px`)**, and **wide desktop (`1440px+`)**.
- Zero horizontal page overflow (`scrollWidth <= innerWidth`), zero overlapping or clipped text, and no floating/awkwardly wrapped rows in headers, topbars, cards, or tables.
- Match shell breakpoints in `src/shell/shell.css`: `max-width: 767px` (mobile), `768px–1079px` (tablet), `1080px+` (desktop).
- Keep long text in topbars/headers on a single clean row (hide secondary descriptions or truncate gracefully on smaller viewports instead of wrapping into two-row floating bars).
- Make grids, carousels, and modals adapt cleanly per viewport (e.g., 1 column on phone, 2 on tablet, 4 on desktop; scrollable modal bodies with `max-h-[90vh]`).

## 2. Always Make Sure the UI Is Good
- Maintain consistent spacing, clean visual hierarchy, balanced equal-height cards, crisp vertical alignment of elements within rows, and `Plus Jakarta Sans` typography across all pages.
- Stay faithful to MsmeBooks brand styling (official `@brand` `<MsmeLogo>` / `<MsmeIcon>`, primary blues `#0866FF` / `#0B4EA2`, lime accents `#84CC16` / `#B7F000`, clean rounded borders and subtle shadows).
- Reuse shared shell components and classes (`msme-tb-*`, `msme-gh-*`, `@footer`, `LazySection`) rather than duplicating or inventing conflicting styles.
- Keep carousels/sliders polished and predictable (consistent controls and pagination indicators placed cleanly at the bottom unless requested otherwise) and visually verify layout changes in a headless browser before completing work.

## 3. Always Make Sure Dark Mode, Currency & Language Switchers Work Well
- **Dark Mode**:
  - Toggle via `html.dark`, persist in `localStorage['msmebooks-theme']`, and synchronize via the `msme:theme` custom event.
  - Every surface, card, input, border, badge, icon, modal, and text element must have intentional, high-contrast dark-mode styling (`dark:` Tailwind variants or `html.dark` CSS selectors).
- **Currency Switcher**:
  - Synchronize with `localStorage['msmebooks-currency']` and the `msme:currency` custom event via `broadcastGlobalCurrency` (`src/shell/globalSync.ts`).
  - All monetary values must update accurately when currency changes. Mark non-monetary codes/labels with `data-no-currency-convert="true"`.
- **Language Switcher**:
  - Synchronize with `localStorage['msmebooks-language']` and the `msme:language` custom event via `broadcastGlobalLanguage` (`src/shell/globalSync.ts`).
  - Keep all user-visible copy translatable: update per-app translation dictionaries (EN/FR/PT/ES) and add any new shell UI strings to `EXACT_PHRASES` in `src/shell/globalDictionary.ts` (exact lowercase key with FR, PT, ES values).
  - Mark untranslatable brand names, currency/language codes, and symbols with `data-no-translate="true"`.
