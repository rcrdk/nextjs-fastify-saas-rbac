---
paths:
  - '**/*.spec.ts'
  - '**/*.spec.tsx'
---

# Test organization

## Similar cases

Use `it.each`. When a row is not clear by itself, put a label in the first column.

```typescript
it.each([
  ['both in millions', { min: 1_000_000, max: 4_000_000 }, '1-4mi'],
  ['equal values', { min: 800_000, max: 800_000 }, '800k'],
] as const)('should format the range: %s', (_label, price, expected) => {
  expect(formatPriceRange(price)).toBe(expected)
})
```

## Class names

Test only classes that depend on a prop, state, or variant.

## Snapshots

Add a snapshot for components with variants or visual states, one per variant through `it.each`. A snapshot adds to tests of behavior and does not replace them.
