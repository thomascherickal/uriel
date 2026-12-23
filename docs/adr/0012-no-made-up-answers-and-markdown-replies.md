# 0012 — No made-up answers; AI replies render as Markdown

Status: accepted (2026-12-23)

## Context
When an AI did not answer (no key, no connected AI, a failed call, Chrome's on-device AI missing), Uriel showed a built-in "offline briefing" that looked like a real reply. Thomas asked: "Don't create mock responses if the AI does not respond, just display the error message, and render MD correctly." AI replies were also shown as plain text, so Markdown (headings, lists, tables, code) appeared as raw symbols.

## Decision
- Uriel never invents an answer. `buildOfflineBriefing` is deleted.
  - No connected AI: the assistant shows `NO_AI_CONNECTED` ("No AI is connected, so there is no answer…").
  - A cloud AI with no key: `runSupervisorBriefing` throws "<AI> has no API key", and nothing is sent.
  - A failed call (including Chrome's on-device AI): the reply is only the plain reason from `explainFailure`, marked `error: true`, shown as a red alert. After an HTTP 429 the retry-once and "Retry with this model" picker stay.
- AI replies are rendered as Markdown with `react-markdown` + `remark-gfm` (`src/components/common/Markdown.tsx`, `src/styles/markdown.css`) in the assistant, AI Hub and each AI's detail card. Raw HTML in replies is never rendered, and links open in a new tab with `noopener`. User messages and errors stay plain text.
