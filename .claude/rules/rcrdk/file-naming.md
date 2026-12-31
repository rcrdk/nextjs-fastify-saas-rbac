---
paths:
  - '**/src/**'
---

# File naming

- Name files and folders in kebab-case: `format-date.ts`, `use-debounce.ts`, `reservation-card.tsx`.
- New tests end in `.spec.ts` or `.spec.tsx`. When the project already uses `.test`, follow it and never mix the two.
- A component with tests gets its own folder:

```
button/
  index.tsx
  __tests__/
    index.spec.tsx
```
