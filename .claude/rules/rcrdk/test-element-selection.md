---
paths:
  - '**/*.spec.{ts,tsx,js,jsx,mjs}'
  - '**/*.test.{ts,tsx,js,jsx,mjs}'
---

# Element selection

Pick the first that works:

1. `getByRole` with a name, or `getByLabelText`
2. `getByText`
3. `getByTestId`, when there is no role, label, or stable text

Never use `querySelector`.

```tsx
// ✅ Good
screen.getByRole('button', { name: 'Submit' })

// ❌ Bad
container.querySelector('button')
```
