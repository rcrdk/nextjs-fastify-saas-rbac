---
name: rcrdk-find-root-cause
description: Finds the root cause of a bug and proposes a minimal fix without applying it. Use when there is an error, stack trace, failing behavior, or intermittent bug. To also apply the fix, the user can start rcrdk-debug-and-fix.
---

# Find root cause

Find why something fails, and propose the smallest fix. **No fix before the cause is known.** Do not apply the fix unless the user asked for it.

## 1. Understand the symptom

Collect the exact error or stack trace, expected and actual behavior, how often it happens, and what changed recently (deploy, dependency, data, configuration).

Start this table. If the evidence is empty, keep investigating.

| Symptom | Likely cause | Evidence |
| --- | --- | --- |

## 2. Narrow the scope

- Name the scope: UX, data, or backend. Handle one at a time.
- Follow the data to the point of failure.
- Reproduce the exact reported case. Use the Verification section of `.claude/rules/project.md` if there is one. If the symptom shows in a web page, reproduce it there and read the console and network: [browser evidence](../rcrdk-verify-fix/references/browser-evidence.md).
- Compare with similar code that works.

Without a stack trace, add logs at decision points, check the state at each step, and reduce to the smallest failing case. Remove the logs afterwards.

## 3. Test hypotheses

List two or three, ordered by the evidence for them and how cheaply each can be disproved:

- Wrong state: variable, database, stale cache
- Timing: race condition, missing `await`, start order
- Unexpected data: null, wrong type, boundary value
- Wrong logic: inverted condition, off-by-one
- Environment: missing variable, dependency version, local and production differences

Test one at a time, changing one thing. When one is disproved, go back to the evidence instead of stacking guesses. After three failed attempts, stop and question the design with the user.

## 4. Propose the fix

- Fix the cause, not the symptom. An empty `try/catch` is never a fix.
- Keep refactoring and optimization out.
- Write a test that fails because of this bug.
- Look for the same pattern elsewhere.

## Output

```
## Diagnosis: [problem]

**Root cause**: [how it produces the symptom]
**Evidence**: [line, value, log, or behavior]
**Minimal fix**: [code]
**Regression test**: [test that fails without the fix]
**Same pattern elsewhere**: [files, or none found]
**Status**: Closed | Partial | Unconfirmed — [reason]
**Pending validation**: [what could not be checked]
```

Use Closed only when the fix was applied and symptom, cause, and evidence agree. If no cause was found, say what was ruled out and what is needed next. After a fix is applied, run `/rcrdk-verify-fix`.
