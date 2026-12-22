# AGENTS.md — Uriel (`uriel-my-digital-assistant`) Engineering & Product Rules

This document codifies all mandatory engineering, architecture, security, UX, and testing rules for the **Uriel — My Digital Assistant** (`uriel-my-digital-assistant`) repository. Every contributor and AI coding agent MUST follow these rules without exception.

---

## 1. Runtime & Toolchain
- **Node.js**: Requires Node `>= 20.19.0` (pinned to `v24.19.0` in `.nvmrc`). When running commands from non-login shells, ensure Node `v24.19.0` is on `PATH`.
- **Stack**: Pure client-side installable PWA built with React 19, TypeScript 7, Vite 8 (Rolldown/Oxc), Oxlint (`--deny-warnings`), and Vitest 5 (`@vitest/coverage-v8`).
- **Clean Separation**: Keep HTML (`index.html`), CSS (`src/styles/*.css`), pure domain services (`src/services/`, `src/lib/`), data catalogs (`src/data/`), hooks (`src/hooks/`), and React UI components (`src/components/`) cleanly decoupled.

---

## 2. Strict `<= 100`-Line Module Ceiling — Source & Test Files (ADR-0002)
- Every `.js`, `.mjs`, `.ts`, `.tsx`, and `.css` file in the repository — **including all test files** (`src/test/**/*.ts`, `src/test/**/*.tsx`, `*.test.*`, `*.spec.*`) — MUST be **at most 100 lines (`< 101` LOC)**.
- Exempt file types: `.md`, `.html`, `.svg`, `.json`, `.webmanifest`.
- Enforced automatically by `scripts/check-line-limits.mjs` inside `npm run check:lines`, `npm run lint`, and `npm run build`.
- Split responsibilities into cohesive single-purpose source or test modules (and barrel re-exports) whenever any file approaches 100 lines.

---

## 3. 100% Test Coverage, `<= 100`-Line Test Files & Zero-Warning Lint Mandate
- **Coverage**: `npm run test:coverage` MUST pass with **100% Statements, 100% Branches, 100% Functions, and 100% Lines** across all covered modules.
- **Test File Size Ceiling**: Every test file in `src/test/` MUST be **at most 100 lines (`< 101` LOC)**. Split broad suites into focused per-feature test files instead of growing monolithic test files.
- **Test-with-Feature**: Every new feature, service, or UI workflow MUST include unit/component tests in `src/test/`. Never disable coverage thresholds or skip failing tests.
- **Oxc Lint**: `npm run lint` (`check-line-limits.mjs` + `oxlint --deny-warnings`) MUST pass with **0 warnings and 0 errors**.

---

## 4. Security & Vault Persistence (ADR-0001, ADR-0006)
- **Zero Committed Secrets**: NEVER commit passwords, API keys, GitHub tokens, or secrets in any source file, fixture, test, or Git history, and never upload them: Gist sync strips them first (`withoutSecrets` in `src/lib/vaultFormat.ts`).
- **Free & Open Source (ADR-0005)**: Uriel is MIT-licensed and completely free. NEVER add paywalls, trials, licence keys, payment providers, telemetry or a built-in owner account.
- **Local PIN Sign-In (ADR-0008)**: Every user signs in with their email and an 8-digit PIN that they choose on first run (`src/components/auth/`, `src/lib/accounts/`). There is NEVER a Google or cloud sign-in. A forgotten PIN is reset with a random 8-digit secret reset PIN, different for every user and shown once. Uriel never sends email.
- **Encrypted Local Vault (ADR-0008)**: Nothing is stored unencrypted. Each user has a folder `users/<hash of email>/` with `account.json` (wrapped keys) and `vault.dsv` (`URIEL-VAULT-V3`, AES-256-GCM), mirrored in IndexedDB. Disk exports, sync files and Gist copies are encrypted too. Older `URIEL-VAULT-V2` and `DSV-VAULT-V1` files must still open, and plain copies are deleted once the encrypted copy has been read back.
- **Explicit Reload Permission**: After the splash screen, always prompt the user for explicit permission before restoring persisted vault state.
- **Monotonic Vault Merge**: Cross-device private GitHub Gist sync and local `.dsv` merges MUST use conflict-free monotonic union-by-ID merging (`src/services/vaultMerge.ts`) — never silently overwrite completed milestones, higher habit progress, focus sessions, or Saturday reviews.

---

## 5. AI Engines, Current Model Catalog & Auto-Populated Dropdowns
- **Default AIs to None (Opt-In)**: All AI providers start disconnected (`isDefault: false`, `permissionGranted: false`). Never auto-connect or default-enable Claude, Gemini, or any other provider on fresh state or preset application.
- **16 AI Providers**: Maintain all 16 cloud and local AI providers (Claude, Gemini, ChatGPT, OpenRouter, OpenCode, Grok, DeepSeek, Mistral, Perplexity, Groq, Together AI, Cohere, Ollama, llama.cpp, LM Studio, and Unsloth Studio).
- **Always Use Current Model Names**: Retrieve and reference the latest official model IDs via search — never leave retired/legacy model IDs as defaults.
- **Auto-Populated Model Dropdowns**: Model selection in the AI Hub MUST use `<select>` dropdowns that auto-populate on every load from live provider model endpoints with graceful merge/fallback to the verified latest catalog (`src/lib/ai/modelCatalog.ts`).

---

## 6. MCP Hub, 100+ Connectors & Connected AI Permissions
- **100+ Connectors**: Maintain `100+` real-world MCP connectors (`108` currently) modularized under `src/data/mcp/`.
- **Connected AI Permissions**: Automatically grant MCP permissions and enable all ecosystem products for every connected AI service (e.g., when **Claude** and **Gemini** are connected, all Claude products and all Gemini/Google products are automatically authorized via `src/services/mcpPermissions.ts`).
- **Nested Trees + Nested Tables**: Render the MCP Hub as collapsible category tree nodes (`TreeNodeCard`) containing structured connector tables (`McpCategoryTable`) with expandable inline record sub-tables and a detail CRUD inspector.

---

## 7. Manual Scheduling, Timing Controls & Sleep Timer
- **Manual Day-Time Scheduling (No Google Calendar Dependency)**: Users MUST be able to manually configure exact `HH:MM` day times and add/edit/delete daily time blocks locally without relying on Google Calendar.
- **Default Governance Times**:
  - **Daily Check-In**: `10:00` (10:00 AM) by default.
  - **Daily Review**: `16:00` (4:00 PM) by default.
- **Universal Timing/Frequency/Limit Editing**: Every planned Anchor Project, Milestone, Weekly Quota, Daily Habit, and Time Block MUST support inline editing of its timing, frequency cadence, and limits.
- **Sleep Timer Tab**: Provide a dedicated `sleep` tab (`SleepTimerView.tsx`, `src/services/sleepTimer.ts`) with customizable bedtime start/end times (`22:30`–`06:30` default, supporting overnight and daytime windows), gentle reminder interval, snooze duration, reminder style, optional gentle UI dimming, custom message, wind-down checklist, and live gentle reminder banner.

---

## 8. UI Hierarchy, Theme-Reactive Compass Icon & Decluttering
- **Compass Icon Everywhere**:
  - Use the 512×512 horological compass SVGs: `public/icons/icon-dark.svg` (black + gold, **default**) and `public/icons/icon-light.svg` (grey + crimson red + black with crisp white compass background).
  - Keep favicon (`<link rel="icon">`), Apple touch icon, PWA manifest, top-left sidebar corner, topbar, login hero, and Sleep Timer header synced to the active theme (`BrandCompassIcon.tsx`).
- **Decluttered Tree Hierarchy**:
  - Group sidebar navigation under collapsible parent sections (`src/components/shell/navHierarchy.tsx`).
  - Organize dense dashboard and goal views into collapsible 3-level `TreeNodeCard` trees (Topic Card → Sub-Card → Sub-Sub-Card) rather than flat cluttered grids.

---

## 9. Documentation, Naming & Ubiquitous Language
- **Markdown Naming**: Name all `.md` files in lowercase `kebab-case` (e.g., `readme.md`, `0001-encrypted-gist-sync-and-monotonic-vault-merge.md`), except tool-required uppercase filenames (`AGENTS.md`, `CONTEXT.md`, `GEMINI.md`, `CLAUDE.md`, `SKILL.md`) and the two generated gap-loop reports (`Next_Steps.md`, `Last_Commit_Report.md`).
- **Domain Vocabulary**: Use the canonical terms defined in `CONTEXT.md` (*Anchor Project*, *Milestone*, *Weekly Quota*, *Daily Habit*, *Time Block*, *Focus Session*, *Slippage*, *Command Action*, *Vault*, *Sync Target*, *Vault Merge*).
- **ADRs**: Record significant architectural decisions under `docs/adr/`.

---

## 10. Mandatory Pre-Completion Verification
Before finishing any task, run and confirm all three gates pass with zero errors:
```bash
npm run lint
npm run test:coverage
npm run build
```

## 11. Gap Loop & Commit Report
- `npm run gaps` scans the repository against these rules and rewrites `Next_Steps.md` with every open gap, most important first.
- `npm run report:commit` runs all three gates and writes `Last_Commit_Report.md` (changed files, gate results, open gaps). Run it before every commit and commit the report with the change.
- Work the loop: run `npm run gaps`, fix the top item, run `npm run report:commit`, commit, repeat until `Next_Steps.md` is empty.
