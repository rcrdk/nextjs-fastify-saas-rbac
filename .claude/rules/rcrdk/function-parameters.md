---
paths:
  - '**/*.ts'
  - '**/*.tsx'
---

# Function parameters

Three or more parameters become one object. One or two positional parameters are fine when their meaning is obvious.

- Name the type after the function: `CreateTaskParams`.
- Destructure it in the signature, and wrap it in `Readonly`.

```typescript
// ✅ Good
type CreateTaskParams = { dealId: number; title: string; userId: number }

const createTask = ({ dealId, title, userId }: Readonly<CreateTaskParams>) => ({ dealId, title, userId })

// ❌ Bad
const createTask = (dealId: number, title: string, userId: number) => ({ dealId, title, userId })
```
