---
paths:
  - '**/index.ts'
  - '**/index.tsx'
---

# Barrel exports

- List every export by name. Never use `export *`.
- Group exports that come from the same file in one statement.
- Put the `index.ts` in the folder whose files it exports.
- In a feature-driven project, `src/features/<feature>/index.ts` is the feature's public API. Export only what other modules use.

```typescript
// ✅ Good
export { LoginForm } from './components/login-form'
export { signIn, signOut } from './actions/session'
export type { SessionUser } from './types/session-user'

// ❌ Bad
export * from './components/login-form'
```
