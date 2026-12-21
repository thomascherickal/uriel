# ADR-0003: AI Assistant Routing, Local AI Providers, and Guarded Voice Commands

- **Status**: Accepted (the trial window and licence activation parts are superseded by [ADR-0005](0005-free-and-open-source.md))
- **Date**: 2026-12-02

## Context

Uriel (`uriel-my-digital-assistant`) is a pure client-side PWA with an encrypted zero-knowledge **Vault** (`DSV-VAULT-V1`). Users want:
1. **In-context AI Q&A** (**AI Assistant**) using either their configured AI API keys, local inference servers (**Ollama**, **llama.cpp**, **LM Studio**, **Unsloth Studio**), or locally authenticated AI CLIs (`claude`, `gemini`, `codex`) when running locally.
2. **Voice Dictation and Voice Commands** without adding heavy speech-to-text runtime dependencies or risking unintended Vault mutations from misheard speech.
3. A **14-day Trial Window** before requiring PayPal license activation, with access denied on Day 15.

## Decision

1. **Hybrid AI Routing**:
   - Cloud BYOK providers and local OpenAI-compatible servers (`llama.cpp` on `:8080`, `LM Studio` on `:1234`, `Unsloth Studio` on `:8888`, plus `Ollama` on `:11434`) are called directly from the browser with optional Bearer auth and auto-populated `/v1/models` dropdowns.
   - A dev-only Vite middleware endpoint (`/api/ai-cli` in `vite-vault-handlers.ts`) invokes locally installed CLIs (`claude`, `gemini`, `codex`) via `execFile` (no shell interpolation) when selected in the AI Assistant.
   - If no live provider or CLI is reachable, the AI Assistant gracefully falls back to the local deterministic context engine.

2. **Guarded Voice Command Pipeline**:
   - Uses the browser's built-in **Web Speech API** (`SpeechRecognition` / `webkitSpeechRecognition`) with graceful unsupported-browser fallback.
   - Inline dictation mic buttons transcribe directly into focused inputs.
   - Global **Voice Commands** route through the deterministic **Command Action** parser first: navigation executes immediately, state mutations require a 1-click confirmation bar, and natural-language questions route to the **AI Assistant**.

3. **14-Day Trial Window**:
   - New local accounts can start a 14-day **Trial Window** (`trialStartedAt` stored on `AuthRecord`) without upfront payment.
   - On Day 15 (`elapsed >= 14 days`), login is denied until PayPal license activation completes. Owner accounts remain permanently licensed.

## Consequences

- **Positive**: Zero external speech SDK dependencies, full local-first AI privacy (llama.cpp, LM Studio, Unsloth Studio), and safe voice-driven mutations.
- **Trade-off**: The local CLI bridge (`/api/ai-cli`) only operates when running locally via `npm run dev`; hosted static PWA builds use BYOK cloud APIs, local HTTP servers, or deterministic fallback.
