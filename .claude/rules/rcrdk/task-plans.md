---
paths:
  - 'docs/plans/**'
  - '**/plans/*.md'
---

# Task plans

A plan file shows what is done and what is next, so that any session can continue the work.

## When and where

- Save a plan with three or more steps, or one that will outlast the session. Keep smaller plans in the chat.
- Use the folder where the project already keeps plans. Without one, use `docs/plans/<task>.md`, in kebab-case.
- If a plan for the task exists, continue it. Do not start a second one.

## Steps and subtasks

- One checkbox for each step, with its files and its check.
- Add nested checkboxes only when a step has parts that can be checked separately. One level is enough.

```markdown
- [ ] 1. Validate the coupon — `src/cart/coupon.ts` — check: `coupon.spec.ts` passes
  - [ ] Expired coupon is refused
  - [ ] Used coupon is refused
- [ ] 2. Show the discount — `src/cart/summary.tsx` — check: total changes on the page
```

## Marking progress

- Change `- [ ]` to `- [x]` right after the check passes, before starting the next step. Written code without a passing check stays open.
- Tick a parent step only when all its subtasks are ticked and its own check passes.
- If a step is blocked, leave it open and add `— blocked: [reason]`.
- If a step does not apply, tick it and add `— N/A: [reason]`.
- If the work changes the plan, update the plan first. Never delete an open step silently.
- Set **Status** to `In progress` with the first step, and to `Done` when every box is ticked, including **Done when**.

## Continuing a plan

Read the plan, compare the ticked steps with the code, and start at the first open step. If a ticked step is not in the code, say so and open it again.
