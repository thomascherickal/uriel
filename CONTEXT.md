# Uriel — My Digital Assistant (`uriel-my-digital-assistant`)

Personal and universal goal-supervision domain that tracks hard deadlines, recurring commitments, daily execution blocks, local vaults, and AI/MCP orchestration.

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
An encrypted (`URIEL-VAULT-V3`, AES-256-GCM) snapshot of one user's complete supervisor state, kept in that user's folder (`users/<id>/vault.dsv`), mirrored in browser IndexedDB, or saved as a `.dsv` disk file. Older `URIEL-VAULT-V2` and `DSV-VAULT-V1` files still open.
_Avoid_: Backup, dump, database

**Sync Target**:
A remote copy of the Vault (such as a private GitHub Gist). It never receives API keys or tokens, which are removed before upload.
_Avoid_: Cloud database, remote server

**Vault Merge**:
A conflict-free combination of two decrypted Vaults that unions records by identifier and preserves monotonic progress (completed Milestones, higher daily habit counts, and all Focus Sessions and Saturday Reviews).
_Avoid_: Overwrite, sync conflict, diff

### Licensing & Access

**Free & Open Source**:
Uriel is MIT-licensed and every feature is free, with no trials, licence keys or payments (ADR-0005).
_Avoid_: Free tier, Pro, paywall, trial

**User**:
One person on this device, identified by email, with their own encrypted folder.
_Avoid_: Licence, subscription, cloud account

**PIN**:
The 8 digits a User chooses to sign in.

**Reset PIN**:
8 random digits, shown once, that set a new PIN without losing data.
_Avoid_: Password, recovery email



