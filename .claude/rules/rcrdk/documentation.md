---
paths:
  - 'docs/**'
  - '**/*.md'
---

# Documentation

Applies to projects that keep a `docs/` folder — skip it when the project has none.

These projects are **AI-driven**. Persistent docs in `docs/` carry context across sessions. Agent rules in `.claude/rules/` define coding style; docs define product and architecture knowledge.

## Docs vs rules

| Location | Purpose |
| --- | --- |
| `docs/` | What to build — architecture, features, ADRs, workflows |
| `.claude/rules/` | How to write code — TypeScript, React, imports, tests |
| `CLAUDE.md` | Agent entry point — conventions, commands, doc index |

## Before implementing

Read the ones that exist in this project:

1. `docs/README.md`
2. The product spec in `docs/spec/`
3. `docs/architecture/` for where code lives, and its security page before handling user input or AI integrations
4. The relevant `docs/features/` doc when working in a feature
5. Related decisions in `docs/adr/` before changing an architectural decision

## When to update docs

- **New feature** — create `docs/features/<feature>.md` from the template in `docs/features/README.md`
- **Route or public API change** — update the feature doc
- **Architecture or major library choice** — update architecture overview and add an ADR
- **New env var or external integration** — document in the feature doc or an ADR
- **Completed or started plan task** — update `docs/status/current-task.md` if it exists, and the plan as [task plans](task-plans.md) says
- **User-facing behavior verified** — update `docs/status/application.md` if it exists

Skip doc updates for trivial refactors that do not change behavior agents need to know.

## After implementing (checklist)

Before considering work done, confirm docs are current:

- [ ] Read the relevant feature doc **before** coding
- [ ] Updated `docs/features/<feature>.md` if routes, public API, flows, or integrations changed
- [ ] Updated `docs/status/current-task.md` and plan checkboxes if task progress changed
- [ ] Updated `docs/status/application.md` if user-visible behavior changed
- [ ] Added or updated an ADR for architectural decisions
- [ ] Doc updates are in the **same commit** as the code they describe

Suggest `/rcrdk-check-project-rules` to the user before merge to catch docs drift on the full branch.

## Docs check

Some projects have a script, such as `check:docs-drift`, that fails a commit when code changes without docs. Look for it in `package.json` and the pre-commit hook. If there is one, read it to learn which paths it accepts. Never touch a docs page only to make it pass.

## Feature doc location

Mirror feature folder names:

```
src/features/auth/     →  docs/features/auth.md
src/features/billing/  →  docs/features/billing.md
```

## ADRs

Use `docs/adr/README.md` format. Filename: `NNNN-short-title.md`. Add a row to the ADR index.

## Writing style

- Short, factual, and scannable
- Prefer tables and lists over long prose
- Link to code paths (`src/features/...`) and related docs
- Keep docs in sync with code — outdated docs are worse than none
