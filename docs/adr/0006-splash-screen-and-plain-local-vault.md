---
status: accepted
date: 2026-12-21
supersedes: the password and encryption parts of ADR-0001 and ADR-0005
---

# Splash Screen and a Plain Local Vault

## Context

Uriel opened on a sign-in screen. The profile password did two jobs: it unlocked the app, and it was the key that encrypted the Vault with AES-256-GCM. Thomas asked to remove the password gate and keep a splash screen instead. Without a password there is no key to encrypt with, so he was asked how the Vault should be stored, and chose to store it unencrypted.

## Decision

1. **Splash screen, no sign-in.** Uriel opens on a splash screen (`SplashScreen.tsx`) with generated artwork: `public/splash/splash-dark.svg` (gold compass over a night sky) for the dark theme and `public/splash/splash-light.svg` (crimson compass over a dawn sky) for the light theme. It moves on after 2.6 seconds, or on a tap, Enter or Space. There are no profiles to create and no passwords.
2. **Plain local Vault.** The Vault is saved as readable JSON in the `URIEL-VAULT-V2` format (`src/lib/vaultFormat.ts`) to `store/vault.dsv`, IndexedDB and `.dsv` files. `store/vault.dsv` stays git-ignored, and only `store/vault.skeleton.dsv` is committed.
3. **Permission before reload stays.** Uriel still asks before reloading a saved Vault.
4. **Older vaults still open.** A `DSV-VAULT-V1` Vault from an older version is opened once with its old password, then saved again as `URIEL-VAULT-V2`. Browser vaults saved under an older profile's email are found too.
5. **Secrets never leave the device.** Gist sync pushes a copy with every AI key, MCP key and GitHub token emptied, and a pull keeps the keys this device already has (`withoutSecrets`, `keepLocalSecrets`).
6. **Cloud Sync worker stays encrypted-only.** `cloud/worker.ts` still accepts only `DSV-VAULT-V1` ciphertext, because it would hold data for many people. A future Cloud Sync client must encrypt before uploading.

## Consequences

- Anyone who can use this device's browser, or read `store/vault.dsv`, can read the Vault, including API keys. Users who share a device should rely on their operating system account for privacy.
- Opening Uriel is faster, and there is no password to forget.
- `npm run dev` uses a fixed developer profile and can still open a developer Vault saved with the old dev password.
