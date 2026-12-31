---
name: rcrdk-fix-broken-tests
description: Repairs failing or outdated tests without changing production code, and flags suspected real bugs. Use when tests fail after an intended change.
disable-model-invocation: true
argument-hint: "[test path, or paste failing output]"
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git merge-base:*), Bash(git branch --show-current), Bash(git symbolic-ref --short refs/remotes/origin/HEAD), Read, Edit, Write, Glob, Grep
---

# Fix broken tests

When this command runs, repair outdated tests by updating **tests only**. Do **not** change production behavior.

## Goal

Align outdated tests with an **intended** change to the implementation. Production was changed first, and the tests lag behind. A test that fails because the code is wrong is doing its job: leave it failing and report it.

## Hard boundaries

1. **Do not** edit production / implementation files:
   - components, hooks, utils, schemas, actions, pages, styles, configs used at runtime
2. **Do** edit only test-related files:
   - `__tests__/`, `*.spec.*`, `*.test.*`, snapshots, `__mocks__/` used by tests, test helpers/providers
3. Prefer updating expectations, mocks, and selectors over weakening assertions.
4. Do **not** commit unless the user explicitly asks (or runs `/rcrdk-commit-changes`).
5. Do **not** push. Never use `--no-verify` unless asked.

## Before starting

Read [test-runner](../../rules/rcrdk/test-runner.md) and [test-fixing](../../rules/rcrdk/test-fixing.md), and the other `test-*` rules in that folder when they apply: [approach](../../rules/rcrdk/test-approach.md), [mocks](../../rules/rcrdk/test-mocks.md), [date mocks](../../rules/rcrdk/test-date-mocks.md), [element selection](../../rules/rcrdk/test-element-selection.md), [naming](../../rules/rcrdk/test-naming-and-structure.md), [organization](../../rules/rcrdk/test-organization.md).

## How to discover failures

Decide from the **current invocation only**, in this order:

### A) User attached / pasted terminal test logs (highest priority)

When the prompt includes terminal output from a test run, **start here** — do not branch-scope or run a broad discovery pass first.

- Treat that log as the failure source of truth.
- Parse failing suites/files from it and **only** work on those.
- **Do not** run the full test suite (the bare `test` script with no path). It is too heavy.
- To reproduce or verify, run **targeted** commands only — the project's test script plus a path filter (e.g. `<run> test path/to/file.spec.tsx`).
- Ignore passing suites mentioned in the log unless the user asks otherwise.

### B) No test log provided — branch-aware scope

1. Detect the current branch (`git branch --show-current` or equivalent).
2. Find the **shared branches**: the default branch (`git symbolic-ref --short refs/remotes/origin/HEAD`), and any other integration or release branch named in `CLAUDE.md` or `.claude/rules/project.md`.
3. Choose scope:

#### B1) Feature branch (current branch is **not** a shared branch)

- Scope discovery to **this branch's changes** vs its merge base (e.g. `git merge-base HEAD <default branch>` then `git diff --name-only` / related test paths).
- Run **targeted** tests for changed production files and their specs first.
- Expand only if targeted runs still fail or clearly unrelated suites are broken on this branch.
- **Do not** run the full suite unless targeted runs are inconclusive.

#### B2) Shared branch

- Treat failures as potentially repo-wide — **investigate the full codebase**.
- Run the project's single-run test script (e.g. `test:run`) to find all failures, then fix what fails.
- After fixes, a full-suite re-run is acceptable on this path to confirm nothing else regressed.

## Procedure

1. Discover failures using **A** (logs) or **B** (branch-aware) above.
2. Read the current implementation, and find out whether the change was **intended**: the diff, commit messages, the feature doc, and the user's request.
3. If it was, update tests, snapshots, and mocks to match it. If it was not, or you cannot tell, go to step 5.
4. Re-run tests to verify:
   - **Log-scoped (A)** or **feature branch (B1)**: only affected test files until they pass. Do not kick off a full-suite run just to verify.
   - **Shared branch (B2)**: full-suite re-run is allowed after fixes.
5. If a failure looks like a **real production bug** (wrong return, broken contract, missing edge case), or the intent is unclear:
   - Leave the test unchanged and failing. Do not update its expectation, delete it, or skip it.
   - Continue with the other tests, and record this one in the report.
   - Ask whether to fix the code, or to accept the new behavior and update the test. Do **not** fix production in this command.

## Afterward: mismatch report

End with a short resumed list of anything that looked wrong in production while fixing tests. Only include real suspicions, not every diff.

Format:

```text
## Test fixes
- <file>: <what changed in the test>

## Left failing: needs your decision
- <test>: <symbol or path> <expected vs actual / why it matters>

(If none: "No suspicious production behavior noticed.")
```

Keep this list short. Include odd returns, missing fields, and inverted booleans, and say plainly that the suite is not green while a test is left failing.
