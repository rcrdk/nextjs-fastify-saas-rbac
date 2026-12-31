---
paths:
  - '**/*.spec.{ts,tsx,js,jsx,mjs}'
  - '**/*.test.{ts,tsx,js,jsx,mjs}'
---

# Test runner

Detect the runner before writing or fixing tests: `vitest` or `jest` in `devDependencies`, then the config file, then the commands in `CLAUDE.md`. Use the one the project has, and never mix them.

The examples in these rules use Vitest. For Jest:

| Vitest | Jest |
| --- | --- |
| `import { describe, it, expect, vi } from 'vitest'` | globals |
| `vi.fn()`, `vi.spyOn()`, `vi.mock()` | `jest.fn()`, `jest.spyOn()`, `jest.mock()` |
| `vi.useFakeTimers()`, `vi.setSystemTime()` | `jest.useFakeTimers()`, `jest.setSystemTime()` |
| `importOriginal` in a mock factory | `jest.requireActual()` |

Run tests through the project's script, not the runner's binary. See [package-installation](package-installation.md).
