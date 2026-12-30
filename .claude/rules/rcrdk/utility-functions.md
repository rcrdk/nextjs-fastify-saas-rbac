---
paths:
  - '**/src/utils/**/*'
  - '**/src/shared/utils/**/*'
  - '**/src/features/**/utils/**/*'
---

# Utility functions

- Export utilities as named `const` arrow functions. No `function` declarations or default exports.
- Keep them pure, with one exported function per file when possible.
- Use `type`, not `interface`, for their arguments and results.

```typescript
// ✅ Good
type SlugifyOptions = { separator?: string }

export const slugify = (input: string, { separator = '-' }: SlugifyOptions = {}) =>
  input.trim().toLowerCase().replace(/[^a-z0-9]+/g, separator)

// ❌ Bad
export default function slugify(input: string) { /* … */ }
```
