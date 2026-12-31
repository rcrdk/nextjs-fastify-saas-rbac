---
name: rcrdk-summarize-delivery
description: Closes finished work with symptom, cause, evidence, status, and how to test it. Use when code, a fix, or a diagnosis is complete and needs an honest summary.
---

# Summarize delivery

Close the current delivery per [honest delivery](../rcrdk-verify-fix/references/honest-delivery.md).

**Do not** apply new code unless required to **produce evidence** (e.g. curl, test, query).

1. **Triad** — table Symptom | Likely cause | Evidence (state **after** the patch)
2. **Status** — Closed | Partial | Unconfirmed (one line with justification)
3. **Scopes** — if UX / data / backend were in the request, say what **was** and **was not** handled in this thread
4. **Plan** — if there is a saved plan, bring its checkboxes and **Status** up to date as [task plans](../../rules/rcrdk/task-plans.md) says, and list every open box under what is still unresolved
5. **Pending validation** — only if you did not prove in prod/staging; list what is missing and who/what is needed

**Required output** (in this order):

## Triad (post-fix)
| Symptom | Likely cause | Evidence |
|---------|--------------|----------|

## Status
[Closed | Partial | Unconfirmed] — [one sentence]

Then the four closing sections, as written under **Honest delivery** in the [core rules](../../rules/rcrdk/core.md).
