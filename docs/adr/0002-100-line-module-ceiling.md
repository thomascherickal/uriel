---
status: accepted
date: 2026-12-01
---

# Enforce a Strict 100-Line Ceiling on All Code and Style Files

To keep Digital Supervisor maximally modular, readable, and easy to test in isolation, every `.js`, `.mjs`, `.ts`, `.tsx`, and `.css` file in the repository is capped at 100 lines (`.md` and `.html` files are exempt). An automated check (`scripts/check-line-limits.mjs`) runs as part of `npm run lint` and `npm run build` so regressions fail immediately.

## Considered Options

- **Soft guideline without tooling**: Rejected because files inevitably drift past 100 lines during feature work.
- **Limit only `src/` production files**: Rejected because sprawling test files and stylesheets also harm maintainability.
- **Automated <=100-line gate across all JS/TS/TSX/CSS files (Chosen)**: Forces cohesive single-responsibility modules and fine-grained unit tests.

## Consequences

- Every domain area is organized into small, focused folders with thin barrel `index.ts` re-exports so external imports stay clean.
- Large data catalogs (30 role presets, 32 MCP tools) are split by category into compact data modules.
