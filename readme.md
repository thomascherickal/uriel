# Uriel — My Digital Assistant (`uriel-my-digital-assistant`)

An encrypted, installable, pure client-side Progressive Web App (PWA) featuring a wide 2-level **Project Explorer** with a **Single-Card Details Pane**, **108 MCP connectors** (auto-authorized for connected AI ecosystems), **13 AI providers** (**Claude & Gemini** dual defaults + OpenRouter, OpenCode, ChatGPT, Grok, DeepSeek, Mistral, Perplexity, Groq, Together AI, Cohere, Ollama) with auto-populated latest model dropdowns, manual 10:00 AM Check-In & 4:00 PM Daily Review scheduling, customizable **Sleep Timer**, and Saturday progress reports.

## Key Capabilities

- **Zero-Knowledge Security & Paid Login Gate**:
  - Passwords are never stored in plaintext — verified locally via **PBKDF2-SHA256 (310,000 iterations)** with per-account random 16-byte salts.
  - **PayPal Checkout & License Key Activation** (`DS-PRO-XXXX-XXXX` / `DS-ENT-XXXX-XXXX`) for worldwide onboarding alongside a pre-unlocked owner account.
- **Encrypted Disk Persistence & Reload-With-Permission**:
  - Full state encrypted via **Web Crypto AES-256-GCM** (random 12-byte IV + 16-byte salt).
  - Explicit **Vault Reload Permission** modal on every load before decrypting IndexedDB or `.dsv` disk vault files.
  - Every screen includes a dedicated **Save Screen / Load Screen / Reset / Save .dsv to Disk / Load .dsv** persistence bar.
- **6-Phase Universal Setup Wizard + 30 Role Presets**:
  - Combines structured 6-phase onboarding with 30 searchable, category-filtered role preset templates (*Polymath Creator, Book Author, Indie Hacker, Systems & AI Engineer, Musician, Executive, Technical Content Creator, Social Media Manager, Cybersecurity Specialist, DevOps Engineer, CTO, CEO, CIO, CAIO, CFO, YouTuber, Social Media Influencer, Music Teacher, Forward Deployed Engineer, AI Consultant, Generative AI Consultant, Freelancer, Consultant, Research Scientist, PhD Scholar, School Student, UG Student, PG Student, Research Scholar, and Custom*).
- **32 Antigravity MCP Tools CRUD Hub**:
  - Covers Gmail, Notion, Google Drive/Docs/Sheets/Slides/Calendar, Obsidian, GitHub, Linear, Jira, Confluence, Vercel, Cloudflare, Sentry, Playwright, Supabase, Firebase, PostgreSQL, Datadog, Brave Search, Slack, Discord, Social Queue, Canva, Figma, YouTube, PayPal, Stripe, Todoist, Asana, and Airtable.
  - Per-tool permission consent, granular CRUD toggles, encrypted API key storage, local encrypted CRUD explorer, and downloadable `antigravity-mcp-bridge.json`.
- **AI Supervisor Hub (Claude & Gemini Dual Defaults)**:
  - Explicit per-provider consent, encrypted key storage, live browser-direct API calls (Claude, Gemini, OpenAI, Grok, Perplexity, Mistral, Ollama), plus an offline deterministic supervisor engine.
- **Saturday Goal-Setting & Progress Reports**:
  - Weekly pillar adherence scoring, Saturday commitments ledger, and export to **Markdown (`.md`)**, **JSON (`.json`)**, and **Print / PDF**.
- **Installable Offline PWA**:
  - Includes `manifest.webmanifest`, service worker (`sw.js`), and responsive mobile/tablet/desktop Swiss Horology UI with Light & Dark mode switcher.

## Local Development, Oxc Linting & Testing

```bash
npm install
npm run dev
npm run lint          # Oxc (oxlint) Rust linter — 194 rules, --deny-warnings
npm run test:coverage # Vitest + v8 100% coverage check
```

Encrypted data persists by default to `store/vault.dsv` (via the Vite vault middleware + IndexedDB backup).

## Production Build

```bash
npm run build
npm run preview
```
