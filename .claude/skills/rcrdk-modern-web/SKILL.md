---
name: rcrdk-modern-web
description: "Finds current web platform guidance with browser support and fallbacks. Use when planning, building, or reviewing HTML, CSS, or browser code: dialogs, popovers, forms, layout, animation, accessibility, Core Web Vitals, passkeys. Not for backend, CI, or tooling."
---

# Modern web

Look up the guide before writing browser code. Web APIs change faster than what you remember, and many tasks that used to need JavaScript or a library now have a native solution.

The guides come from [Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance) by the Google Chrome team. The CLI needs Node.js 22 or later. It searches locally, and needs network access only for the first download. Keep the pinned version and the telemetry flag in every command.

## 1. Search

Use 2 to 5 English words for one capability. Name the UI element, and leave out frameworks, product names, and file names. Search once per capability.

```bash
npx -y modern-web-guidance@1.0.5 search "light dismiss dialog" --telemetry=false
```

| Instead of | Search |
| --- | --- |
| `close React settings modal on outside click` | `light dismiss dialog` |
| `confirm destructive action` | `confirmation modal dialog` |
| `responsive table dark mode` | `responsive data table`, then `dark mode` |

Judge the results by their descriptions. If none fits, rephrase once with a synonym, then browse with `list --categories` and `list -c <category>`. If there is still no match, say so and continue without a guide.

## 2. Retrieve

Pass the matching ids, separated by commas:

```bash
npx -y modern-web-guidance@1.0.5 retrieve "light-dismiss-a-dialog,dialog" --telemetry=false
```

Long output is saved to a temporary file. Read that whole file.

## 3. Apply

- The project's rules, design system, and existing components come first. Adapt the vanilla examples to them.
- Browser support listed in `.claude/rules/project.md` or `CLAUDE.md` decides which fallbacks are needed. Without one, use Baseline Widely available features freely, and add the guide's fallback for anything newer.
- If a fallback needs a new package, follow [package-installation](../../rules/rcrdk/package-installation.md).
- In server-rendered code, touch `window` and `document` only on the client.
- If the framework's types do not know a new attribute yet, spread it with a narrow cast. Do not drop the feature.
- Do not opt in to origin trials or volatile features unless the user asks.

Before finishing, compare the code with the guide, including its fallbacks. Name the guides used in the summary.

## When planning or reviewing

Do steps 1 and 2 only, and do not change code. Retrieve a guide only if its content would change the plan or the finding. Otherwise the search result is enough. Report each match in one line: the guide id, what it would replace, and whether it needs a fallback, if you read the guide.

It is a suggestion. Existing code that works is not a problem because a newer API exists.

## Modernizing existing code

Only when the user asks for a broad modernization or a search for legacy patterns:

```bash
npx -y modern-web-guidance@1.0.5 legacy-scan src --json --telemetry=false
```

Check each finding against its `keepWhen` and `dropWhen` text, and drop false positives. Report what remains, and say that the scan covers only part of the guides. Change code only if the user asked for changes, and retrieve the guide for each finding first.

## If the CLI fails

If the download is blocked or offline, retry once with `npx --offline` in place of `npx -y`. If that fails too, tell the user that no guide was read, and mark browser support claims as unverified.
