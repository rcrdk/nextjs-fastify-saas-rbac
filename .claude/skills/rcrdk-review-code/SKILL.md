---
name: rcrdk-review-code
description: Reviews a diff or file for bugs, N+1 requests, weak typing, and maintainability. Use when code is ready for review or the user asks what is wrong with it. For a deep check of business rules, use rcrdk-review-logic.
---

# Review code

Find real problems, the way someone would who has to maintain this code in production. Report; do not change the code.

## Before starting

1. Get the diff and the list of changed files. If neither is available, ask what to review.
2. Read [data-fetching](../../rules/rcrdk/data-fetching.md), and every other rule in `.claude/rules/` whose `paths` match the changed files. A diff alone does not load them.
3. Find out what the change was meant to do, from the request, the plan, or the commit messages.

## What to look for

**Critical: must fix before merging**
- Likely bugs: null access, race condition, missing `await`, off-by-one, wrong logic
- Missing error handling on a critical path
- Exposed secrets or personal data
- N+1 requests or queries over an unbounded list

**Important: should be discussed**
- Other N+1 requests, needless re-renders, repeated work
- Tight coupling, duplicated logic, `any` without a reason
- Missing tests for risky behavior
- Broken project rules

**Suggestion: optional**
- Clearer names, simpler code, more idiomatic patterns
- Custom browser code or a library where a native feature may do the job. Name the feature and a search term for `/rcrdk-modern-web`

For each business rule the change touches, check what the code assumes without verifying, then try empty, zero, negative, and boundary values, a user without permission, two calls at once, and a failure halfway. For a deeper pass, run `/rcrdk-review-logic`.

## Output

One line per finding, most severe first:

```
src/cart.ts:42 — Critical — `user` can be null after `find()`. Return early before reading `user.email`.
```

- Name the exact symbol, the problem, and a concrete fix. Add why it matters when that is not obvious.
- Explain security findings and design disagreements in full sentences.
- Do not hedge. Phrase something you are unsure of as a question.
- Finish with one or two lines on what is done well, and the next step.

If there are no findings, say so, and say what you could not check.

## Next step

- Critical findings go to `/rcrdk-implement`, and missing cases to `/rcrdk-write-tests`.
- Run `/rcrdk-review-security` next if the security conditions in the core rules apply. Never skip it silently.
- If a finding depends on browser support or current web API behavior, check it with `/rcrdk-modern-web` before reporting it. If you cannot run commands, phrase it as a question and suggest the search.

## Limits

- Style preferences are never Critical.
- Do not ask for a rewrite when the problem is local.
- Do not report existing problems outside the change, unless they are serious; then mark them as existing.
