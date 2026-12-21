# ADR-0004: Open-Core Model — Free Local Core & Server-Enforced Cloud Sync

- **Status**: Superseded by [ADR-0005](0005-free-and-open-source.md)
- **Date**: 2026-12-02

## Context

Because Uriel (`uriel-my-digital-assistant`) is a client-side PWA whose JavaScript executes in the user's browser, any purely client-side lockout (e.g., denying local Vault login after 30 days) can be bypassed via DevTools or local clock edits and erodes user trust in local data ownership.

## Decision

Adopt the **Obsidian / Open-Core** architecture:
1. **Local Core is Free Forever**: Users can create and unlock local AES-256-GCM encrypted **Vaults**, run local AI (`Ollama`, `llama.cpp`, `LM Studio`, `Unsloth Studio`), use **Voice Commands**, and manage all projects/habits/schedules without expiration or lockout.
2. **Cloud Sync License is Server-Enforced**: Multi-device encrypted **Vault** sync, live OAuth bridges, and scheduled push/email check-ins require an active 30-day **Trial Window** or paid **Cloud Sync License** (\$5/mo, \$50/yr, \$250 lifetime via PayPal), verified against server time and PayPal webhooks (`cloud/worker.ts`).
3. **Zero-Knowledge Preserved**: The cloud worker stores only encrypted `DSV-VAULT-V1` ciphertext; it never receives plaintext Vault state or encryption keys.

## Consequences

- **Positive**: High user trust, zero lock-in for local data, and real server-side enforcement for paid cloud features that cannot be bypassed by editing frontend JS.
- **Trade-off**: Requires deploying the lightweight stateless edge worker (`cloud/worker.ts`) to activate paid hosted Cloud Sync.
