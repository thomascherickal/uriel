# ADR 0008: Local PIN sign-in and encrypted folders per user

Replaces the "no sign-in" and "plain local vault" decisions of ADR-0006.

## Decision
- Users sign in with an email and a 4-digit PIN, on the device only.
- Each user has a random AES-256 data key, stored twice: wrapped by the PIN and by a recovery code (PBKDF2-SHA256, 310,000 rounds).
- Files live in `users/<hash of email>/`. The email, PIN and code are never written in readable form.
- The app cannot send mail itself, so the recovery code is offered as a draft in the user's own mail app.
- Data from earlier versions moves into the first user's folder; plain copies are deleted after a successful read-back.

## Consequences
- A 4-digit PIN has 10,000 values. Someone holding a copy of the files can try them all. The cool-down only slows guessing inside the app.
- Losing both PIN and recovery code loses the data.
- Explicit exports meant for other programs (calendar `.ics`, JSON, standalone HTML) stay readable.
- The browser version keeps folders only when served by the local server; otherwise the files live in browser storage.
