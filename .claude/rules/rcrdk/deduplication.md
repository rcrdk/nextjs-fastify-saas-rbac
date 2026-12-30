---
paths:
  - '**/src/**'
---

# Deduplication

When the same transformation, validation, or mapping appears twice, extract one helper and pass in what differs.

- Name the helper after the shared concern, not after one caller.
- Pass formatters, predicates, or config as parameters.
- Extract when both copies would need the same fix. Code that only looks alike stays apart.

```typescript
// ✅ Good
const formatRange = (min: number, max: number, format: (value: number) => string) =>
  min === max ? format(min) : `${format(min)}-${format(max)}`

const formatPriceRange = (min: number, max: number) => formatRange(min, max, formatPrice)
const formatAreaRange = (min: number, max: number) => formatRange(min, max, formatArea)
```
