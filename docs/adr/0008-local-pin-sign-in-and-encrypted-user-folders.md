# ADR 0008: Local PIN sign-in and encrypted folders per user

Replaces the "no sign-in" and "plain local vault" decisions of ADR-0006.

## Decision
- Users sign in with an email and an 8-digit PIN, on the device only.
- Each user has a random AES-256 data key, stored twice: wrapped by the PIN and by a random 8-digit reset PIN that is unique among the device's users (PBKDF2-SHA256, 310,000 rounds).
- Files live in `users/<hash of email>/`. The email, PIN and reset PIN are never written in readable form.
- The reset PIN is shown once to write down. Nothing is emailed.
- Data from earlier versions moves into the first user's folder; plain copies are deleted after a successful read-back.

## Consequences
- An 8-digit number has 100 million values. Someone holding a copy of the files can try them all with enough computing time, for either PIN. The cool-down only slows guessing inside the app.
- Losing both PIN and reset PIN loses the data.
- Explicit exports meant for other programs (calendar `.ics`, JSON, standalone HTML) stay readable.
- The browser version keeps folders only when served by the local server; otherwise the files live in browser storage.
