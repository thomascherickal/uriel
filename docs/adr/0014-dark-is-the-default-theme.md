# 0014 — Dark is the default theme

Status: accepted (2026-12-26). Supersedes the default choice in ADR-0010.

## Decision
- New users start in Dark (`detectPreferredTheme`, `index.html`, PWA `theme_color`). All six themes stay available and the choice is saved in the vault.
- The contrast rules of ADR-0010 are unchanged and still enforced by `themeContrast.test.ts`.
