---
name: rcrdk-verify-fix
description: Proves a fix works with fresh evidence before anyone is asked to retest. Use when about to say something is fixed, done, or passing, or after a fix that affects staging or production.
---

# Verify fix

Complements `/rcrdk-find-root-cause`, `/rcrdk-implement`, `/rcrdk-monitor-production`, and [honest delivery](references/honest-delivery.md). **Never claim something is fixed, done, or passing without fresh evidence from this session.**

## When to use

- Fix that affects API, data, bucket, queue, or visible behavior in prod/staging
- `.claude/rules/project.md` with a filled **Verification** section
- Before closing with `/rcrdk-summarize-delivery`

## Before any claim

1. Name the command or observation that would prove it.
2. Run it now, in full. An earlier run does not count if the code changed since.
3. Read the output and exit code.
4. Claim only what it shows. If it fails or could not run, say that.

If the work has a saved plan, check its **Done when** list too, and tick only what has fresh evidence. See [task plans](../../rules/rcrdk/task-plans.md).

Lint passing does not prove the build works, and passing tests do not prove the reported case is fixed. Start with the narrowest check, widen as needed, and stop when the proof is complete. Do not add cleanup or extra tests.

## Checklist (execute in order)

1. **Exact scenario** — reproduced the reported case (not only the happy path)?
2. **Real response** — HTTP status, body size, key fields, bucket/count?
3. **Before vs. after** — evidence shows a change aligned with the symptom?
4. **Source** — log, query, automated test, curl (cite command or snippet). For visible behavior in a web page, [browser evidence](references/browser-evidence.md)
5. **Limits** — what was **not** possible to access (prod, credential, VPN)?

## Output

```
## Evidence verification

### Scenario reproduced
[which scenario — e.g. empty inbox, user X]

### Evidence collected
- [type]: [concrete result]

### Pending validation (if any)
- [what is missing] — [why it was not possible]

### Verdict
[Closed | Partial | Unconfirmed] — symptom, cause, and evidence agree only when Closed
```

## Anti-patterns

- Asking for retest without attempting verification from `.claude/rules/project.md`
- Assuming prod = local without declaring it
- "Should work" without citing a command, log, or test
