---
name: rcrdk-update-agent-kit
description: Installs or updates agent-kit in this project from a local clone and keeps local edits. Use when adding the kit to a project or when the kit has new commits.
disable-model-invocation: true
argument-hint: "[path to the agent-kit clone]"
---

# Install or update agent-kit

Copy [agent-kit](https://github.com/rcrdk/agent-kit) from a local clone into this project. `.claude/agent-kit.json` in the project records the kit commit it came from:

```json
{ "commit": "<full hash>" }
```

Copy only committed kit content, so that the recorded commit is always true. Run every command from the project root.

## 1. Check both sides

1. Find the clone: the path in `$ARGUMENTS`, or a nearby folder named `agent-kit`. If there is none, ask. Do not clone without asking.
2. If the clone has its own copy of this file and it differs from the one you are reading, follow the clone's.
3. Run `git -C <kit> status -sb`. If it has uncommitted changes, say that they will not be copied. If it is not on `main`, or is behind its remote, ask how to continue. Do not pull without asking.
4. Run `git status --short .claude`. If the project has uncommitted changes there, stop and ask the user to commit or stash them. Git is the way back if something goes wrong. If the project is not a Git repository, say so and ask.
5. Run `find .claude -type l`. If it lists links, stop: the project uses the old layout, and copying would write through them. Point to "Moving from the old layout" in the kit's `docs/flows-and-adoption.md`.

## 2. Choose the path

| `.claude/` in the project | Do |
| --- | --- |
| No file or folder starting with `rcrdk` | [Install](#3-install) |
| Kit files, and a recorded commit that exists in the clone | [Update](#4-update) |
| Kit files, but no usable commit | [Compare](#5-compare-without-a-commit) |

## 3. Install

Copy everything except `settings.json`, then go to [Settings](#6-settings):

```bash
git -C <kit> archive HEAD .claude | tar -x --exclude .claude/settings.json -f -
```

## 4. Update

Run `git -C <kit> merge-base --is-ancestor <recorded commit> HEAD`. If it fails, the clone is older or on another line of history: stop and ask.

Then list what the kit changed since that commit, and what it means here. This only prints:

```bash
KIT=<kit>; OLD=<recorded commit>
git -C "$KIT" diff --name-status --no-renames "$OLD" HEAD -- .claude | while IFS="$(printf '\t')" read -r change file; do
  same() { git -C "$KIT" show "$1:$file" 2>/dev/null | cmp -s - "$file"; }
  if [ "$file" = .claude/settings.json ]; then echo "settings  $file"
  elif [ ! -e "$file" ]; then [ "$change" = A ] && echo "add       $file" || echo "skip      $file (not in the project)"
  elif [ "$change" != D ] && same HEAD; then echo "current   $file"
  elif [ "$change" != A ] && same "$OLD"; then [ "$change" = D ] && echo "remove    $file" || echo "update    $file"
  else echo "ask       $file (edited here)"
  fi
done
```

Show the list and wait for approval. Then:

- **add, update:** `mkdir -p` the folder, then `git -C <kit> show HEAD:<file> > <file>`.
- **remove:** delete the file, and its folder if it is now empty.
- **skip:** leave it out. The user deleted it on purpose.
- **ask:** show the kit's change and the local edit, recommend one, and let the user choose: keep the project's version, take the kit's, or merge both. If the kit removed the file, the choice is to keep or delete it.

Edited files that the kit did not change are not listed. Leave them alone.

## 5. Compare without a commit

Without a commit, nobody can tell a local edit from an old kit version. Compare each file from `git -C <kit> ls-tree -r --name-only HEAD .claude` with the project. Add missing files, and ask about each file that differs, as in **ask** above. List project files with an `rcrdk` name that the kit does not have, and ask before deleting any.

## 6. Settings

`settings.json` belongs to both. If the project has none, copy the kit's. Otherwise edit it: on an install, add the kit's missing permissions and hooks. On an update, apply only what changed between the two commits. Never remove or reorder the project's own entries. Check that the result is valid JSON.

## 7. Finish

1. Write the full hash from `git -C <kit> rev-parse HEAD` to `.claude/agent-kit.json`, replacing its content.
2. Check that files marked add or update match the kit, and that nothing outside `.claude/` changed.
3. Show `git status --short .claude` and `git diff --stat .claude`, and list what was kept, merged, or skipped.
4. Do not commit. Tell the user to restart the session so the new rules and hooks load.
5. If the project uses Prettier, check that `.claude/` is in `.prettierignore`. If not, suggest it: formatted files look edited in the next update.
6. If `.claude/rules/project.md` is missing, suggest `/rcrdk-setup-project`.
