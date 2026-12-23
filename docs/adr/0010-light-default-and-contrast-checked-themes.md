# 0010 — Light is the default theme, and every theme is contrast-checked

Status: accepted (2026-12-23)

## Context
New users started in Dark, and the old Light theme used muddy grey backgrounds (`#d9dde3`) whose accent colours fell well under WCAG AA. Dark was close to black with bright white text, which is harsh on the eyes.

## Decision
- Light is the default theme everywhere (`detectPreferredTheme`, `index.html`, the PWA manifest). Users can still choose any of the six themes and the choice is saved in the vault.
- Light now has a bright page (`#f5f6f8`) on white cards. Dark uses soft slate (`#171c26`) with off-white text and gentler accents.
- Every theme defines `--border-control` (3:1 against its backgrounds) for inputs, buttons and the rail, and a stronger `--border-strong` for selected items.
- Role accent palettes have a dark-theme and a light-theme variant (`accents.css`, `accentsLight.css`).
- `src/test/themes/themeContrast.test.ts` reads the real CSS and fails when any of these drops under the limit: text 4.5:1 on all four backgrounds, accent text and pills 4.5:1, button text 4.5:1 (also when hovered), borders 3:1, for every theme and every accent palette.

## Consequences
Changing a colour token without keeping the ratios fails the test suite. Techno and Artistic keep their neon and violet look, with brighter secondary text.
