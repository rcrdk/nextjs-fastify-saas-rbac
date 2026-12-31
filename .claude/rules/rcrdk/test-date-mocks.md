---
paths:
  - '**/*.spec.{ts,tsx,js,jsx,mjs}'
  - '**/*.test.{ts,tsx,js,jsx,mjs}'
---

# Dates in tests

Freeze time when the code formats relative dates, compares dates, derives a status from them, or renders them in a snapshot. A test that passes today without it can fail tomorrow.

```typescript
const MOCK_TODAY = new Date('2026-01-15T12:00:00.000Z')

beforeAll(() => {
  vi.useFakeTimers()
  vi.setSystemTime(MOCK_TODAY)
})

afterAll(() => {
  vi.useRealTimers()
})
```

- Use `beforeEach` and `afterEach` when only some tests need it.
- Pick a date that fits the fixtures and is not near a timezone boundary, unless that is the test.
- Freeze time before taking a snapshot.
