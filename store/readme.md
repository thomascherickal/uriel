# store/

- `vault.skeleton.dsv` is committed. It contains no user data and no ciphertext, and it starts new users on a fresh 6-Phase Setup.
- `vault.dsv` is your personalized, AES-256-GCM encrypted Vault. The dev server creates it from the skeleton on first run. It is git-ignored and must never be committed.
- Back up `vault.dsv` (or use **Save .dsv to Disk**) before moving machines.
