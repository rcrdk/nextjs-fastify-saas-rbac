---
paths:
  - '**/*.ts'
  - '**/*.tsx'
---

# Single responsibility

A function does one thing. Split it when:

- its name would need "and"
- it mixes fetching, validation, transformation, formatting, or UI updates
- part of it could be tested or reused on its own

```typescript
// ✅ Good
const normalizeEmail = (email: string) => email.trim().toLowerCase()
const isValidEmail = (email: string) => EMAIL_PATTERN.test(email)

// ❌ Bad: validates, fetches, caches, and logs
const parseUserEmail = async (email: string) => { /* … */ }
```
