---
name: rcrdk-handle-incident
description: "Triages a production incident: impact, likely causes, next actions, and rollback. Use when production is down, slow, or returning errors."
disable-model-invocation: true
---

# Handle an incident

Stop the damage first, then find the cause. Follow `/rcrdk-monitor-production`.

1. **Triage**: who is affected and how badly, likely severity, and causes in order of likelihood. Always check the latest deploy and configuration changes.
2. **Next actions**: the first three things to measure or do, with sample queries, and whether to roll back.
3. **Hand off**: if evidence points to code, run `/rcrdk-find-root-cause`, then `/rcrdk-implement`. If it points to infrastructure, run `/rcrdk-manage-deployment`.
4. **Post-mortem**: a short outline only, if asked or if the incident is severe.

Never change production or roll back without the user's approval. Do not name a cause without evidence.

End with recommended next steps. If a fix lands in this conversation, run `/rcrdk-summarize-delivery`.
