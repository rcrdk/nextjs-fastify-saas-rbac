---
paths:
  - '**/*.ts'
  - '**/*.tsx'
---

# Constants and variables

## Constants

- Give magic numbers and other unclear literals a `SCREAMING_SNAKE_CASE` name above the function, even when used once: `const DEBOUNCE_TIME = 5000`.
- Use separators in large numbers: `1_000_000`.
- Extract a class string only when the same string appears more than once in the file. Otherwise keep it in `className`.

## Named conditions

Name a condition with more than one part after its intent, before using it in `if`, a loop, or JSX.

## Return values

- A function that is only one expression returns it directly.
- In a function with other statements, name a computed result before returning it.
- Always return these directly: literals, object literals, JSX, and a call that only forwards, as in a route handler.

```typescript
// ✅ Good
const getActiveItems = (items: Item[]) => items.filter((item) => item.isActive)

const formatTotal = (items: Item[]) => {
  const total = sumPrices(items)
  const formattedTotal = formatCurrency(total)
  return formattedTotal
}

const canSubmit = isValid && !isSubmitting && hasChanges
if (canSubmit) submitForm()

// ❌ Bad
const formatTotal = (items: Item[]) => {
  const total = sumPrices(items)
  return formatCurrency(total)
}

if (isValid && !isSubmitting && hasChanges) submitForm()
```
