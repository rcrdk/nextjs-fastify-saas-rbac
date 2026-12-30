---
paths:
  - '**/src/**'
---

# File naming

- Name files and folders in kebab-case: `format-date.ts`, `use-debounce.ts`, `reservation-card.tsx`.
- Tests end in `.spec.ts` or `.spec.tsx`, never `.test.*`.
- A component with tests gets its own folder:

```
button/
  index.tsx
  __tests__/
    index.spec.tsx
```
