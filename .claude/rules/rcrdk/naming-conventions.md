---
paths:
  - '**/*.ts'
  - '**/*.tsx'
---

# Naming conventions

- Say what a value is for: `priorityScore`, not `data`, `temp`, or `result2`.
- Start booleans with `is`, `has`, `can`, `should`, or `show`.
- Do not name props or variables after reserved words, such as `class`, `default`, or `delete`.

```typescript
// ✅ Good
const isLoading = status === 'pending'

// ❌ Bad
const flag = status === 'pending'
```
