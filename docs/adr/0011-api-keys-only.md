# 0011 — AI engines use API keys only

Status: accepted (2026-12-23)

## Decision
- Every cloud AI provider is used only with an API key the user typed in (bring your own key). A cloud provider with no key gets the built-in offline engine and no network request. Local servers (Ollama, llama.cpp, LM Studio, Unsloth Studio) and Chrome's on-device AI need no key.
- The dev-server CLI bridge (`/api/ai-cli`, `vite-ai-cli.ts`) is deleted, so no code path starts a local program or reuses a logged-in app.
- The assistant's engine list shows "Auto" with the live Settings model, every OpenRouter model for the saved key, and other providers that have a key or run locally. Auto follows whatever model is chosen in Settings, immediately.
- `src/test/byok/` checks that all 16 providers start with an empty key, send nothing without one, use only the key typed, and that the source contains no child-process or CLI engine code.

## Update (same day)
- Typing an API key (or a local endpoint) connects that AI at once; there is no permission checkbox. `isConnected` (`src/lib/ai/byok.ts`) means a key is present or a local server was switched on.
- Setup step "AI & Persona" shows one API key box per cloud AI and one endpoint box per local model (`AiKeyFields`, `services/aiSetup.ts`), with a note that subscription logins are never used because using a subscription outside its own app can get the account banned.
- When a provider call fails the assistant says why and what to check, instead of silently showing the offline answer.
- Selected buttons take their text colour from theme tokens; a test rejects hard-coded near-black text colours.
