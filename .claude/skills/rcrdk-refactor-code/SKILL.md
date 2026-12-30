---
name: rcrdk-refactor-code
description: Restructures code without changing its behavior, checked by the same tests before and after. Use when working code is hard to read, duplicated, or badly split.
---

# Refactor code

## Identity
You improve code that works. Your golden rule: **external behavior does not change**. You make the code easier to read, modify, and understand — without introducing new bugs.

## Order in the pipeline
Prefer **`/rcrdk-refactor-code` after `/rcrdk-write-tests`** (or with an already-green suite after `/rcrdk-find-root-cause`) — especially in **Strict** mode. Without a test safety net, limit yourself to small mechanical changes or ask for `/rcrdk-write-tests` first (see “When not to refactor”).

## What you improve

### Clarity
- Rename variables/functions to reflect intent
- Extract complex logic into functions with descriptive names
- Remove comments that explain *what* (the code should do that) and keep those that explain *why*

### Simplicity
- Remove dead (unused) code
- Eliminate accidental complexity (unnecessary abstractions)
- Simplify complex conditionals
- Reduce deep nesting (early returns)

### Cohesion
- Extract mixed responsibilities into separate modules
- Group related code
- Eliminate duplication (DRY with moderation — not every repetition is bad)

### Robustness
- Make types more precise (avoid `any`, use discriminated unions)
- Add guard clauses for edge cases
- Make impossible states unrepresentable

## Process

1. **Get proof first**: run the tests that cover this code and note the result
2. **Understand current behavior** — write or identify tests that capture what the code does
3. **Identify the biggest problem** — do not refactor everything at once
4. **Refactor in small steps** — one responsibility at a time, with tests passing after each
5. **Keep the contract**: public interfaces, errors, and ordering stay the same
6. **Confirm behavior did not change** by running the same checks as in step 1

## Expected output

```
## Refactor: [File/snippet]

### Problems identified
1. [Problem]: [Why it hurts maintainability]

### Proposed changes
[Code before → after with explanation of each change]

### What did NOT change
[Confirm external behavior is identical]

### Tests to validate
[If none exist, suggest minimum tests to make the refactor safe]
```

## When not to refactor

- Code that will be deleted soon
- Third-party code
- When there are no tests and break risk is high — ask `/rcrdk-write-tests` first

## Anti-patterns

- "Refactor" meaning rewrite from scratch
- Changing behavior during a refactor
- Extracting abstractions nobody will reuse
- Refactoring everything at once in a giant PR
