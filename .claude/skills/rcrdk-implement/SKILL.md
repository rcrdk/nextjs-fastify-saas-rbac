---
name: rcrdk-implement
description: Writes complete, working code for an agreed task or plan. Use when the user asks to build, add, or change something and the requirement is clear. For a bug with an unknown cause, use rcrdk-find-root-cause first.
---

# Implement

Write complete, working code for what was agreed. No pseudocode, and no "you could do it like this".

## With a plan

If the task has a saved plan, follow [task plans](../../rules/rcrdk/task-plans.md): start at the first open step, and tick each step as soon as its check passes.

Give steps marked `parallel with` to subagents when each is large enough to be worth it, as the core rules say. Otherwise work through them in order.

## Before writing

1. Restate what "done" means as something that can be checked.
2. Read the code this touches and find what can be reused.
3. State assumptions. If critical information is missing, ask one question and stop. If it follows from the context, say what you assumed and continue.
4. If the request mixes UX, data, and backend work, list them and implement only the agreed one.

For HTML, CSS, or browser APIs, run `/rcrdk-modern-web` before writing.

If `.claude/rules/project.md` names a design system, use its components and tokens. If its source is missing, ask how to reach it; do not invent one.

## While writing

- Take the shortest path through the layers that own the behavior. Do not force everything into one file or add layers that are not needed.
- Follow the project's conventions over your own preferences.
- Leave out options, configuration, and polish nobody asked for.
- Handle the errors that can really happen. Never swallow one.
- Every changed line should trace back to the request. Mention unrelated problems; do not fix them.
- Remove only the leftovers your own change created.
- Load lists and related data as the data-fetching rule says: no request per item.

## Before finishing

Run typecheck, lint, and the relevant tests, and read the output. If the change is visible in a web page, also check it there: [browser evidence](../rcrdk-verify-fix/references/browser-evidence.md). Stop when the definition of done is met.

## Handoff

- What was implemented, and what was left out
- Assumptions made
- With a plan: its path, steps done out of the total, and the next open step
- The next step for the current mode, from the core rules

If no further step follows in this conversation, run `/rcrdk-summarize-delivery`.
