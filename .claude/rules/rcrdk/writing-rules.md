---
paths:
  - '.claude/rules/**'
---

# Writing Rules

## Where rules live

- `.claude/rules/rcrdk/` comes from [agent-kit](https://github.com/rcrdk/agent-kit). Local edits are allowed, and kit updates keep them, but send reusable changes to agent-kit.
- Project rules go directly in `.claude/rules/`, with a name that does not start with `rcrdk`. Kit updates never touch them.

## Format

Claude Code loads `.md` files only, and reads only the `paths` field:

```markdown
---
paths:
  - 'src/**/*.{ts,tsx}'
---

# Rule Title
```

- Quote every pattern. Patterns are relative to the project root.
- A rule with `paths` loads when Claude opens a matching file. A rule without `paths` loads in every session.
- In the kit, only `core.md` has no `paths`, and it must stay under 8 KB. Everything always loaded costs context in every session.

## Content

- Use a kebab-case file name that says what the rule covers.
- Cover one concern. Aim for under 50 lines.
- Prefer a good and a bad example over long explanations.
- State a standard, not a procedure. Procedures belong in a skill, which can link to the rule.

A kit rule must hold in every project: any folder layout, package manager, or test runner. When projects differ, name the signal that tells them apart, such as a lockfile or `src/features/`, and cover each case.
