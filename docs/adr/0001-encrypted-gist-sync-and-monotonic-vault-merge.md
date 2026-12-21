---
status: accepted (encryption of the local Vault and Gist copy is superseded by ADR-0006; monotonic merge still applies)
date: 2026-12-01
---

# Encrypted Private Gist Sync with Monotonic Vault Merge

Digital Supervisor is a pure client-side, zero-knowledge PWA with no custom backend database, yet users edit their goals offline across phone, tablet, and desktop. We decided to store only the AES-256-GCM encrypted `DSV-VAULT-V1` envelope in a user-owned private GitHub Gist (alongside local `.dsv` file import/export) and combine diverging copies via a deterministic monotonic union-by-ID merge rather than last-write-wins.

## Considered Options

- **Custom backend database (Firebase/Postgres)**: Rejected to preserve zero-knowledge client-side ownership and zero recurring server hosting cost.
- **Last-write-wins sync**: Rejected because offline habit logs (e.g., skips logged on phone while editing book milestones on desktop) would silently overwrite each other.
- **Encrypted private Gist + monotonic union merge (Chosen)**: Keeps ciphertext-only cloud transport while guaranteeing completed milestones, focus sessions, and higher habit counts are never lost.

## Consequences

- Merging is deterministic, offline-testable, and safe across any number of devices.
- Intentional un-checking of a previously completed milestone must be performed after syncing, since monotonic merge favors `done: true` when merging two diverging offline states.
