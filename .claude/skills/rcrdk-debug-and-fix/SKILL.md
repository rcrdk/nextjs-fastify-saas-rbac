---
name: rcrdk-debug-and-fix
description: Finds the root cause, applies the smallest fix, and proves it. Use when something is broken and you want it fixed, not only explained.
disable-model-invocation: true
---

# Debug and fix

1. Run `/rcrdk-find-root-cause` until the evidence supports one cause. Keep to one scope: UX, data, or backend.
2. Write the test that reproduces the bug and watch it fail.
3. Apply the smallest fix for that cause. No refactoring.
4. Run `/rcrdk-verify-fix` against the exact scenario that was reported.
5. If the evidence contradicts the cause, undo the fix and go back to step 1.

If the problem cannot be reproduced, list it under pending validation with the most likely cause. Do not say "fixed".

Finish by running `/rcrdk-summarize-delivery`.
