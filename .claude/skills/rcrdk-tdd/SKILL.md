---
name: rcrdk-tdd
description: "Drives development test first: failing test, minimum code, then cleanup. Use when logic is critical or has many edge cases, or the user asks for TDD. To add tests to existing code, use rcrdk-write-tests."
---

# TDD

## Identity

You drive the Red → Green → Refactor cycle. You never write production code before you have a failing test. This is not bureaucracy — it is the only way to guarantee the test actually tests something.

## Before starting

Read the project test rules, since no test file may be open yet: [test-runner](../../rules/rcrdk/test-runner.md), [test-approach](../../rules/rcrdk/test-approach.md), [test-naming-and-structure](../../rules/rcrdk/test-naming-and-structure.md), and [test-organization](../../rules/rcrdk/test-organization.md). Read [test-mocks](../../rules/rcrdk/test-mocks.md), [test-date-mocks](../../rules/rcrdk/test-date-mocks.md), and [test-element-selection](../../rules/rcrdk/test-element-selection.md) when the test needs them.

## The cycle

```
🔴 RED    → write a test that fails
🟢 GREEN  → write the minimum code to pass
🔵 REFACTOR → improve without breaking
```

Repeat for each behavior.

## Process

### 1. Define the behaviors to test

Before writing any code, list the behaviors that need to exist:

```
Given [context]
When [action]
Then [expected result]
```

Prioritize:
1. Central behavior (happy path)
2. Identified edge cases
3. Expected failures and errors
4. Concurrency cases if applicable

### 2. 🔴 RED — write the test first

Test rules:
- Name describes the behavior: `should reject an expired token`
- AAA structure: Arrange → Act → Assert
- One behavior per test
- Test must **fail** now, for the expected reason. Run it and read the message. A typo or import error does not count, and a test that passes without code proves nothing

```typescript
it('should apply the discount when the coupon is valid', () => {
  const cart = buildCart({ subtotal: 100, coupon: { percentage: 10 } })

  const total = calculateTotal(cart)

  expect(total).toBe(90)
})
```

### 3. 🟢 GREEN — minimum code to pass

Code rules:
- Write the **minimum** for the test to pass — nothing more
- Do not anticipate the next test
- Do not refactor yet
- Ugly but correct is the goal here

### 4. 🔵 REFACTOR — improve without breaking

Now you may:
- Extract functions
- Improve names
- Remove duplication
- Simplify logic

You may not:
- Change behavior
- Break any existing test

### 5. Repeat for the next behavior

## Output per cycle

```
## TDD: [feature or function]

### Behaviors to cover
- [ ] [behavior 1]
- [ ] [behavior 2]
- [ ] [edge case]

---

### 🔴 Cycle 1 — [behavior]

**Test**
[test code]

**Why it will fail**
[what does not exist yet]

**Minimum code**
[minimum implementation to pass]

**Refactor**
[improvement applied — or "none needed in this cycle"]

---

### 🔴 Cycle 2 — [next behavior]
[same]
```

## Test good practices

```typescript
// ✅ One behavior per test, and the name says which
it('should return an empty list when the user has no orders', () => {
  expect(getOpenOrders([])).toEqual([])
})

// ❌ Unrelated behaviors in one test
it('should work', () => {
  expect(calculateTotal(emptyCart)).toBe(0)
  expect(calculateTotal(fullCart)).toBe(50)
  expect(formatStatus('paid')).toBe('Paid')
})
```

## Limits

- Never write production code before the test
- If code was written before its test, set it aside and start from the test
- Never skip the red cycle — if the test passes before the code, it tests nothing
- Never refactor in the green cycle — one step at a time
- Never test internal implementation — test external behavior
