---
name: rcrdk-setup-project
description: Reads the README and package files, then writes the project context file and a starter CLAUDE.md. Use when adding the kit to a project, or when its stack, commands, or quality mode have changed.
disable-model-invocation: true
---

# Set up project context

Write down what Claude needs to know about this project. Two files, both owned by the project:

- `.claude/rules/project.md`: context, loaded in every session
- `CLAUDE.md`: short guide with commands, created only if missing

## Steps

1. Read `README.md`, `package.json`, the lockfile, test configuration, and the top-level folders.
2. Detect the package manager from `packageManager`, then the lockfile. Detect the test runner from `devDependencies`. Use only scripts that exist. For the GitHub account, suggest what `gh api user --jq .login` prints and ask; do not assume it.
3. If `.claude/rules/project.md` exists, read it and keep what the user wrote. Show what would change and ask before replacing anything.
4. Fill in [templates/project.md](templates/project.md) and write it to `.claude/rules/project.md`. Remove sections that do not apply.
5. If there is an `AGENTS.md` but no `CLAUDE.md`, tell the user: adding `CLAUDE.md` makes Claude stop reading `AGENTS.md` by default. Ask which one to keep.
6. If there is no `CLAUDE.md` and the user did not choose to keep `AGENTS.md`, fill in [templates/CLAUDE.md](templates/CLAUDE.md) and write it. If there is one, leave it alone and suggest additions.

## Rules

- Infer only what the files support. Mark the rest `unknown` or `(inferred)`; do not invent a stack.
- Keep `project.md` under 60 lines. It costs context in every session.
- Do not copy the README.
- Never write secrets or credentials into either file.

## Finish with

1. The files written
2. Every value marked `unknown` or `(inferred)`, for the user to check
3. A summary of at most three lines
