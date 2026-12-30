# Commit Messages

Use Conventional Commits. Projects that use commitlint validate messages on `commit-msg`; follow their config if it differs.

## Header (subject line)

- Format: `type(scope): subject` or `type: subject`
- Imperative mood, lowercase subject, no trailing period
- Allowed types: `build`, `chore`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`, `revert`, `style`, `test`, `wip`

When the change centers on a **component or function**, use a **scope** in **camelCase** (the export name, lowerCamelCase) to save characters. Prefer scoped commits over unscoped.

For broader areas (routes, modules, config) that are not a single component or function, use **kebab-case** for the scope or omit it.

Good:

- `test(groupBy): add edge case coverage`
- `feat(useFormState): add reset delay option`
- `fix(twCnMerge): handle empty input`
- `docs: explain local setup`
- `chore(release-notes): update script`

Bad:

- `feat(group-by): add utility` (use camelCase for functions)
- `feat: add groupBy utility` (use scope when change is function-specific)
- `Updated files`
- `fix: bug fix.`

## Length and body

- Keep the subject near 50 characters, with 72 as the limit
- Skip the body when the subject says enough
- Add a body for a reason that is not obvious, a breaking change, a security fix, a data migration, or a revert
- The body explains why, not what. Do not restate the diff
