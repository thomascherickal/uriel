# Uriel — My Digital Assistant (`uriel`)

**Uriel is a free, open-source (MIT), local-first personal assistant PWA for deadlines, habits, focus sessions and weekly reviews, with a local email and PIN sign-in, an encrypted vault that stays on your device, 16 opt-in AI providers (cloud and local) and 108 MCP connectors.**

Every feature is free. There are no accounts on anyone's servers, no trials, no licence keys and no payments.

An installable, pure client-side Progressive Web App (PWA) featuring a wide 2-level **Project Explorer** with a **Single-Card Details Pane**, **108 MCP connectors** (auto-authorized for connected AI ecosystems), **16 opt-in AI providers** (all start disconnected: Claude, Gemini, ChatGPT, OpenRouter, OpenCode, Grok, DeepSeek, Mistral, Perplexity, Groq, Together AI, Cohere, plus local Ollama, llama.cpp, LM Studio and Unsloth Studio) with auto-populated latest model dropdowns, manual 10:00 AM Check-In & 4:00 PM Daily Review scheduling, customizable **Sleep Timer**, and Saturday progress reports.

## Key Capabilities

- **Private Sign-In**:
  - Email and an 8-digit PIN, checked on this device only. Several people can use one computer, each with their own encrypted folder.
  - At setup you get a random secret reset PIN to write down; it resets a forgotten PIN. Without your PIN and reset PIN, data cannot be recovered.
  - PINs stop casual access. Someone who copies your files could still try every 8-digit number with a script, so keep your computer's own login and disk encryption on.
- **Encrypted Local Vault & Reload-With-Permission**:
  - Everything is stored encrypted (AES-256). Disk exports and sync files are encrypted too. After sign-in, Uriel asks before reloading saved data.
- **6-Phase Universal Setup Wizard + 200 Role Presets**:
  - Combines structured 6-phase onboarding with 200 searchable role presets in 10 categories (creators, engineering, leadership & people, consultants, freelancers, academia, musicians, design, product & projects, sports), with multi-role selection.
  - Every role is customised by hand: two anchor projects with four milestones each, four weekly quotas, four timed daily habits, six time blocks, its own labels, accent and layout, six KPIs, five quick actions, five assistant prompts, a standing assistant instruction, daily rhythm and a wind-down checklist.
- **108-Connector MCP Hub**:
  - Each connector is labelled **Manual** (records you type) or **Live**. GitHub is live: it turns a repository's open issues into milestones and ticks off closed ones. A connector given an `http(s)` address is an MCP server whose tools you can list and run; the server must allow requests from the app (CORS).
  - Real-world connectors across 8 categories (AI products, workspace, engineering, cloud & business, DevOps & infra, data & AI, comms & design, business ops), shown as collapsible category trees with nested connector tables.
  - Products of a connected AI vendor are authorized automatically; nothing is granted to an AI that is not connected.
  - Per-tool permission consent, granular CRUD toggles, API keys kept only on your device, local CRUD explorer, and downloadable `antigravity-mcp-bridge.json`.
- **Easy to use**:
  - Greets you by first name. **Basic** mode (default) folds expert controls behind "Show advanced options"; **Advanced** shows everything. Switch in the top bar or Settings. Hover or focus any control for a 30+ word tip; the **Tips on/off** button beside the mode selector (or Settings) turns them off.
  - The left menu is always visible as an icon rail: the logo opens the whole menu, and each category icon opens only that category.
  - **Light** is the default theme; Dark is soft rather than near-black. All six themes are contrast-checked by tests (text 4.5:1, borders 3:1).
  - Timezone is filled in from your device. The bottom-left sidebar button steps through all six colour themes.
- **AI Assistant**:
  - Add an OpenRouter key in Settings (kept in your encrypted vault) and pick from every live OpenRouter model; the assistant then uses OpenRouter and knows your first name, date and local time.
  - The assistant's engine list has Auto (follows the model chosen in Settings), every OpenRouter model for your key, and your other providers. All AI use is by API keys you bring (no subscription logins, no CLI bridge); without a key Uriel uses its built-in offline engine.
  - Remembers the conversation (Clear chat erases it). Changes it proposes, or commands you type such as `focus 25`, wait for Approve or Dismiss. Where the browser offers it, Chrome's on-device AI can be chosen as the engine.
- **AI Supervisor Hub (Opt-In, No Defaults)**:
  - Every provider starts disconnected. Explicit per-provider consent, keys kept on your device, model dropdowns auto-populated from live provider endpoints with a verified fallback catalog, plus an offline deterministic supervisor engine.
- **Saturday Goal-Setting & Progress Reports**:
  - Weekly pillar adherence scoring, Saturday commitments ledger, and export to **Markdown (`.md`)**, **JSON (`.json`)**, and **Print / PDF**.
- **Autosave and Undo**:
  - Changes are saved a moment after you make them. `Ctrl/⌘ + Z` or the Undo button takes back up to 20 changes. If you skip the reload on start, autosave stays off until you press Save, so your saved vault is not overwritten.
- **Daily and Weekly Reset**:
  - Habit counters, time blocks and quotas reset when their day, week, fortnight or month ends, and the finished day is kept in history.
- **Today Planner**:
  - "Plan my day" on Manual Day Blocks fits your riskiest milestones and unfinished habits into free working time, around existing blocks, with breaks. If your day is already blocked out, it can plan inside the unlocked blocks instead. You choose what to add.
- **Streaks and Weekly Draft**:
  - Habit streaks (with one rest day in seven), a 12-week heatmap, and a Saturday review filled from the last 7 days.
- **Quick Capture**:
  - In the command palette: `log reading 20m`, or `add milestone Draft chapter 3 to Book by Friday`.
- **Repeating Milestones**:
  - Ticking off a milestone with a frequency queues the next one.
- **Journal and Search**:
  - A note per day, and one search box over projects, milestones, habits, blocks, reviews and notes.
- **Calendar Import**:
  - Load an `.ics` file to add today's meetings as locked blocks the planner works around. All-day events and complex repeat rules are skipped.
- **Focus Timer**:
  - The timer follows the clock, so a background tab loses no time. A finished sprint is credited, chimes, notifies you and starts the break.
- **Focus Insights**:
  - The Focus Cockpit charts the last 7 days of focus minutes and shows your session count, average distractions, top target and current daily streak.
- **Keyboard Shortcuts**:
  - `Ctrl/⌘ + K` opens the Command Palette, `Ctrl/⌘ + Shift + A` toggles the AI Assistant, and `?` shows the full shortcut list.
- **Your Data, Your Formats**:
  - Export a readable JSON copy of everything (API keys and tokens are always removed), or export every deadline and open milestone to any calendar app as an `.ics` file.
- **Installable Offline PWA**:
  - Includes `manifest.webmanifest`, service worker (`sw.js`), and responsive mobile/tablet/desktop Swiss Horology UI with Light & Dark mode switcher.

## Install on your devices

Every install works without the internet and keeps your data encrypted on the device, in one folder per user (`users/<id>/` with `account.json` and `vault.dsv`). Cloud AI providers still need a connection; local ones such as Ollama do not.

| Device | How to install | Where your data is |
|---|---|---|
| Windows | `.exe` or `.msi` installer | `%APPDATA%\\dev.uriel.assistant` |
| macOS | `.dmg` | `~/Library/Application Support/dev.uriel.assistant` |
| Linux | `.AppImage`, `.deb` or `.rpm` | `~/.local/share/dev.uriel.assistant` |
| Android | `.apk` | the app's private storage |
| iPhone and iPad | Open the hosted web version in Safari, then Share, then Add to Home Screen | Safari storage |

The **Installers** workflow builds these on GitHub: run it from the Actions tab, or push a `v*` tag to get them on a draft release. The installers are not signed with a paid certificate, so Windows and macOS warn on first run (on macOS, allow Uriel under System Settings, Privacy & Security). Each Android build is signed with a new temporary key, so export your data before installing a newer APK, because Android makes you remove the old app first.

### Sync between devices without the internet

1. On the first device, open Settings and choose **Export Sync File**. It holds no API keys or tokens.
2. Move the file by USB, Bluetooth, AirDrop or a shared folder.
3. On the second device, choose **Merge Another .dsv Disk File**. Ticked-off items and higher counts are kept, and that device's keys stay.
4. Repeat in the other direction so both match. An item deleted on one device can return from the other.

To build one yourself, install [Rust](https://rustup.rs) and the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/), then run `npm run app:build`.

## Local Development, Oxc Linting & Testing

```bash
npm install
npm run dev
npm run lint          # 100-line ceiling check + Oxc (oxlint) --deny-warnings
npm run test:coverage # Vitest + v8 100% coverage check
npm run build         # lint + tsc + vite build
npm run gaps          # scan for gaps and rewrite Next_Steps.md
npm run report:commit # run all gates and write Last_Commit_Report.md
```

The gap loop is: `npm run gaps`, fix the top item in `Next_Steps.md`, `npm run report:commit`, commit, repeat.

With the development server, each user's encrypted files are saved under `store/users/` (git-ignored), with an IndexedDB copy.

## Production Build

```bash
npm run build
npm run preview
```

## Cloud Sync Worker (`cloud/`)

`cloud/worker.ts` is a free, self-hostable, Cloudflare Workers-compatible, zero-knowledge sync endpoint. It stores only `DSV-VAULT-V1` ciphertext and has no plans, trials or payments. The app does not call it yet; the local Vault now uses the encrypted `URIEL-VAULT-V3` format, which the worker does not accept yet.

- `POST /v1/register` with `x-uriel-email` and `Authorization: Bearer <authKey>` creates an account. The auth key must be a random secret kept on the client, separate from any encryption key; the server stores only its SHA-256.
- `GET /v1/account` and `GET|PUT|DELETE /v1/vault` require the same two headers. `DELETE` erases your cloud copy.
- The only binding it needs is a KV namespace named `URIEL_KV`.

## Contributing

Contributions are welcome. See [contributing.md](contributing.md) for the workflow and [AGENTS.md](AGENTS.md) for the rules every change follows.

## License

Uriel is released under the [MIT License](LICENSE).
