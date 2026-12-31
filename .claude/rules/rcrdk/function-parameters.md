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
type CreateTaskParams = { projectId: number; title: string; userId: number }

const createTask = ({ projectId, title, userId }: Readonly<CreateTaskParams>) => ({ projectId, title, userId })

// ❌ Bad
const createTask = (projectId: number, title: string, userId: number) => ({ projectId, title, userId })
```
