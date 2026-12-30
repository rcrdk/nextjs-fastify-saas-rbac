---
paths:
  - '**/*.tsx'
---

# React components

## Structure

- Use a named function declaration, never a default export. Framework files that require one, such as `page.tsx`, are the exception.
- For `memo`, keep the function private with a `Component` suffix: `export const Card = memo(CardComponent)`.
- Type props with an `interface` wrapped in `Readonly`. Export it only if another file needs it.
- Destructure props in the signature.
- Order the body: hooks, derived values, effects, handlers, JSX.
- Name conditions before the JSX, and return early for loading, error, and empty states.
- Import from `react` by name: `type ReactNode`, not `React.ReactNode`.
- Write `<Dialog open />`, not `open={true}`.

```tsx
// ✅ Good
interface ResultsProps {
  items: Item[]
  isLoading: boolean
}

export function Results({ items, isLoading }: Readonly<ResultsProps>) {
  const isEmpty = items.length === 0

  if (isLoading) return <Spinner />
  if (isEmpty) return <EmptyState />

  return <ResultsList items={items} />
}

// ❌ Bad
export const Results: React.FC<ResultsProps> = (props) =>
  props.isLoading ? <Spinner /> : props.items.length === 0 ? <EmptyState /> : <ResultsList items={props.items} />
```

## Styling

- Use the project's `cn` helper only to merge or toggle classes: `cn('px-4', isActive && 'bg-brand', className)`. A fixed string goes straight in `className`.
- Use `cva` for components with several variants, if the project has it.

## Accessibility

- Add `aria-hidden` to decorative icons.
- Give icon-only buttons an `aria-label`.
- Use the right element before adding a role: `button`, `a`, `label`, `dialog`.
