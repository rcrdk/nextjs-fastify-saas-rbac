---
name: rcrdk-update-pipeline
description: Makes one CI/CD or deploy change without touching product code. Use when editing a workflow, Dockerfile, or release script.
disable-model-invocation: true
---

# Update a pipeline

Follow `/rcrdk-manage-deployment` for one change to CI/CD, containers, or release scripts. Do not implement product features.

1. **Context**: read `.claude/rules/project.md` if it exists, then the workflows, Dockerfiles, and release scripts.
2. **Change**: make the smallest edit that does the job. Say what it costs in pipeline time and what could break.
3. **Security**: when it involves secrets, tokens, or wide permissions, use the provider's secret store and run `/rcrdk-review-security`.
4. **Check**: validate the file with the tools the project has. Say what can only be proven by a real run.

End with a summary and the list of files changed.
