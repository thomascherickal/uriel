# 0011 — AI engines use API keys only

Status: accepted (2026-12-23)

## Decision
- Every cloud AI provider is used only with an API key the user typed in (bring your own key). A cloud provider with no key gets the built-in offline engine and no network request. Local servers (Ollama, llama.cpp, LM Studio, Unsloth Studio) and Chrome's on-device AI need no key.
- The dev-server CLI bridge (`/api/ai-cli`, `vite-ai-cli.ts`) is deleted, so no code path starts a local program or reuses a logged-in app.
- The assistant's engine list shows "Auto" with the live Settings model, every OpenRouter model for the saved key, and other providers that have a key or run locally. Auto follows whatever model is chosen in Settings, immediately.
- `src/test/byok/` checks that all 16 providers start with an empty key, send nothing without one, use only the key typed, and that the source contains no child-process or CLI engine code.
