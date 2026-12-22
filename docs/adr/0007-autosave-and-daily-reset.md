# 7. Autosave, undo and daily reset with history

Status: accepted

## Context

Changes were kept only when the user pressed Save, and habit and quota counters never reset.

## Decision

- Every edit is saved to the local Vault after a short pause, and at once when the page is hidden.
- Autosave stays off after "Skip Reload" until the user presses Save, so a saved Vault is never replaced silently.
- The last 20 edits can be undone. Loading a Vault clears that history.
- Counters carry the day they belong to (`progressDay`). When their period ends they are recorded in `history` and reset.
- Vault Merge first brings both copies to the later day, so an old count cannot replace today's.

## Consequences

Vaults grow by one small record per active day, capped at 400 records. Two open tabs can overwrite each other's edits.
