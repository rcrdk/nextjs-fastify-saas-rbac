---
paths:
  - '**/src/**'
  - 'app/**'
---

# Project structure

Application code lives under `src/`; in a monorepo, under the `src/` of each app. The project's `CLAUDE.md` decides when it says something else.

## Which layout

| Layout | Signal | New code goes in |
| --- | --- | --- |
| Feature-driven | `src/features/` exists | `src/features/<feature>/`, and `src/shared/` for code used by two or more features |
| Flat | No `src/features/` | `src/<domain>/`, such as `utils/`, `hooks/`, `components/`, `lib/` |

Never mix the two, or move to the other one, without being asked.

Both use the same folder names, under the feature, `shared/`, or `src/`: `components`, `hooks`, `utils`, `lib` (integrations), `types`, `schemas`, `constants`, `config`, `contexts`, `reducers`, `http`, `styles`. Create only the folders you need.

## Features

A feature is a vertical slice. It can also have `actions/`, `queries/`, `mutations/`, `services/` (business logic without JSX), and `emails/`. Its `index.ts` is its public API.

- Start in the feature. Move code to `src/shared/` when a second feature needs it.
- Never import another feature's internals.

## Routes

In Next.js, `src/app/` holds routes only:

- Use only the framework's special files, such as `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`, and `route.ts`, plus metadata files.
- Keep them thin: read params, then render or call code from a feature or shared folder.
- Do not put helpers, hooks, schemas, or global styles there. In a flat project, a component used by one route can stay next to it.
- `proxy.ts` (`middleware.ts` before Next.js 16) and `instrumentation.ts` go in `src/`.

```tsx
// ✅ Good: src/app/(auth)/login/page.tsx
import { LoginForm } from '@/features/auth'

export default function LoginPage() {
  return <LoginForm />
}
```

```
❌ Bad
app/page.tsx                          # outside src/
src/app/(auth)/login/use-login.ts     # belongs in the feature
src/lib/payment/stripe.ts             # used only by billing: src/features/billing/lib/
```
