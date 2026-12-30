---
name: rcrdk-hotfix
description: Applies one small urgent fix with a quick check and a short review. Use when something must be fixed fast and the scope is small.
disable-model-invocation: true
---

# Hotfix

One small, urgent change. Keep it Lean.

1. **One scope.** If the request mixes UX, data, and backend, fix one and list the others as pending.
2. **Find the cause.** Write down symptom, cause, and evidence. If the cause is not clear, stop and suggest `/rcrdk-debug-and-fix` to the user.
3. **Fix it** with the smallest change at the layer that owns the wrong behavior. No cleanup.
4. **Check it** by running the failing scenario and the nearest tests.
5. **Review the diff** for Critical and Important problems only.
6. If it touches a sensitive surface, as defined in the core rules, run `/rcrdk-review-security`.

Finish by running `/rcrdk-summarize-delivery`.
