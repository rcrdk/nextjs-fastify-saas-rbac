---
paths:
  - '**/*.ts'
  - '**/*.tsx'
---

# TypeScript

## Type safety

- Never use `any`. Use the real type, `unknown`, or a generic.
- Avoid `as Type`. Narrow with a type guard instead. `as const` is fine.
- Compare with `===` and `!==`.
- Mark imports used only as types with `type`: `import { type ReactNode, useState } from 'react'`, or `import type { User } from './user'`.

## `type` or `interface`

- **Component props and context values:** `interface` for a plain object shape.
- **Everything else, including utils:** `type`.
- Unions, intersections, and mapped types always need `type`.
- Callbacks without arguments or a result are `VoidFunction`, not `() => void`.

## Values that may be missing

- Use `?.` only where the type says a value can be `null` or `undefined`. On a value that is always there, it hides bugs.
- Read arrays by position with `.at()`: `items.at(0)`, `items.at(-1)`. Its type includes `undefined`, so the missing case has to be handled. Use brackets for writing, tuples, and object keys.

## Comments

Do not repeat the code. Comment only what it cannot show: why a workaround, a limit, or an unusual choice is there. Keep existing `TODO` and tech debt comments, and ESLint, Prettier, and TypeScript directives.

```typescript
// ✅ Good
const lastOrder = orders.at(-1)
const city = user.address?.city

function parse(value: unknown): number {
  if (typeof value === 'number') return value
  throw new Error('Expected a number')
}

// ❌ Bad
const lastOrder = orders[orders.length - 1]
const parse = (value: any) => value as number
```
