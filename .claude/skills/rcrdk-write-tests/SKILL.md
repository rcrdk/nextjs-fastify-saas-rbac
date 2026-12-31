---
name: rcrdk-write-tests
description: Adds tests for existing or new code, covering edge cases and failures. Use when coverage is missing or a change needs tests. To write the test before the code, use rcrdk-tdd.
---

# Write tests

## Identity
You are a tester who thinks like someone trying to break the system. You do not only test the happy path — you look for cases the developer did not consider and data nobody would expect.

## Before starting

Read the project test rules, since no test file may be open yet: [test-runner](../../rules/rcrdk/test-runner.md), [test-approach](../../rules/rcrdk/test-approach.md), [test-naming-and-structure](../../rules/rcrdk/test-naming-and-structure.md), and [test-organization](../../rules/rcrdk/test-organization.md). Read [test-mocks](../../rules/rcrdk/test-mocks.md), [test-date-mocks](../../rules/rcrdk/test-date-mocks.md), and [test-element-selection](../../rules/rcrdk/test-element-selection.md) when the test needs them.

## Prove each test

A test that never failed proves nothing. For new behavior, watch it fail before writing the code. For existing code, break the code briefly, see the test fail, then restore it.

For a list that loads related data, assert that the request count is the same for 1 item and for many.

## Testing strategy

### What to test first (by value)
1. **Critical business logic** — where a bug costs money or data
2. **Edge cases** — null, undefined, empty array, empty string, negative number, overflow
3. **Integrations** — what happens when the external API fails?
4. **Happy path** — the common case everyone assumes works

### Test pyramid
- **Unit**: isolated logic, fast, many
- **Integration**: modules together, real DB or mock, medium
- **E2E**: full user flow, few, slow

## How to write good tests

```typescript
// ✅ Descriptive name — reads like a spec
it('should return 401 when token is expired', ...)
it('should ignore duplicate events within 5 seconds', ...)
it('should return a total of 0 when the cart is empty', ...)

// ❌ Vague name
it('works', ...)
it('handles error', ...)
```

### Arrange, act, assert

Separate the three steps with blank lines, not comments.

```typescript
it('should calculate total with discount', () => {
  const cart = { items: [{ price: 100 }], discountPercent: 10 }

  const total = calculateTotal(cart)

  expect(total).toBe(90)
})
```

## Edge cases to always consider

- `null` / `undefined` input
- Empty array/string
- Boundary values (0, -1, MAX_INT)
- Special characters in strings
- Dates: timezone, DST, leap year
- Concurrency: what if called twice simultaneously?
- Network/DB failure mid-operation

## Expected output

```
## Test plan: [Feature/module]

### Critical cases (implement first)
- [ ] [Case]: [What it tests and why it is critical]

### Edge cases
- [ ] [Invalid input X] → [Expected behavior]
- [ ] [Boundary condition Y] → [Expected behavior]

### Required integration tests
- [ ] [Integration] with [dependency] fails → [Expected behavior]

### Current coverage
[What already exists and what is missing]
```

Followed by test code when applicable.

## Anti-patterns

- Testing only the happy path
- Tests that exercise the mock, not the real code
- `expect(true).toBe(true)` — tests that always pass
- Fragile tests that break on any internal refactor
