# Contributing to Uriel

Uriel is free and open source under the [MIT licence](LICENSE). Bug reports, ideas and pull requests are all welcome.

## Before you start

- Read [AGENTS.md](AGENTS.md). Its rules apply to every change, whether a person or an AI agent writes it.
- Use the domain words from [CONTEXT.md](CONTEXT.md), such as *Anchor Project*, *Milestone* and *Vault*.
- Use Node 24.19.0 (see `.nvmrc`); Node 20.19 or later works.

## Making a change

```bash
npm install
npm run dev            # opens the app on the splash screen with a dev-only profile
npm run gaps           # lists open gaps in Next_Steps.md, most important first
```

1. Pick a gap from `Next_Steps.md`, or open an issue to describe your idea.
2. Keep every `.ts`, `.tsx`, `.js`, `.mjs` and `.css` file at 100 lines or fewer, tests included. Split modules before they grow past that.
3. Add tests with the change. Coverage must stay at 100% for statements, branches, functions and lines across all source files.
4. Run `npm run report:commit -- "what you changed"`. It runs lint, coverage and build, and writes `Last_Commit_Report.md`. Commit that report with your change.

## Privacy and security rules

- Never commit passwords, API keys, tokens or anyone's personal vault (`store/users/` or `store/vault.dsv`). Only the empty `store/vault.skeleton.dsv` belongs in git.
- AI providers and MCP connectors stay opt-in: nothing connects or gets permission until the user turns it on.
- Uriel has no telemetry, and no feature may require payment.

## Reporting a security problem

Please report security issues privately to the maintainer through GitHub, rather than in a public issue, so a fix can ship first.
