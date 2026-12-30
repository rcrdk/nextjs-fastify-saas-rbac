---
name: rcrdk-review-code-and-security
description: Runs the code review and the security review side by side and merges the findings into one list. Use when about to merge a sensitive change.
disable-model-invocation: true
---

# Review code and security

1. Get the diff (`git diff` against the base branch, plus uncommitted changes) and the list of changed files. If there is nothing to review, ask for the target.
2. Start two subagents at the same time: `rcrdk-reviewer` and `rcrdk-security-reviewer`. Give each the project path, the purpose of the change, the changed files, and the full diff text. They cannot run commands. If the diff is too large to pass on, give them the file list and split the files into groups.
3. If subagents are unavailable, run `/rcrdk-review-code` and then `/rcrdk-review-security` here.
4. Check each finding against the code. Drop duplicates and anything the code disproves.

## Output

One list, most severe first, one line per code finding and full sentences for security findings:

```
1. src/api/orders.ts:31 — Critical — security — [problem]. [Fix].
2. src/list.tsx:18 — Important — code — [problem]. [Fix].
```

If the change touches no sensitive surface, say so in one sentence. Do not change any code.
