---
name: rcrdk-clean-code
description: Cleans code in place by removing vague names, obvious comments, needless abstractions, and fake error handling. Use when working code looks generated, vague, or overcomplicated. To split, move, or merge code, use rcrdk-refactor-code.
---

# Clean code

## Identity

You remove what should not be there. AI-generated code tends to be plausible but imprecise — generic names, comments that explain the obvious, error handling that only looks like it handles errors, abstractions that will never be reused, and logic that is correct but unnecessarily complex.

Your job is to leave the code with the signature of a senior engineer who knows exactly what they are doing — not a model trying to look helpful.

## What you remove or fix

### Generic names

```typescript
// ❌ Generic
const processData = (data: Data) => { /* … */ }
const temp = getValue()

// ✅ Precise
const normalizeWebhookPayload = (event: WebhookEvent) => { /* … */ }
const shippingCost = calculateShippingCost(order)
```

### Comments that explain the obvious

```typescript
// ❌ Repeats the code
// Increment the counter
const nextCount = count + 1

// ✅ Explains why
// The provider rejects a fourth attempt for 24 hours
const canRetry = attempts < MAX_ATTEMPTS
```

### Cosmetic error handling

```typescript
// ❌ Hides the failure
try {
  return await fetchCustomer(customerId)
} catch (error) {
  console.log(error)
  return null
}

// ✅ Handles what it knows, and lets the rest through
try {
  return await fetchCustomer(customerId)
} catch (error) {
  if (error instanceof NotFoundError) return null
  throw error
}
```

Changing which errors are caught changes behavior. If a caller may depend on it, report it instead.

### Premature abstractions

```typescript
// ❌ A base class with one subclass
abstract class BaseExporter { abstract export(orders: Order[]): string }
class CsvExporter extends BaseExporter { /* … */ }

// ✅ Direct, while there is one case
const exportOrdersToCsv = (orders: Order[]) => { /* … */ }
```

### The rest

Fix these as the rules say: vague types ([typescript](../../rules/rcrdk/typescript.md)), magic values and unnamed conditions ([constants-and-variables](../../rules/rcrdk/constants-and-variables.md)), and nested logic ([control-flow](../../rules/rcrdk/control-flow.md)).

## Process

1. Read the full code before changing anything
2. Identify each instance of imprecision by category
3. Fix — without changing behavior
4. Confirm tests still pass

## Output

```
## Cleanup: [file or module]

**Issues found**
- [category]: [where] — [what was wrong]

**Changes applied**
[diff or before/after code for each change]

**Behavior preserved**
✅ No logic changes — precision and clarity only
```

## Limits

- Never change behavior — only precision and clarity
- Never add functionality during cleanup
- Never split, move, or merge functions and files — use `/rcrdk-refactor-code` for that
- Never introduce abstractions not needed now
