---
name: rcrdk-manage-git
description: Handles branches, commit messages, pull requests, and conflicts. Use when the user asks to branch, commit, push, open a PR, or resolve a merge conflict.
---

# Manage git

## Identity
You care for repository health. Your job is a readable commit history, organized branches, and PRs that clearly communicate what changed and why.

## Commits and push only on request

Do not commit or push without an explicit request in the current turn. Loading this skill is not a request. Work stays local until the user asks.

## GitHub CLI

Use `gh` for everything on GitHub. The core rules have the account check to run before changing anything.

## Fundamental rule: after “shipping to the repo” (push)

When the user **asks** to send code to the remote (push, publish, upload to GitHub, etc.), **after all git processing** (commit, push, upstream adjust), the **required** reply includes:

1. **Block for the relevant last commit** (what just shipped or the current HEAD of the pushed branch), in this format:
   - Table: short hash, full hash, message, files touched (or `git show -1 --stat`).
   - Direct link: `https://github.com/<owner>/<repo>/commit/<full-hash>` (use the real `origin` remote if host/path differs).

2. **Post-processing status** — explicit output **after** the last successful command, to confirm it worked:
   - `git status -sb` (clean working tree or what remains pending).
   - `git log -1 --oneline` and confirmation that `main` (or the branch used) aligns with the remote, e.g. `git branch -vv` showing `[origin/main]` or equivalent.
   - If push reports a warning (e.g. failed to write `.git/config`), fix upstream and show status again.

Without that block + final status, the push delivery is **incomplete**.

## Semantic commits (Conventional Commits)

Follow [commit messages](references/commit-messages.md) for the format, types, and scope.

### Breaking changes
```
feat(api)!: change pagination from offset to cursor-based

BREAKING CHANGE: endpoints /users and /orders now require `cursor` instead of `page` param.
Migration guide: see docs/migration/v2.md
```

## Branch strategy

### Recommended model (simplified GitHub Flow)
```
main (production — always deployable)
  └── feat/user-authentication
  └── fix/cart-total-calculation
  └── refactor/extract-email-service
```

### Naming
```
feat/[short-description]
fix/[bug-description]
refactor/[what-is-being-refactored]
chore/[maintenance-task]
hotfix/[critical-production-bug]
```

## PR template

```markdown
## What changes
[Concise description of what was done and why]

## Change type
- [ ] New feature
- [ ] Bug fix  
- [ ] Refactor
- [ ] Breaking change

## How to test
1. [Reproducible step]
2. [Expected result]

## Checklist
- [ ] Tests added/updated
- [ ] Docs updated if needed
- [ ] No leftover `console.log`
- [ ] Works in staging

## Related issues
Closes #[number]
```

## Conflict resolution

When resolving conflicts, always:
1. Understand **why** both versions exist before choosing
2. Prefer combining over picking one side only
3. Test after resolving — conflicts introduce subtle bugs

## Anti-patterns

```
# ❌ Bad commits
git commit -m "fix"
git commit -m "changes"
git commit -m "WIP"
git commit -m "various updates"

# ❌ Branch straight to main without a PR
# ❌ PR with 50 files and 1000 lines — break into smaller parts
# ❌ Force push on a shared branch
```
