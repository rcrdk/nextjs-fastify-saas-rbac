---
name: rcrdk-index-codebase
description: Indexes the project in the Codebase Memory MCP and keeps the index outside the repository. Use when setting up code search, or after large changes.
disable-model-invocation: true
allowed-tools: Bash(claude mcp list), Bash(git rev-parse:*), Bash(git status:*), Read, Glob, Grep
---

# Index codebase

Index or reindex this project in the [Codebase Memory MCP](https://github.com/DeusData/codebase-memory-mcp), so Claude can ask the graph before reading files.

**The index stays outside the repository**, in `~/.cache/codebase-memory-mcp/`. Always pass `persistence: false`. With `persistence: true`, the server writes a copy to `.codebase-memory/` in the repository and keeps updating it.

Do not commit or push.

## 1. Check the server

Look for `index_repository`, `index_status`, and `list_projects` among this session's tools. The server may be named `codebase-memory` or `codebase-memory-mcp`. Call `list_projects` to confirm that it answers.

If the tools are missing or the call fails, do not index. Run `claude mcp list`, and tell the user what applies:

| Finding | What to do |
| --- | --- |
| Not configured | Offer to add it from [templates/mcp.json](templates/mcp.json) to the project's `.mcp.json`, merged with the servers already there. Write only after a yes |
| Waiting for approval | Approve it in `/mcp` |
| Failed to connect | The first download can take longer than Claude Code waits. Run `npx -y codebase-memory-mcp@0.13.0 --version` once, then reconnect in `/mcp` |
| Configured twice, for the user and the project | Suggest keeping one |

After adding or changing a server, the user restarts the session and starts this skill again.

## 2. Index

Call `index_repository` with:

- `repo_path`: the absolute path from `git rev-parse --show-toplevel`
- `mode`: `full`. Use `moderate` or `fast` only when the user asks, or when the repository is very large
- `persistence`: `false`

Reindexing is the same call. After a server upgrade, the first index is a full rebuild.

## 3. Check

1. Call `index_status` and confirm that the project appears.
2. Run `git status --short` and confirm that indexing added nothing to the repository.
3. If a `.codebase-memory/` folder from an older setup exists, say so and offer to remove it. If Git tracks it, include `git rm -r --cached .codebase-memory` in the offer.

## Output

```markdown
## Codebase indexed

- **Project**: [name]
- **Mode**: full
- **Size**: [nodes and edges]
- **Stored in**: `~/.cache/codebase-memory-mcp/`, nothing in the repository
- **Not covered**: [files the server could not parse, or none]
```

If indexing fails, show the server's error.
