# 0013 — Ten categories of hand-built roles

Status: accepted (2026-12-23). Supersedes the preset counts in ADR-0009.

## Context
Uriel shipped 300 role presets in 25 categories, each built from a thin seed (one project, two quotas, two habits, three time blocks) and category-wide labels. Thomas asked to drop the categories whose work happens mostly away from a computer (keeping Musicians, Sports, Consultant and Freelance), to settle on an approved list of 10 categories × 20 roles, to replace the old presets with it, and to give every role heavy customisation.

## Decision
- The presets are exactly the approved list: Creators & Media, Engineering & Security, Leadership & People, Consultant, Freelance, Academia & Students, Musicians, Design & Visual Arts, Product & Project Mgmt, Sports & Performance, 20 roles each (200). `src/test/presets/approvedRoles.ts` holds the list and `roleShape.test.ts` fails if a role is missing, renamed or extra.
- Each role is a hand-written `RoleSeed` (`src/data/presets/roles/seed.ts`) and every field is required: tagline and mission; accent, density, theme and coaching persona; six role-specific labels; two anchor projects (30 and 60 days) with four milestones each; four weekly quotas; four daily habits with protected times; six time blocks laid out across the working day; two role KPIs (six with the derived ones); four quick actions and four assistant prompts (five each with the derived ones); a standing assistant instruction; six inbox keywords; six weekly-review pillars; a four-step wind-down; work, check-in, review and sleep times; sprint and break lengths; suggested AIs and MCP tool categories.
- `buildRole` (`src/data/presets/roles/build.ts`) turns a seed into a preset. The id is the slug of the label. Quotas and habits get a cap of 1.5× the target, habits a frequency and protected time, milestones dates and priorities.
- Command deck titles, assistant instructions, first project names and assistant prompts are unique across all 200 roles, so no two roles feel the same.
- Choosing no role is still a blank start (`presetId: 'custom'`). Saved vaults that point at a removed preset keep their data and fall back to the neutral workspace look (`GENERAL_PROFILE`).
- Suggested AIs are only suggestions: no AI is connected by a preset (ADR-0011).
