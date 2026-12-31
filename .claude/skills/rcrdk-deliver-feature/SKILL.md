---
name: rcrdk-deliver-feature
description: Takes one feature from plan to code, tests, and review in a single request. Use when you want the full Strict workflow without starting each step.
disable-model-invocation: true
---

# Deliver a feature

Take the request through the Strict workflow in one conversation, without asking the user to start each step. Read `.claude/rules/project.md` first if it exists.

1. Run `/rcrdk-plan-task`. Keep it short. If the request mixes UX, data, and backend work, separate them. Show the plan and continue unless something blocks it or a decision belongs to the user.
2. Run `/rcrdk-implement`, one scope at a time. If the plan is saved, tick each step when its check passes, and each handoff line when that skill has run.
3. Check the exact scenario by running it. If something fails, run `/rcrdk-find-root-cause`, then apply the fix.
4. Run `/rcrdk-write-tests` for the risky parts. With the tests passing, run `/rcrdk-refactor-code` if the new code needs it, so that the review covers the final version.
5. Run `/rcrdk-review-code`. For a large change, start the `rcrdk-reviewer` subagent instead, and `rcrdk-security-reviewer` at the same time if step 6 applies. Pass them the diff; they cannot run commands. Fix Critical findings yourself and check again.
6. Run `/rcrdk-review-security` if the change touches a sensitive surface, as defined in the core rules. Otherwise write one line saying why it does not apply.
7. Check every **Done when** item, tick the ones with evidence, and run `/rcrdk-summarize-delivery`.

Do not commit or push. Do not skip a step silently; say which one and why.
