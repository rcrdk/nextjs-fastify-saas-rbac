---
paths:
  - '**/*.ts'
  - '**/*.tsx'
---

# Imports

- Use the `@/` alias when a relative path would go up more than one level.
- Import another feature only through its barrel, `@/features/<feature>`. Inside the same feature, use relative paths.
- Shared code comes from `@/shared/<domain>/…` in a feature-driven project and `@/<domain>/…` in a flat one. See [project-structure](project-structure.md).
- Import shared test mocks from `@/mocks/…`.
- Import names, not namespaces. Use `import * as` only when the library documents it that way, as Sentry does.

```typescript
// ✅ Good
import { LoginForm, signIn } from '@/features/auth'
import { cn } from '@/shared/utils/tailwind-cn'

// ❌ Bad
import { LoginForm } from '@/features/auth/components/login-form'
import * as auth from '@/features/auth'
import { cn } from '../../../shared/utils/tailwind-cn'
```
