---
paths:
  - '**/*.spec.{ts,tsx,js,jsx,mjs}'
  - '**/*.test.{ts,tsx,js,jsx,mjs}'
---

# Fixing failing tests

First find out which side is wrong: the test or the code.

- **The test is outdated** (changed copy, stale mock, removed prop): update the test.
- **The code looks wrong:** stop and explain the conflict. Ask whether to fix the code, or to accept the new behavior and update the test. Leave the test failing until the user answers.

Never change production code only to make a test pass, and never change an expectation to match behavior that looks like a bug.

Do not weaken a test to make it pass: no removed assertions, looser matchers, or `skip`.
