---
paths:
  - '**/*.spec.{ts,tsx,js,jsx,mjs}'
  - '**/*.test.{ts,tsx,js,jsx,mjs}'
---

# Test approach

Examples use Vitest. In a Jest project, translate them with [test-runner](test-runner.md).

Test what a user or caller can observe: rendered text, roles, return values, errors, requests, navigation. Do not test internal state, private functions, hook call counts, or call order, unless the order is the behavior.

When tests share props or arguments, keep them in `defaultProps` or `baseParams` and override only what each test is about.

```tsx
// ✅ Good
const defaultProps = { label: 'Submit', onClick: vi.fn(), isLoading: false }
const renderButton = (props: Partial<typeof defaultProps> = {}) => render(<Button {...defaultProps} {...props} />)

it('should disable the button when "isLoading" is true', () => {
  renderButton({ isLoading: true })
  expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled()
})

// ❌ Bad
it('should call "useMemo" twice', () => {
  const spy = vi.spyOn(React, 'useMemo')
  render(<ExpensiveList items={items} />)
  expect(spy).toHaveBeenCalledTimes(2)
})
```
