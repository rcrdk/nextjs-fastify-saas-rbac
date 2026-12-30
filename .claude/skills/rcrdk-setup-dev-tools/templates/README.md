# DX templates (rcrdk/utils baseline)

Vendored configs for `/rcrdk-setup-dev-tools`. Synced from [rcrdk/utils](https://github.com/rcrdk/utils).

| Module ID | Template path(s) | Install as |
| --------- | ---------------- | ---------- |
| `typescript` | `tsconfig.json` | `tsconfig.json` |
| `eslint` | `eslint.config.mjs` | `eslint.config.mjs` |
| `prettier` | `prettierrc.json`, `prettierignore` | `.prettierrc.json`, `.prettierignore` |
| `editorconfig` | `editorconfig` | `.editorconfig` |
| `vscode` | `.vscode/settings.json`, `.vscode/extensions.json`, `.vscode/README.md` | same |
| `commitlint` | `commitlint.config.mjs` | `commitlint.config.mjs` |
| `lint-staged` | `lintstagedrc.json` | `.lintstagedrc.json` |
| `husky` | `.husky/pre-commit`, `.husky/commit-msg`, `.husky/pre-push` | `.husky/` |
| `package-scripts` | `package-scripts.json` | merge into `package.json` |
| `readme-dx` | `README-DX.md` | `README-DX.md` |

## Tailwind class props

VS Code (`tailwindCSS.classAttributes`) and Prettier (`tailwindAttributes`) use regex patterns for custom `*ClassName*` props — see `.vscode/settings.json` and `prettierrc.json`.

## Updating

When utils DX changes, refresh the templates from utils. Keep these differences: `no-explicit-any` and `eqeqeq` are errors, `eslint` and `typescript` have exact versions, and `.prettierignore` lists `.claude/`.
