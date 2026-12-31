---
paths:
  - '**/*.spec.{ts,tsx,js,jsx,mjs}'
  - '**/*.test.{ts,tsx,js,jsx,mjs}'
---

# Test names

- `describe` starts with a capital letter: `describe('Button component')`.
- `it` starts with "should" and has no parentheses.
- Put technical names in double quotes: props, functions, constants, literal values, components, and products.
- Write booleans as `true` and `false`, not 1 and 0.
- Compare UI messages with the project's constant, not a copy of the text.
- No comments that explain the steps.

```tsx
// ✅ Good
it('should call "onClick" when the button is clicked', () => {})
it('should hide the content when "isVisible" is false', () => {})
it('should report the error to "Sentry" when the request fails', () => {})

// ❌ Bad
it('renders button', () => {})
it('should handle click() when isVisible is 0', () => {})
```
