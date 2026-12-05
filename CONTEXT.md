# Uriel — My Digital Assistant (`uriel-my-digital-assistant`)

Personal and universal goal-supervision domain that tracks hard deadlines, recurring commitments, daily execution blocks, encrypted vaults, and AI/MCP orchestration.

## Language

### Planning & Execution

**Anchor Project**:
A bounded body of work governed by a hard deadline and decomposed into ordered Milestones.
_Avoid_: Goal bucket, epic, initiative

**Milestone**:
A verifiable deliverable inside an Anchor Project with a due date, optional scheduled time, frequency, and time limit.
_Avoid_: Subtask, todo, checkpoint

**Weekly Quota**:
A recurring numerical output commitment (such as apps or articles shipped) evaluated and reset across a weekly cadence.
_Avoid_: Target, KPI, counter

**Daily Habit**:
A non-negotiable daily practice or conditioning target with an optional locked clock time and cap.
_Avoid_: Routine, chore, streak item

**Time Block**:
A planned clock-time reservation on the daily Command Rail, optionally locked against rescheduling.
_Avoid_: Calendar slot, focus session, appointment

**Focus Session**:
An executed, timed deep-work sprint linked to an Anchor Project, Milestone, or Daily Habit that automatically credits elapsed effort upon completion and records distractions.
_Avoid_: Pomodoro, timer run, time block

**Slippage**:
The risk state (`on-track`, `amber`, `red`) of an Anchor Project determined by overdue Milestones or a required pace exceeding remaining calendar runway.
_Avoid_: Delay, lateness, lag

**Command Action**:
A deterministic, previewable user intent parsed from the Command Palette (`Cmd+K` / `Ctrl+K`) that mutates goals, habits, or navigation without requiring network access.
_Avoid_: Slash command, shortcut, macro

**AI Assistant**:
An in-context, multi-turn Q&A drawer accessible from any view (and via Command Palette fallback) that injects the active view, selected entity, and live Vault state into prompts routed through configured cloud APIs, local AI servers, or the local CLI bridge.
_Avoid_: Chatbot, copilot, context assistant

**Voice Command**:
A spoken user intent captured via the Web Speech API that routes through the deterministic Command Action parser (auto-executing safe navigation, confirming state mutations) and falls back to the AI Assistant for natural-language questions.
_Avoid_: Voice macro, speech shortcut, voice assistant

### Persistence & Sync

**Vault**:
An AES-256-GCM encrypted `DSV-VAULT-V1` snapshot of a user's complete supervisor state, persisted to `store/vault.dsv`, browser IndexedDB, or a disk `.dsv` file.
_Avoid_: Backup, dump, database

**Sync Target**:
A remote zero-knowledge storage endpoint (such as a private GitHub Gist) that stores only the encrypted Vault ciphertext, never plaintext data or encryption keys.
_Avoid_: Cloud database, remote server

**Vault Merge**:
A conflict-free combination of two decrypted Vaults that unions records by identifier and preserves monotonic progress (completed Milestones, higher daily habit counts, and all Focus Sessions and Saturday Reviews).
_Avoid_: Overwrite, sync conflict, diff

### Licensing & Access

**Local Core**:
The full local-first Uriel application (encrypted Vault, Planning, Habits, Sleep Timer, Local AI, Voice Commands, and AI Assistant), permanently free with zero lockout.
_Avoid_: Free tier, limited version

**Cloud Sync License**:
An optional paid add-on (\$5/mo, \$50/yr, or \$250 lifetime via PayPal, with a 30-day Cloud Trial Window) that unlocks server-enforced encrypted multi-device Vault sync, live OAuth connectors, and scheduled notifications.
_Avoid_: Paywall, app license

**Trial Window**:
A 30-day evaluation period for Cloud Sync features starting on account creation, after which Cloud Sync endpoints require PayPal license activation while Local Core remains permanently unlocked.
_Avoid_: Local lockout, hard lock



