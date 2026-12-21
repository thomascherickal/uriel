# Uriel — My Digital Assistant (`uriel-my-digital-assistant`)

An encrypted, installable, pure client-side Progressive Web App (PWA) featuring a wide 2-level **Project Explorer** with a **Single-Card Details Pane**, **108 MCP connectors** (auto-authorized for connected AI ecosystems), **16 opt-in AI providers** (all start disconnected: Claude, Gemini, ChatGPT, OpenRouter, OpenCode, Grok, DeepSeek, Mistral, Perplexity, Groq, Together AI, Cohere, plus local Ollama, llama.cpp, LM Studio and Unsloth Studio) with auto-populated latest model dropdowns, manual 10:00 AM Check-In & 4:00 PM Daily Review scheduling, customizable **Sleep Timer**, and Saturday progress reports.

## Key Capabilities

- **Zero-Knowledge Security & Paid Login Gate**:
  - Passwords are never stored in plaintext — verified locally via **PBKDF2-SHA256 (310,000 iterations)** with per-account random 16-byte salts.
  - **PayPal Checkout & License Key Activation** (`DS-PRO-XXXX-XXXX` / `DS-ENT-XXXX-XXXX`) for worldwide onboarding alongside a pre-unlocked owner account.
- **Encrypted Disk Persistence & Reload-With-Permission**:
  - Full state encrypted via **Web Crypto AES-256-GCM** (random 12-byte IV + 16-byte salt).
  - Explicit **Vault Reload Permission** modal on every load before decrypting IndexedDB or `.dsv` disk vault files.
  - Every screen includes a dedicated **Save Screen / Load Screen / Reset / Save .dsv to Disk / Load .dsv** persistence bar.
- **6-Phase Universal Setup Wizard + 250 Role Presets**:
  - Combines structured 6-phase onboarding with 250 searchable role preset templates across 25 categories (creators, engineering, leadership, academia, healthcare, finance, music, legal, nonprofit and more), with multi-role selection.
- **108-Connector MCP Hub**:
  - Real-world connectors across 8 categories (AI products, workspace, engineering, cloud & business, DevOps & infra, data & AI, comms & design, business ops), shown as collapsible category trees with nested connector tables.
  - Products of a connected AI vendor are authorized automatically; nothing is granted to an AI that is not connected.
  - Per-tool permission consent, granular CRUD toggles, encrypted API key storage, local encrypted CRUD explorer, and downloadable `antigravity-mcp-bridge.json`.
- **AI Supervisor Hub (Opt-In, No Defaults)**:
  - Every provider starts disconnected. Explicit per-provider consent, encrypted key storage, model dropdowns auto-populated from live provider endpoints with a verified fallback catalog, plus an offline deterministic supervisor engine.
- **Saturday Goal-Setting & Progress Reports**:
  - Weekly pillar adherence scoring, Saturday commitments ledger, and export to **Markdown (`.md`)**, **JSON (`.json`)**, and **Print / PDF**.
- **Installable Offline PWA**:
  - Includes `manifest.webmanifest`, service worker (`sw.js`), and responsive mobile/tablet/desktop Swiss Horology UI with Light & Dark mode switcher.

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

Encrypted data persists by default to `store/vault.dsv` (via the Vite vault middleware + IndexedDB backup).

## Production Build

```bash
npm run build
npm run preview
```

## Cloud Sync Worker (`cloud/`)

`cloud/worker.ts` is a Cloudflare Workers-compatible, zero-knowledge sync endpoint. It stores only `DSV-VAULT-V1` ciphertext.

- `POST /v1/register` with `x-uriel-email` and `Authorization: Bearer <authKey>` creates an account and starts the 30-day trial. The auth key must be derived on the client separately from the Vault encryption key; the server stores only its SHA-256.
- `GET /v1/entitlement` and `GET|PUT /v1/vault` require the same two headers.
- `POST /webhook/paypal` is verified with PayPal's `verify-webhook-signature` API. Checkout must set `custom_id` to `<plan>:<email>` (`monthly`, `annual` or `lifetime`).
- Secrets: `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_WEBHOOK_ID`, optional `PAYPAL_API_BASE` (sandbox), and a KV binding `URIEL_KV`.
