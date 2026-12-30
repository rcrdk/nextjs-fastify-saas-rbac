---
paths:
  - '**/*.ts'
  - '**/*.tsx'
---

# Control flow

- Do not nest `if` in `if`. Return early, or name the combined condition.
- Do not nest ternaries. Use a helper with early returns, or a component. One short ternary is fine.
- Leave out the braces when a block has a single statement that fits on one line.

```typescript
// ✅ Good
const getStatusLabel = (user: User | null) => {
  if (!user) return 'Unknown'
  if (user.isActive) return 'Active'
  return 'Inactive'
}

// ❌ Bad
const getStatusLabel = (user: User | null) => {
  if (user) {
    return user.isActive ? 'Active' : user.isPending ? 'Pending' : 'Inactive'
  }
  return 'Unknown'
}
```
