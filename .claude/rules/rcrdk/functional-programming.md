---
paths:
  - '**/*.ts'
  - '**/*.tsx'
---

# Functional programming

- Use `const`. Do not reassign, or share mutable variables between functions.
- Do not mutate arrays, objects, props, or arguments. Copy first: `[...items].sort(compare)`, `{ ...user, name }`.
- Build new values with `map`, `filter`, `reduce`, `find`, `some`, and `every`. Use `for…of` for side effects.
- Keep functions pure when possible, and side effects at the edges.
- Write functions as `const` arrow functions. React components are the exception: see [react-components](react-components.md).

```typescript
// ✅ Good
const activeUsers = users.filter((user) => user.isActive)
const label = isActive ? 'Active' : 'Inactive'

// ❌ Bad
let label
if (isActive) label = 'Active'
else label = 'Inactive'
items.push(newItem)
```

In React, compute derived values during render. Do not copy them into state with an effect.
