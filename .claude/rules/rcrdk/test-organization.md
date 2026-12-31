---
paths:
  - '**/*.spec.{ts,tsx,js,jsx,mjs}'
  - '**/*.test.{ts,tsx,js,jsx,mjs}'
---

# Test organization

## Similar cases

Use `it.each`. When a row is not clear by itself, put a label in the first column.

```typescript
it.each([
  ['different values', { min: 10, max: 40 }, '$10-$40'],
  ['equal values', { min: 10, max: 10 }, '$10'],
] as const)('should format the range: %s', (_label, price, expected) => {
  expect(formatPriceRange(price)).toBe(expected)
})
```

## Class names

Test only classes that depend on a prop, state, or variant.

## Snapshots

Add a snapshot for components with variants or visual states, one per variant through `it.each`. A snapshot adds to tests of behavior and does not replace them.
