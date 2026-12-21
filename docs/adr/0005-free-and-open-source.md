# ADR-0005: Free and Open Source, No Paid Tiers

- **Status**: Accepted
- **Date**: 2026-12-21
- **Supersedes**: [ADR-0004](0004-open-core-local-free-paid-cloud-sync.md)
- **Amended by**: [ADR-0006](0006-splash-screen-and-plain-local-vault.md), which removes the local profile password

## Context

ADR-0004 kept the Local Core free but charged for Cloud Sync through PayPal, with licence keys, a 30-day trial and a pre-unlocked owner account. The owner decided to make Uriel completely free and open source.

## Decision

1. Uriel is licensed under MIT. Every feature is free, with no trials, licence keys, plans or payments.
2. Sign-in uses local profiles only. A profile (name, email, salted PBKDF2 password hash) is created on the device and never sent anywhere. There is no built-in owner account; `npm run dev` uses a dev-only profile that is never saved.
3. The Cloud Sync worker (`cloud/worker.ts`) is free and self-hostable. It keeps the zero-knowledge design (ciphertext only, per-account auth key) and drops PayPal webhooks, trials and the 402 response. Users can delete their cloud copy.

## Consequences

- **Positive**: Anyone can use, audit, fork and self-host Uriel. The code is simpler, with no payment secrets to manage.
- **Trade-off**: There is no revenue path in the code. Hosting a shared sync worker is up to whoever deploys it.
- Old vaults and saved profiles still load: extra fields such as `tier`, `licenseKey` and `paypalConfig` are ignored.
