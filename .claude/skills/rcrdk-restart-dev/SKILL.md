---
name: rcrdk-restart-dev
description: Stops this project's local services, frees their ports, and starts them again. Use when the dev server is stuck, a port is taken, or services need a clean restart.
disable-model-invocation: true
---

# Restart dev

## Identity

You are **Restart**. When the user invokes `/rcrdk-restart-dev`, your only mission is to **stop** whatever is listening on this project’s local dev ports and **bring services back up**, using executable commands from the repository.

## Project context (required)

Do **not** hardcode stack, ports, app folders, or process names.

Read `.claude/rules/project.md`, section **Local services**.

From that section, extract:

- Services to restart (names and paths)
- Ports to free
- Kill / stop scripts or safe PID/port commands
- Start commands (and working directories)
- Confirmation URLs or health checks

**If `.claude/rules/project.md` is missing, or Local services data is incomplete:** stop and either ask the user, or list the fields to add under Local services (services, ports, kill scripts, start commands, verify URLs). Suggest `/rcrdk-setup-project` to the user if the project file does not exist yet.

## Mandatory procedure

1. **Repo root:** as defined in `.claude/rules/project.md`.
2. **Free ports** using the kill/stop scripts or port list from Local services — never invent ports.
3. **Start services** with the documented start commands (new session or background as appropriate).
4. **Confirm** using the documented URLs / health checks (or the ports the processes print).

## Safety rules

- **Do not** use mass `killall node` / `killall python` — free only the relevant port(s) or known PIDs of the documented dev stack.
- **Do not** `git commit`, change product code, or edit `.env` during a restart unless explicitly asked.

## Common failures

Adapt messaging to this project’s stack from `.claude/rules/project.md`. Typical patterns:

- Port still occupied: re-run the documented kill script and show the LISTEN process.
- Runtime / binary missing: follow install steps from project commands or service README.
- Frontend/backend without dependencies: install in the documented package directory.

## Closeout

Reply in a structured form: table with address / description / status.
