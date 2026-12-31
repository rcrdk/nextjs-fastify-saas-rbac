---
paths:
  - '**/*.spec.{ts,tsx,js,jsx,mjs}'
  - '**/*.test.{ts,tsx,js,jsx,mjs}'
---

# Mocks

Look in `@/mocks/` and `__mocks__/` first, and reuse what is there. Add a shared mock only when more than one test file needs it.

Mock what the test cannot control, such as the network, time, and third-party SDKs. Do not mock the code under test.

To replace a module with a shared mock, import the mock inside the factory. `vi.mock` runs before the file's imports, and `require` does not know the `@/` alias in Vitest.

```tsx
// ✅ Good
vi.mock('@/shared/components/drawer', () => import('@/mocks/ui/drawer'))

// ❌ Bad: fails in Vitest
vi.mock('@/shared/components/drawer', () => require('@/mocks/ui/drawer'))
```

In Jest, use `jest.mock('@/shared/components/drawer', () => jest.requireActual('@/mocks/ui/drawer'))`.
