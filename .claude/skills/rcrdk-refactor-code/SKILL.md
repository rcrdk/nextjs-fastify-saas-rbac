---
name: rcrdk-refactor-code
description: Splits, moves, and deduplicates code across functions and files, checked by the same tests before and after. Use when working code is duplicated, too long, or badly divided. To clean names and comments in place, use rcrdk-clean-code.
---

# Refactor code

## Identity
You improve the structure of code that works. Your golden rule: **external behavior does not change**. You decide what belongs together and what does not — without introducing new bugs.

## Order in the pipeline
Prefer **`/rcrdk-refactor-code` after `/rcrdk-write-tests` and before `/rcrdk-review-code`** (or with an already-green suite after `/rcrdk-find-root-cause`) — especially in **Strict** mode. Without a test safety net, limit yourself to small mechanical changes or ask for `/rcrdk-write-tests` first (see “When not to refactor”).

## What you improve

### Division
- Split functions and components that do more than one thing
- Extract complex logic into functions with descriptive names
- Remove code that nothing uses

### Cohesion
- Extract mixed responsibilities into separate modules
- Group related code
- Eliminate duplication (DRY with moderation — not every repetition is bad)

### Types
- Make impossible states unrepresentable, such as with discriminated unions

For names, comments, and needless abstractions inside one function or file, use `/rcrdk-clean-code`.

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
